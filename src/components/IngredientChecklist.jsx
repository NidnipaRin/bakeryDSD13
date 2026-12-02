import { useEffect, useState } from 'react';
import { Check, RotateCcw, Scale } from 'lucide-react';

export default function IngredientChecklist({ recipeId, ingredientGroups }) {
  const storageKey = `krupick-bakery-checked-${recipeId}`;

  const [checkedMap, setCheckedMap] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setCheckedMap(saved ? JSON.parse(saved) : {});
    } catch {
      setCheckedMap({});
    }
  }, [storageKey]);

  const updateCheckedMap = (nextMap) => {
    setCheckedMap(nextMap);
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextMap));
    } catch {
      // ข้ามการบันทึกหากเบราว์เซอร์ปิด localStorage
    }
  };

  const toggleItem = (itemId) => {
    updateCheckedMap({
      ...checkedMap,
      [itemId]: !checkedMap[itemId],
    });
  };

  const resetAll = () => {
    updateCheckedMap({});
  };

  const totalItems = ingredientGroups.reduce(
    (sum, group) => sum + group.items.length,
    0
  );
  const checkedCount = ingredientGroups.reduce(
    (sum, group) =>
      sum + group.items.filter((item) => Boolean(checkedMap[item.id])).length,
    0
  );

  return (
    <section className="rounded-3xl bg-[#FFFDF9] border border-[#EDE0D0] bakery-shadow p-4 sm:p-6">
      {/* หัวข้อ + ตัวนับ + ปุ่มล้างการติ๊ก */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#F6EFE6] flex items-center justify-center text-[#8C6239] shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-[#4A3728] leading-snug">
              ส่วนผสมทั้งหมด
            </h2>
            <p className="text-sm text-[#7D614B]">
              แตะแต่ละรายการเพื่อติ๊กเช็กเมื่อชั่งตวงเสร็จแล้ว
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#F6EFE6] text-[#8C6239] text-sm font-semibold">
            {checkedCount} / {totalItems}
          </span>
          {checkedCount > 0 && (
            <button
              type="button"
              onClick={resetAll}
              className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#FDF0EA] hover:bg-[#F8DFD3] text-[#8C4D32] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>ล้างที่ติ๊ก</span>
            </button>
          )}
        </div>
      </div>

      {/* การ์ดย่อยแยกตามหมวดส่วนผสม */}
      <div className="space-y-4">
        {ingredientGroups.map((group) => {
          const groupDone = group.items.filter((item) => checkedMap[item.id]).length;

          return (
            <div
              key={group.id}
              className="rounded-2xl bg-[#FDFBF7] border border-[#EAE0D2] p-3.5 sm:p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <h3 className="font-heading text-lg font-bold text-[#8C6239]">
                  {group.title}
                </h3>
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#F6EFE6] text-[#7A5D46]">
                  {groupDone}/{group.items.length}
                </span>
              </div>

              {group.note && (
                <p className="mb-3 text-sm text-[#8C4D32] bg-[#FDF0EA] border border-[#EAB8A0]/60 rounded-xl px-3 py-2 leading-relaxed">
                  {group.note}
                </p>
              )}

              <ul className="space-y-2">
                {group.items.map((item) => {
                  const isChecked = Boolean(checkedMap[item.id]);

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isChecked}
                        onClick={() => toggleItem(item.id)}
                        className={`w-full min-h-[48px] text-left px-3 py-2.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                          isChecked
                            ? 'bg-[#F6EFE6]/70 border-[#E2D4C3] opacity-75'
                            : 'bg-[#FFFDF9] border-[#EDE0D0] hover:border-[#D9BE9F] active:scale-[0.995]'
                        }`}
                      >
                        {/* ช่องติ๊กขนาดกดง่ายด้วยนิ้ว */}
                        <span
                          className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                            isChecked
                              ? 'bg-[#8C6239] border-[#8C6239] text-[#FFFDF9]'
                              : 'bg-[#FFFDF9] border-[#C9B39B]'
                          }`}
                        >
                          {isChecked && <Check className="w-4 h-4 stroke-[3]" />}
                        </span>

                        {/* ชื่อส่วนผสม + หมายเหตุ */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                            <span
                              className={`text-base font-medium leading-relaxed ${
                                isChecked
                                  ? 'line-through text-[#8D7866]'
                                  : 'text-[#4A3728]'
                              }`}
                            >
                              {item.name}
                            </span>

                            <span
                              className={`text-sm sm:text-base font-bold shrink-0 px-2.5 py-0.5 rounded-lg ${
                                isChecked
                                  ? 'line-through bg-[#EAE0D2]/70 text-[#8D7866]'
                                  : 'bg-[#F6EFE6] text-[#8C6239]'
                              }`}
                            >
                              {item.amount}
                            </span>
                          </div>

                          {item.note && (
                            <p
                              className={`mt-1 text-sm leading-relaxed ${
                                isChecked ? 'text-[#9B8776]' : 'text-[#7A5D46]'
                              }`}
                            >
                              ({item.note})
                            </p>
                          )}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
