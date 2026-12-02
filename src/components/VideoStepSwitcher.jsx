import { useState } from 'react';
import { Film, PlayCircle, Video } from 'lucide-react';

function getYoutubeEmbedUrl(url) {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  return match ? `https://www.youtube.com/embed/${match[1]}?rel=0` : null;
}

const GRID_COLS_BY_COUNT = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
};

export default function VideoStepSwitcher({
  videoSteps,
  videoSummary,
  recipeTitle,
}) {
  const [activeStep, setActiveStep] = useState(videoSteps[0]?.step ?? 1);
  const isSingleVideo = videoSteps.length <= 1;
  const gridColsClass = GRID_COLS_BY_COUNT[videoSteps.length] || 'grid-cols-4';

  const currentStep =
    videoSteps.find((item) => item.step === activeStep) || videoSteps[0];

  const youtubeEmbed = getYoutubeEmbedUrl(currentStep?.videoUrl);

  return (
    <section className="rounded-3xl bg-[#FFFDF9] border border-[#EDE0D0] bakery-shadow p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#F6EFE6] flex items-center justify-center text-[#8C6239] shrink-0">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-[#4A3728] leading-snug">
              {isSingleVideo ? 'คลิปวิดีโอสาธิตวิธีทำ' : 'คลิปวิดีโอสาธิตการทำ'}
            </h2>
            <p className="text-sm text-[#7D614B]">
              {isSingleVideo
                ? 'รับชมขั้นตอนการทำทั้งหมดได้ในคลิปเดียว'
                : `กดสลับดูคลิปได้ทั้ง ${videoSteps.length} ช่วง`}
            </p>
          </div>
        </div>
      </div>

      {/* แสดงปุ่มสลับเฉพาะกรณีที่มีหลายคลิป โดยปรับจำนวนคอลัมน์ตามจำนวนคลิปจริง */}
      {!isSingleVideo && (
        <div
          role="tablist"
          aria-label="เลือกคลิปวิดีโอ"
          className={`grid ${gridColsClass} gap-2 sm:gap-3 mb-4`}
        >
          {videoSteps.map((item) => {
            const isActive = item.step === activeStep;
            const hasVideo = Boolean(item.videoUrl);

            return (
              <button
                key={item.step}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveStep(item.step)}
                className={`min-h-[46px] px-2 py-2 rounded-2xl font-semibold text-sm sm:text-base transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                  isActive
                    ? 'bg-[#8C6239] text-[#FFFDF9] border-[#8C6239] shadow-sm'
                    : 'bg-[#F6EFE6] text-[#4A3728] border-[#E8D9C6] hover:bg-[#EFE4D6]'
                }`}
              >
                <PlayCircle
                  className={`w-4 h-4 shrink-0 ${
                    isActive
                      ? 'text-[#EAB8A0]'
                      : hasVideo
                        ? 'text-[#8C6239]'
                        : 'text-[#A88F79]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* คำอธิบายคลิป: ถ้ามี videoSummary รวม (เช่น Red Velvet) แสดงแค่ข้อความรวม; ถ้าไม่มี แสดงตาม Step */}
      {videoSummary ? (
        <div className="rounded-2xl bg-[#F6EFE6]/75 border border-[#EADCCB] px-4 py-3 mb-4">
          <p className="font-heading text-base sm:text-lg font-bold text-[#4A3728]">
            {videoSummary}
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#F6EFE6]/75 border border-[#EADCCB] px-4 py-3 mb-4">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EAB8A0]/45 text-[#6F4626] text-xs font-bold">
              {currentStep.label}
            </span>
            {currentStep.title && (
              <h3 className="font-heading text-base sm:text-lg font-bold text-[#4A3728]">
                {currentStep.title}
              </h3>
            )}
          </div>
          {currentStep.description && (
            <p className="text-sm sm:text-base text-[#5E4736] leading-relaxed">
              {currentStep.description}
            </p>
          )}
        </div>
      )}

      {/* พื้นที่แสดงคลิปวิดีโอ: รองรับทั้งคลิปแนวตั้งมือถือและแนวนอนโดยไม่ตัดขอบสำคัญ */}
      <div className="rounded-2xl overflow-hidden border border-[#E8D9C6] bg-[#2D221A]">
        {currentStep.videoUrl ? (
          youtubeEmbed ? (
            <div className="w-full aspect-video">
              <iframe
                key={youtubeEmbed}
                src={youtubeEmbed}
                title={`${recipeTitle} - ${currentStep.label}`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="w-full flex items-center justify-center bg-[#231A14]">
              <video
                key={currentStep.videoUrl}
                src={currentStep.videoUrl}
                controls
                playsInline
                preload="metadata"
                className="w-full max-h-[68vh] object-contain"
              >
                เบราว์เซอร์ของคุณไม่รองรับการเล่นวิดีโอ HTML5
              </video>
            </div>
          )
        ) : (
          <div className="bg-gradient-to-br from-[#F6EFE6] to-[#FDFBF7] px-5 py-10 sm:py-12 text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-[#FFFDF9] border border-[#EAB8A0] flex items-center justify-center text-[#8C6239] shadow-xs mb-3">
              <Film className="w-7 h-7" />
            </div>
            <p className="font-heading text-lg font-bold text-[#4A3728]">
              พื้นที่เตรียมไว้สำหรับคลิป {currentStep.label}
            </p>
            <p className="mt-1 text-sm sm:text-base text-[#6E5643] max-w-md leading-relaxed">
              นำไฟล์คลิป <code className="px-1.5 py-0.5 rounded bg-[#EFE4D6] text-[#4A3728] text-xs sm:text-sm">.mp4</code>{' '}
              ไปวางในโฟลเดอร์ <code className="px-1.5 py-0.5 rounded bg-[#EFE4D6] text-[#4A3728] text-xs sm:text-sm">public/videos/</code>{' '}
              แล้วใส่ชื่อไฟล์ใน <code className="px-1.5 py-0.5 rounded bg-[#EFE4D6] text-[#4A3728] text-xs sm:text-sm">src/data/recipes.js</code>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
