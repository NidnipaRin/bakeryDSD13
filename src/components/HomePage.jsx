import { BookOpen, ChefHat, Flame, Sparkles, Video } from "lucide-react";
import { CLASS_INFO } from "../data/recipes";

export default function HomePage({ recipes, onSelectRecipe }) {
  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#4A3728]">
      {/* Hero Section: กะทัดรัดพอดีจอมือถือ อบอุ่นสไตล์โฮมเบเกอรี่ญี่ปุ่น */}
      <header className="relative overflow-hidden bg-gradient-to-b from-[#F6EFE6] via-[#FAF5ED] to-[#FDFBF7] border-b border-[#EFE3D3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-6 sm:pt-9 sm:pb-8">
          <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFFDF9] border border-[#EAB8A0]/70 text-[#8C6239] text-sm font-medium shadow-xs mb-3">
              <ChefHat className="w-4 h-4 text-[#8C6239] shrink-0" />
              <span>คลาสเบเกอรี่ • เขต 13 ดินแดง</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#4A3728] tracking-tight leading-snug">
              {CLASS_INFO.title}
            </h1>

            <p className="mt-2.5 text-base sm:text-lg text-[#6B5340] leading-relaxed">
              {CLASS_INFO.subtitle}
            </p>

            {/* จุดเด่นย่อๆ สำหรับคนเปิดดูบนมือถือ */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-[#7A5D46]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFDF9] border border-[#E8D9C6]">
                <Sparkles className="w-3.5 h-3.5 text-[#D9825B]" />
                ติ๊กเช็กส่วนผสมได้
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFDF9] border border-[#E8D9C6]">
                <Video className="w-3.5 h-3.5 text-[#8C6239]" />
                มีคลิปวิดีโอครบทุกเมนู
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Recipe Grid: มือถือ 1 คอลัมน์, แท็บเล็ต 2 คอลัมน์, คอมฯ 3 คอลัมน์ */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-9">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#4A3728]">
            เลือกเมนูที่ต้องการทำ
          </h2>
          <span className="text-sm font-medium px-3 py-1 rounded-full bg-[#F6EFE6] text-[#8C6239]">
            ทั้งหมด {recipes.length} เมนู
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {recipes.map((recipe) => {
            const hasRealVideo = recipe.videoSteps.some((step) =>
              Boolean(step.videoUrl),
            );
            const totalIngredients = recipe.ingredientGroups.reduce(
              (sum, group) => sum + group.items.length,
              0,
            );

            return (
              <article
                key={recipe.id}
                onClick={() => onSelectRecipe(recipe.id)}
                className="group cursor-pointer rounded-3xl bg-[#FFFDF9] border border-[#EDE0D0] bakery-shadow bakery-card-hover overflow-hidden flex flex-col"
              >
                {/* ภาพวาดสีน้ำหลักประจำการ์ดหน้าแรก + ป้ายหมายเลขสูตรและอุณหภูมิอบ */}
                <div className="relative aspect-[16/11] watercolor-paper border-b border-[#EFE3D3] overflow-hidden flex items-center justify-center pt-11 pb-3 px-6">
                  <img
                    src={recipe.watercolorImage || recipe.heroImage}
                    alt={recipe.title}
                    className="w-full h-full object-contain drop-shadow-sm transition-transform duration-500 group-hover:scale-[1.04]"
                    loading="lazy"
                  />

                  {/* ป้ายหมายเลขสูตร 1-6 */}
                  <span className="absolute top-3 left-3 inline-flex items-center px-3 py-1 rounded-full bg-[#4A3728]/85 text-[#FFFDF9] text-xs font-semibold backdrop-blur-xs shadow-xs">
                    สูตรที่ {recipe.id}
                  </span>

                  {/* ป้ายบอกอุณหภูมิอบสั้นๆ */}
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFFDF9]/95 border border-[#EAB8A0] text-[#8C6239] text-xs font-semibold shadow-xs">
                    <Flame className="w-3.5 h-3.5 text-[#D9825B]" />
                    {recipe.bakingSummary.tempBadge}
                  </span>
                </div>

                {/* รายละเอียดการ์ด */}
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-heading text-xl font-bold text-[#4A3728] leading-snug group-hover:text-[#8C6239] transition-colors">
                    {recipe.title}
                  </h3>

                  <p className="mt-1.5 text-sm sm:text-base text-[#6E5643] leading-relaxed line-clamp-2">
                    {recipe.subtitle}
                  </p>

                  {/* ข้อมูลสรุปสั้นๆ */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-[#7D614B]">
                    <span className="px-2.5 py-1 rounded-lg bg-[#F6EFE6]">
                      {recipe.ingredientGroups.length > 1
                        ? `${recipe.ingredientGroups.length} กลุ่มส่วนผสม (${totalIngredients} รายการ)`
                        : `ส่วนผสม ${totalIngredients} รายการ`}
                    </span>
                    {hasRealVideo && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FDF0EA] text-[#9E5233] font-medium">
                        <Video className="w-3.5 h-3.5" />
                        {recipe.videoSteps.length === 1
                          ? "มีคลิปสาธิตวิธีทำ"
                          : `มีคลิป ${recipe.videoSteps.length} ช่วง`}
                      </span>
                    )}
                  </div>

                  {/* ปุ่มกดดูสูตร (ความสูงไม่ต่ำกว่า 44px กดง่ายด้วยนิ้วเดียว) */}
                  <div className="mt-5 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectRecipe(recipe.id);
                      }}
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#8C6239] hover:bg-[#704C29] active:scale-[0.99] text-[#FFFDF9] font-semibold text-base transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>เปิดดูสูตรและวิธีทำ</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 sm:px-6 pb-10 pt-4 text-center text-sm text-[#8A705B]">
        <div className="rounded-2xl bg-[#F6EFE6]/70 border border-[#EAE0D2] px-4 py-4">
          <p className="font-medium text-[#4A3728]">
            บันทึกทบทวนสูตรเบเกอรี่ • {CLASS_INFO.instructor} (
            {CLASS_INFO.schoolName})
          </p>
        </div>
      </footer>
    </div>
  );
}
