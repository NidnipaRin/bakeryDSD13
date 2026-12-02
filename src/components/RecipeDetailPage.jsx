import {
  AlertTriangle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Lightbulb,
  Utensils,
} from 'lucide-react';
import IngredientChecklist from './IngredientChecklist';
import VideoStepSwitcher from './VideoStepSwitcher';

export default function RecipeDetailPage({
  recipe,
  totalRecipes,
  onBack,
  onSelectRecipe,
}) {
  const prevId = recipe.id > 1 ? recipe.id - 1 : null;
  const nextId = recipe.id < totalRecipes ? recipe.id + 1 : null;

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#4A3728] pb-12">
      {/* Sticky Top Bar: แถบติดขอบบนจอมือถือแบบโปร่งแสง กดกลับได้ทันที */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[#FDFBF7]/90 border-b border-[#EAE0D2]">
        <div className="max-w-3xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#F6EFE6] hover:bg-[#EDE1D2] active:scale-[0.98] text-[#4A3728] font-semibold text-sm sm:text-base inline-flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#8C6239]" />
            <span>กลับหน้าเมนู</span>
          </button>

          <div className="min-w-0 text-right">
            <p className="text-[11px] font-semibold text-[#8C6239] uppercase tracking-wide">
              สูตรที่ {recipe.id} / {totalRecipes}
            </p>
            <p className="font-heading text-sm sm:text-base font-bold text-[#4A3728] truncate">
              {recipe.shortTitle}
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
        {/* 1. ภาพขนมที่ทำสำเร็จ + ชื่อเมนู */}
        <section className="rounded-3xl bg-[#FFFDF9] border border-[#EDE0D0] bakery-shadow overflow-hidden">
          <div className="p-4 sm:p-6 pb-3 sm:pb-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF0EA] border border-[#EAB8A0]/70 text-[#8C4D32] text-xs sm:text-sm font-semibold mb-2.5">
              <span>สูตรเรียนที่ {recipe.id}</span>
              <span>•</span>
              <span>คลาสครูปิ๊ก</span>
            </div>

            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#4A3728] leading-snug">
              {recipe.title}
            </h1>
            <p className="mt-1.5 text-base text-[#6B5340] leading-relaxed">
              {recipe.subtitle}
            </p>
          </div>

          <div className="px-4 sm:px-6 pb-4 sm:pb-6">
            {recipe.heroImages?.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recipe.heroImages.map((img, idx) => (
                  <figure
                    key={idx}
                    className="rounded-2xl overflow-hidden border border-[#EAE0D2] bg-[#F6EFE6]"
                  >
                    <img
                      src={img.src}
                      alt={img.caption || recipe.title}
                      className="w-full h-64 sm:h-72 object-cover"
                    />
                    {img.caption && (
                      <figcaption className="px-3 py-2 text-center text-xs sm:text-sm text-[#6E5643] bg-[#FFFDF9] border-t border-[#EAE0D2]">
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            ) : recipe.heroFit === 'contain' ? (
              <div className="rounded-2xl overflow-hidden border border-[#EAE0D2] watercolor-paper p-5 flex items-center justify-center">
                <img
                  src={recipe.heroImage}
                  alt={recipe.title}
                  className="max-h-72 w-auto object-contain drop-shadow-sm"
                />
              </div>
            ) : (
              <div className="rounded-2xl overflow-hidden border border-[#EAE0D2] bg-[#F6EFE6]">
                <img
                  src={recipe.heroImage}
                  alt={recipe.title}
                  className="w-full max-h-[460px] object-cover"
                />
              </div>
            )}

            <p className="mt-2.5 text-center text-xs sm:text-sm text-[#8A705B]">
              {recipe.heroCaption}
            </p>
          </div>
        </section>

        {/* 2. ป้ายสรุปการอบ & คำเตือนสำคัญ */}
        <section className="rounded-3xl bg-[#FFFDF9] border border-[#EDE0D0] bakery-shadow p-4 sm:p-6 space-y-4">
          <h2 className="font-heading text-xl font-bold text-[#4A3728] flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#D9825B]" />
            <span>สรุปอุณหภูมิเตาอบ & ข้อควรจำ</span>
          </h2>

          {/* กล่องไอคอนอุณหภูมิ & เวลา */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#F6EFE6] border border-[#E8D9C6] p-3.5 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFFDF9] flex items-center justify-center text-[#D9825B] shrink-0 shadow-xs">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#8C6239]">อุณหภูมิเตาอบ</p>
                <p className="text-base font-bold text-[#4A3728] leading-snug mt-0.5">
                  {recipe.bakingSummary.temp}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F6EFE6] border border-[#E8D9C6] p-3.5 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFFDF9] flex items-center justify-center text-[#8C6239] shrink-0 shadow-xs">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#8C6239]">เวลาการอบ</p>
                <p className="text-base font-bold text-[#4A3728] leading-snug mt-0.5">
                  {recipe.bakingSummary.time}
                </p>
              </div>
            </div>
          </div>

          {/* รายละเอียดการอบเพิ่มเติม / ปริมาณที่ได้ */}
          <div className="rounded-2xl bg-[#FDFBF7] border border-[#EAE0D2] p-3.5">
            <p className="text-sm font-bold text-[#8C6239] mb-1.5">
              ปริมาณ & รายละเอียดการอบ:
            </p>
            <ul className="space-y-1 text-base text-[#4A3728]">
              {recipe.bakingSummary.details.map((line, index) => (
                <li key={index} className="flex items-start gap-2 leading-relaxed">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#EAB8A0] shrink-0" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* ป้ายเน้นย้ำข้อควรระวัง / สำคัญมาก */}
          {recipe.criticalWarnings?.length > 0 && (
            <div className="space-y-2.5">
              {recipe.criticalWarnings.map((warningText, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#FDF0EA] border-l-4 border-[#D9825B] px-4 py-3 flex items-start gap-3"
                >
                  <AlertTriangle className="w-5 h-5 text-[#C95E36] shrink-0 mt-0.5" />
                  <p className="text-base font-semibold text-[#7A351B] leading-relaxed">
                    {warningText}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. คลิปวิดีโอสาธิตวิธีทำ */}
        <VideoStepSwitcher
          videoSteps={recipe.videoSteps}
          videoSummary={recipe.videoSummary}
          recipeTitle={recipe.title}
        />

        {/* 5. ส่วนผสมแบบกดเช็กได้ (Interactive Checklist) */}
        <IngredientChecklist
          recipeId={recipe.id}
          ingredientGroups={recipe.ingredientGroups}
        />

        {/* 6. วิธีทำแยกตามหมวดหมู่ชัดเจน */}
        <section className="rounded-3xl bg-[#FFFDF9] border border-[#EDE0D0] bakery-shadow p-4 sm:p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-10 h-10 rounded-2xl bg-[#F6EFE6] flex items-center justify-center text-[#8C6239] shrink-0">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold text-[#4A3728] leading-snug">
                ขั้นตอนวิธีทำ
              </h2>
              <p className="text-sm text-[#7D614B]">
                เรียงลำดับตามสูตรในห้องเรียน อ่านง่ายทีละขั้น
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {recipe.methodGroups.map((group, groupIdx) => (
              <div
                key={groupIdx}
                className="rounded-2xl bg-[#FDFBF7] border border-[#EAE0D2] p-4 sm:p-5"
              >
                <h3 className="font-heading text-lg font-bold text-[#8C6239] mb-3.5 pb-2 border-b border-[#EDE0D0]">
                  {group.title}
                </h3>

                <ol className="space-y-3.5">
                  {group.steps.map((step, stepIdx) => (
                    <li key={stepIdx} className="flex items-start gap-3">
                      <span className="mt-0.5 w-7 h-7 rounded-full bg-[#8C6239] text-[#FFFDF9] text-sm font-bold flex items-center justify-center shrink-0">
                        {stepIdx + 1}
                      </span>

                      <div className="flex-1 min-w-0">
                        {step.title && (
                          <p className="font-heading font-bold text-[#4A3728] text-base mb-0.5">
                            {step.title}
                          </p>
                        )}
                        <p className="text-base text-[#4A3728] leading-relaxed">
                          {step.text}
                        </p>

                        {step.warning && (
                          <div className="mt-2 rounded-xl bg-[#FDF0EA] border border-[#EAB8A0] px-3 py-2 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-[#C95E36] shrink-0 mt-1" />
                            <span className="text-sm sm:text-base font-semibold text-[#8C3F21] leading-relaxed">
                              {step.warning}
                            </span>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>

        {/* 7. กล่องเกร็ดน่ารู้ / บันทึกจากห้องเรียนครูปิ๊ก */}
        {recipe.classroomNotes?.length > 0 && (
          <section className="rounded-3xl bg-gradient-to-br from-[#F6EFE6] to-[#FDF5EC] border border-[#E5D3BE] bakery-shadow p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-[#FFFDF9] border border-[#EAB8A0] flex items-center justify-center text-[#8C6239] shrink-0">
                <Lightbulb className="w-5 h-5 text-[#D9825B]" />
              </div>
              <h2 className="font-heading text-xl font-bold text-[#4A3728]">
                {recipe.classroomNotesTitle || 'เกร็ดน่ารู้ / บันทึกจากห้องเรียนครูปิ๊ก'}
              </h2>
            </div>

            <ul className="space-y-2.5">
              {recipe.classroomNotes.map((note, idx) => (
                <li
                  key={idx}
                  className="rounded-2xl bg-[#FFFDF9]/85 border border-[#EADCCB] px-4 py-3 text-base text-[#4A3728] leading-relaxed"
                >
                  {note}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 8. ปุ่มเลื่อนไปสูตรก่อนหน้า / ถัดไป และปุ่มกลับหน้าแรก */}
        <nav
          aria-label="เปลี่ยนเมนู"
          className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 flex-1">
            {prevId ? (
              <button
                type="button"
                onClick={() => onSelectRecipe(prevId)}
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FFFDF9] border border-[#E3D4C1] hover:bg-[#F6EFE6] text-[#4A3728] font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-[#8C6239]" />
                <span>สูตรก่อนหน้า ({prevId})</span>
              </button>
            ) : (
              <div className="hidden sm:block flex-1" />
            )}

            {nextId ? (
              <button
                type="button"
                onClick={() => onSelectRecipe(nextId)}
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FFFDF9] border border-[#E3D4C1] hover:bg-[#F6EFE6] text-[#4A3728] font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>สูตรถัดไป ({nextId})</span>
                <ChevronRight className="w-4 h-4 text-[#8C6239]" />
              </button>
            ) : (
              <div className="hidden sm:block flex-1" />
            )}
          </div>

          <button
            type="button"
            onClick={onBack}
            className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#8C6239] hover:bg-[#704C29] text-[#FFFDF9] font-semibold text-base inline-flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>กลับหน้าเมนูทั้งหมด</span>
          </button>
        </nav>
      </main>
    </div>
  );
}
