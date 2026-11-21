'use client';

import { KATEGORI_OPTIONS, formatRM, type TransaksiRecord } from '@/lib/transaksi';

interface CategoryBreakdownProps {
  transactions: TransaksiRecord[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

export function CategoryBreakdown({
  transactions,
  activeCategory,
  onSelectCategory,
}: CategoryBreakdownProps) {
  const summaries = KATEGORI_OPTIONS.map((category) => {
    let income = 0;
    let expense = 0;
    let count = 0;

    for (const item of transactions) {
      if (item.kategori === category) {
        count += 1;
        if (item.jenis_transaksi === 'Pendapatan') {
          income += item.jumlah_rm;
        } else {
          expense += item.jumlah_rm;
        }
      }
    }

    return {
      category,
      income,
      expense,
      totalActivity: income + expense,
      count,
    };
  });

  const maxActivity = Math.max(
    1,
    ...summaries.map((item) => item.totalActivity)
  );

  return (
    <section
      id="pecahan-kategori"
      aria-label="Pecahan Mengikut Kategori"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-slate-900">
            Pecahan Mengikut Kategori
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Klik mana-mana kategori untuk menapis lejar transaksi di atas.
          </p>
        </div>
        {activeCategory !== 'Semua' && (
          <button
            type="button"
            onClick={() => onSelectCategory('Semua')}
            className="self-start text-xs font-medium text-slate-600 underline underline-offset-4 hover:text-slate-900 sm:self-auto whitespace-nowrap"
          >
            Papar semua kategori
          </button>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {summaries.map((item) => {
          const isSelected = activeCategory === item.category;
          const incomePercent =
            item.totalActivity > 0 ? (item.income / maxActivity) * 100 : 0;
          const expensePercent =
            item.totalActivity > 0 ? (item.expense / maxActivity) * 100 : 0;

          return (
            <button
              key={item.category}
              type="button"
              onClick={() =>
                onSelectCategory(isSelected ? 'Semua' : item.category)
              }
              className={`group rounded-lg border p-3.5 text-left transition-colors ${
                isSelected
                  ? 'border-slate-900 bg-slate-50'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-900">
                  {item.category}
                </span>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {item.count} rekod
                </span>
              </div>

              <div className="mt-2.5 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                {incomePercent > 0 && (
                  <div
                    style={{ width: `${Math.max(incomePercent, 4)}%` }}
                    className="h-full bg-emerald-600"
                  />
                )}
                {expensePercent > 0 && (
                  <div
                    style={{ width: `${Math.max(expensePercent, 4)}%` }}
                    className="h-full bg-red-600"
                  />
                )}
              </div>

              <div className="mt-2.5 space-y-0.5 font-mono text-xs tabular-nums">
                {item.income > 0 && (
                  <div className="text-emerald-700">+ {formatRM(item.income)}</div>
                )}
                {item.expense > 0 && (
                  <div className="text-red-700">− {formatRM(item.expense)}</div>
                )}
                {item.income === 0 && item.expense === 0 && (
                  <div className="text-slate-400">RM 0.00</div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
