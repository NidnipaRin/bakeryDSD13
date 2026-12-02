"""
สคริปต์ตรวจจับและเบลอใบหน้าอัตโนมัติสำหรับคลิปวิดีโอใน public/videos/
- สำรองไฟล์ต้นฉบับไว้ใน videos_original_backup/ ก่อนเสมอ (ไม่ลบต้นฉบับ)
- ใช้โมเดล YuNet (cv2.FaceDetectorYN) ร่วมกับการจำตำแหน่งข้ามเฟรม (Track Persistence)
  เพื่อลดการกระพริบเวลาคนก้มหน้า หันข้าง หรือเดินผ่านเร็วๆ
- เบลอแบบวงรีขอบฟุ้ง (Elliptical Gaussian Blur) และรวมเสียงต้นฉบับกลับด้วย ffmpeg

วิธีใช้งาน:
  python scripts/blur_faces.py                 # ประมวลผลทุกไฟล์ที่ยังไม่เคยเบลอ
  python scripts/blur_faces.py --only coconut-tart-04.mp4   # ทดสอบเฉพาะไฟล์เดียว
"""

import argparse
from concurrent.futures import ProcessPoolExecutor, as_completed
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

import cv2
import imageio_ffmpeg
import numpy as np


PROJECT_ROOT = Path(__file__).resolve().parent.parent
VIDEOS_DIR = PROJECT_ROOT / "public" / "videos"
BACKUP_DIR = PROJECT_ROOT / "videos_original_backup"
MODEL_PATH = Path(__file__).resolve().parent / "face_detection_yunet_2023mar.onnx"

# ค่าพารามิเตอร์ปรับจูนสำหรับคลิปห้องเรียน
SCORE_THRESHOLD = 0.62       # สูงพอที่จะไม่เบลอชามสแตนเลส/แขนผิดพลาด แต่ยังจับใบหน้าได้ดี
NMS_THRESHOLD = 0.30
DETECT_MAX_SIDE = 720        # ความละเอียดสูงสุดตอนตรวจจับ (ยิ่งสูงยิ่งจับคนไกลดีขึ้น)
BOX_PADDING_RATIO = 0.32     # ขยายกรอบเบลอรอบใบหน้า 32% เพื่อคลุมศีรษะและคาง
HOLD_FRAMES = 12             # จำกรอบใบหน้าต่ออีก ~12 เฟรมหากหลุดช่วงสั้นๆ (กันกระพริบ)
SMOOTH_ALPHA = 0.65          # ความนุ่มนวลของการขยับกรอบ


class FaceTracker:
    """เก็บประวัติตำแหน่งใบหน้าระยะสั้นเพื่อลดอาการเบลอกระพริบเวลาหันหน้าหรือเดินผ่าน"""

    def __init__(self, hold_frames=HOLD_FRAMES, smooth_alpha=SMOOTH_ALPHA):
        self.hold_frames = hold_frames
        self.smooth_alpha = smooth_alpha
        self.tracks = []  # list of dict: {box: [x,y,w,h], missed: int}

    @staticmethod
    def _iou(a, b):
        ax1, ay1, aw, ah = a
        bx1, by1, bw, bh = b
        ax2, ay2 = ax1 + aw, ay1 + ah
        bx2, by2 = bx1 + bw, by1 + bh
        ix1, iy1 = max(ax1, bx1), max(ay1, by1)
        ix2, iy2 = min(ax2, bx2), min(ay2, by2)
        iw, ih = max(0.0, ix2 - ix1), max(0.0, iy2 - iy1)
        inter = iw * ih
        if inter <= 0:
            return 0.0
        union = aw * ah + bw * bh - inter
        return inter / union if union > 0 else 0.0

    def update(self, detected_boxes):
        matched_tracks = set()
        used_detections = set()

        # จับคู่กรอบใหม่กับ track เดิมด้วย IoU
        for di, dbox in enumerate(detected_boxes):
            best_ti = -1
            best_iou = 0.15
            for ti, tr in enumerate(self.tracks):
                if ti in matched_tracks:
                    continue
                score = self._iou(tr["box"], dbox)
                if score > best_iou:
                    best_iou = score
                    best_ti = ti
            if best_ti >= 0:
                old = self.tracks[best_ti]["box"]
                a = self.smooth_alpha
                smoothed = [
                    a * dbox[0] + (1 - a) * old[0],
                    a * dbox[1] + (1 - a) * old[1],
                    a * dbox[2] + (1 - a) * old[2],
                    a * dbox[3] + (1 - a) * old[3],
                ]
                self.tracks[best_ti] = {"box": smoothed, "missed": 0}
                matched_tracks.add(best_ti)
                used_detections.add(di)

        next_tracks = []
        for ti, tr in enumerate(self.tracks):
            if ti in matched_tracks:
                next_tracks.append(tr)
            else:
                tr["missed"] += 1
                if tr["missed"] <= self.hold_frames:
                    next_tracks.append(tr)

        for di, dbox in enumerate(detected_boxes):
            if di not in used_detections:
                next_tracks.append({"box": list(dbox), "missed": 0})

        self.tracks = next_tracks
        return [tr["box"] for tr in self.tracks]


def blur_elliptical_regions(frame, boxes):
    """เบลอพื้นที่ใบหน้าแบบวงรีขอบนุ่ม"""
    h_img, w_img = frame.shape[:2]
    for (x, y, w, h) in boxes:
        pad_w = w * BOX_PADDING_RATIO
        pad_h = h * BOX_PADDING_RATIO

        x1 = max(0, int(x - pad_w))
        y1 = max(0, int(y - pad_h * 1.15))  # เผื่อด้านบนศีรษะเพิ่มเล็กน้อย
        x2 = min(w_img, int(x + w + pad_w))
        y2 = min(h_img, int(y + h + pad_h * 1.15))

        roi_w = x2 - x1
        roi_h = y2 - y1
        if roi_w < 8 or roi_h < 8:
            continue

        roi = frame[y1:y2, x1:x2]
        # ขนาด kernel แปรผันตามขนาดใบหน้าเพื่อให้เบลอเนียนมิดชิด
        k = max(31, (min(roi_w, roi_h) // 2) | 1)
        k = min(k, 101)
        blurred = cv2.GaussianBlur(roi, (k, k), 0)
        # เบลอซ้ำอีกครั้งสำหรับใบหน้าใหญ่เพื่อไม่ให้เห็นเค้าโครง
        if min(roi_w, roi_h) > 90:
            blurred = cv2.GaussianBlur(blurred, (k, k), 0)

        # สร้างหน้ากากวงรีขอบฟุ้ง
        mask = np.zeros((roi_h, roi_w), dtype=np.float32)
        center = (roi_w // 2, roi_h // 2)
        axes = (max(1, int(roi_w * 0.46)), max(1, int(roi_h * 0.48)))
        cv2.ellipse(mask, center, axes, 0, 0, 360, 1.0, -1)
        feather = max(7, (min(roi_w, roi_h) // 5) | 1)
        mask = cv2.GaussianBlur(mask, (feather, feather), 0)
        mask_3 = mask[:, :, None]

        blended = (blurred * mask_3 + roi * (1.0 - mask_3)).astype(np.uint8)
        frame[y1:y2, x1:x2] = blended

    return frame


def process_video(
    src_path: Path,
    dst_path: Path,
    detector_model_path: Path,
    start_sec: float = 0.0,
):
    cap = cv2.VideoCapture(str(src_path))
    if not cap.isOpened():
        raise RuntimeError(f"ไม่สามารถเปิดไฟล์วิดีโอได้: {src_path}")

    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)

    ok, first_frame = cap.read()
    if not ok or first_frame is None:
        cap.release()
        raise RuntimeError(f"ไม่สามารถอ่านเฟรมแรกได้: {src_path}")

    frame_h, frame_w = first_frame.shape[:2]
    # ทำให้ความกว้างและความสูงเป็นเลขคู่ (ข้อกำหนดของ yuv420p H.264)
    out_w = frame_w - (frame_w % 2)
    out_h = frame_h - (frame_h % 2)

    scale = min(1.0, DETECT_MAX_SIDE / max(out_w, out_h))
    det_w = max(64, int(round(out_w * scale)))
    det_h = max(64, int(round(out_h * scale)))

    detector = cv2.FaceDetectorYN.create(
        str(detector_model_path),
        "",
        (det_w, det_h),
        SCORE_THRESHOLD,
        NMS_THRESHOLD,
        5000,
    )

    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    temp_out = dst_path.with_suffix(".blurring.mp4")
    ffmpeg_log = dst_path.with_suffix(".ffmpeg.log")

    cmd = [
        ffmpeg_exe,
        "-y",
        "-loglevel", "error",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-pix_fmt", "bgr24",
        "-s", f"{out_w}x{out_h}",
        "-r", f"{fps:.6f}",
        "-i", "-",
        "-i", str(src_path),
        "-map", "0:v:0",
        "-map", "1:a?",
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-crf", "23",
        "-threads", "3",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        "-c:a", "aac",
        "-b:a", "128k",
        "-shortest",
        str(temp_out),
    ]

    log_file = open(ffmpeg_log, "wb")
    proc = subprocess.Popen(
        cmd,
        stdin=subprocess.PIPE,
        stdout=subprocess.DEVNULL,
        stderr=log_file,
    )

    tracker = FaceTracker()
    frame_idx = 0
    faces_detected_frames = 0
    t0 = time.time()

    try:
        frame = first_frame
        while True:
            if frame.shape[1] != out_w or frame.shape[0] != out_h:
                frame = frame[:out_h, :out_w]

            if (frame_idx / fps) >= start_sec:
                if scale < 1.0:
                    small = cv2.resize(frame, (det_w, det_h), interpolation=cv2.INTER_AREA)
                else:
                    small = frame

                _, faces = detector.detect(small)
                boxes = []
                if faces is not None and len(faces) > 0:
                    faces_detected_frames += 1
                    inv = 1.0 / scale
                    for f in faces:
                        bx, by, bw, bh = f[0] * inv, f[1] * inv, f[2] * inv, f[3] * inv
                        boxes.append((bx, by, bw, bh))

                active_boxes = tracker.update(boxes)
                if active_boxes:
                    frame = blur_elliptical_regions(frame, active_boxes)

            proc.stdin.write(frame.tobytes())
            frame_idx += 1

            if total_frames > 0 and frame_idx % 180 == 0:
                pct = min(100, int(frame_idx * 100 / total_frames))
                print(f"    ... {frame_idx}/{total_frames} frames ({pct}%)", flush=True)

            ok, frame = cap.read()
            if not ok or frame is None:
                break

        proc.stdin.close()
        ret = proc.wait()
        log_file.close()
        if ret != 0:
            err_text = ffmpeg_log.read_text(encoding="utf-8", errors="replace") if ffmpeg_log.exists() else ""
            raise RuntimeError(f"ffmpeg error (code {ret}):\n{err_text[-1000:]}")
        if ffmpeg_log.exists():
            ffmpeg_log.unlink()
    finally:
        cap.release()
        if not log_file.closed:
            log_file.close()
        if proc.stdin and not proc.stdin.closed:
            proc.stdin.close()
        if proc.poll() is None:
            proc.kill()

    shutil.move(str(temp_out), str(dst_path))
    elapsed = time.time() - t0
    size_mb = dst_path.stat().st_size / (1024 * 1024)
    print(
        f"  [OK] {dst_path.name}: {frame_idx} frames, "
        f"พบใบหน้าใน {faces_detected_frames} frames, "
        f"ขนาดใหม่ {size_mb:.1f} MB ({elapsed:.1f}s)",
        flush=True,
    )


def _worker_job(args_tuple):
    src_path, dst_path, model_path, start_sec = args_tuple
    process_video(src_path, dst_path, model_path, start_sec=start_sec)
    return dst_path.name


def main():
    parser = argparse.ArgumentParser(description="เบลอใบหน้าอัตโนมัติใน public/videos/")
    parser.add_argument("--only", help="ระบุชื่อไฟล์เดียวเพื่อทดสอบ (เช่น coconut-tart-04.mp4)")
    parser.add_argument(
        "--from-backup",
        action="store_true",
        help="ประมวลผลใหม่จากไฟล์ต้นฉบับใน videos_original_backup/",
    )
    parser.add_argument(
        "--start-sec",
        type=float,
        default=0.0,
        help="เริ่มเบลอตั้งแต่วินาทีที่ระบุเป็นต้นไป (ค่าเริ่มต้น: 0.0)",
    )
    parser.add_argument(
        "--workers",
        type=int,
        default=4,
        help="จำนวนคลิปที่ประมวลผลพร้อมกัน (ค่าเริ่มต้น: 4)",
    )
    args = parser.parse_args()

    if not MODEL_PATH.exists():
        print(f"ไม่พบไฟล์โมเดล: {MODEL_PATH}", file=sys.stderr)
        sys.exit(1)

    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    files = sorted(VIDEOS_DIR.glob("*.mp4"))
    if args.only:
        files = [f for f in files if f.name == args.only]
        if not files:
            print(f"ไม่พบไฟล์ {args.only} ใน {VIDEOS_DIR}", file=sys.stderr)
            sys.exit(1)

    print(f"พบวิดีโอทั้งหมด {len(files)} ไฟล์ (สำรองต้นฉบับไว้ที่ {BACKUP_DIR})", flush=True)
    jobs = []
    for i, video_path in enumerate(files, 1):
        backup_path = BACKUP_DIR / video_path.name
        if not backup_path.exists():
            shutil.copy2(video_path, backup_path)
            print(f"[{i}/{len(files)}] สำรองต้นฉบับ: {video_path.name}", flush=True)
        else:
            print(f"[{i}/{len(files)}] มีไฟล์สำรองแล้ว: {video_path.name}", flush=True)

        source_to_process = backup_path if args.from_backup or backup_path.exists() else video_path
        jobs.append((source_to_process, video_path, MODEL_PATH, args.start_sec))

    workers = 1 if len(jobs) == 1 else max(1, min(args.workers, len(jobs)))
    print(f"\nเริ่มเบลอใบหน้า ({len(jobs)} ไฟล์, ทำงานพร้อมกัน {workers} คลิป)...", flush=True)
    t_all = time.time()

    if workers == 1:
        for job in jobs:
            _worker_job(job)
    else:
        with ProcessPoolExecutor(max_workers=workers) as executor:
            futures = {executor.submit(_worker_job, job): job[1].name for job in jobs}
            for future in as_completed(futures):
                name = futures[future]
                try:
                    future.result()
                except Exception as exc:
                    print(f"  [ERROR] {name}: {exc}", file=sys.stderr, flush=True)
                    raise

    print(f"\nเสร็จสิ้นทั้งหมดเรียบร้อย! (ใช้เวลารวม {time.time() - t_all:.1f}s)", flush=True)


if __name__ == "__main__":
    main()
