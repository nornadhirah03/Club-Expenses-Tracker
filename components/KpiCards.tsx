'use client';

import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import { formatRM } from '@/lib/transaksi';

interface KpiCardsProps {
  totalPendapatan: number;
  totalPerbelanjaan: number;
  bakiSemasa: number;
  incomeCount: number;
  expenseCount: number;
  totalCount: number;
  isLoading: boolean;
}

export function KpiCards({
  totalPendapatan,
  totalPerbelanjaan,
  bakiSemasa,
  incomeCount,
  expenseCount,
  totalCount,
  isLoading,
}: KpiCardsProps) {
  const isDeficit = bakiSemasa < 0;

  return (
    <section
      id="ringkasan"
      aria-label="Ringkasan Kewangan Kelab"
      className="grid grid-cols-1 gap-4 md:grid-cols-3"
    >
      {/* Card 1: Jumlah Pendapatan */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">
            Jumlah Pendapatan (RM)
          </span>
          <ArrowDownLeft className="h-4 w-4 text-emerald-600" aria-hidden="true" />
        </div>
        {isLoading ? (
          <div className="mt-3 h-8 w-40 animate-pulse rounded bg-slate-100" />
        ) : (
          <p className="mt-3 font-mono text-2xl font-semibold tracking-tight text-emerald-700 tabular-nums sm:text-[28px]">
            + {formatRM(totalPendapatan)}
          </p>
        )}
        <p className="mt-2 text-xs text-slate-500 tabular-nums">
          {isLoading ? 'Mengira rekod...' : `${incomeCount} rekod wang masuk`}
        </p>
      </div>

      {/* Card 2: Jumlah Perbelanjaan */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">
            Jumlah Perbelanjaan (RM)
          </span>
          <ArrowUpRight className="h-4 w-4 text-red-600" aria-hidden="true" />
        </div>
        {isLoading ? (
          <div className="mt-3 h-8 w-40 animate-pulse rounded bg-slate-100" />
        ) : (
          <p className="mt-3 font-mono text-2xl font-semibold tracking-tight text-red-700 tabular-nums sm:text-[28px]">
            − {formatRM(totalPerbelanjaan)}
          </p>
        )}
        <p className="mt-2 text-xs text-slate-500 tabular-nums">
          {isLoading ? 'Mengira rekod...' : `${expenseCount} rekod wang keluar`}
        </p>
      </div>

      {/* Card 3: Baki Semasa */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">
            Baki Semasa (RM)
          </span>
          <Wallet
            className={`h-4 w-4 ${isDeficit ? 'text-red-600' : 'text-slate-700'}`}
            aria-hidden="true"
          />
        </div>
        {isLoading ? (
          <div className="mt-3 h-8 w-40 animate-pulse rounded bg-slate-100" />
        ) : (
          <p
            className={`mt-3 font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-[28px] ${
              isDeficit ? 'text-red-600' : 'text-slate-900'
            }`}
          >
            {formatRM(bakiSemasa)}
          </p>
        )}
        <p className="mt-2 text-xs text-slate-500 tabular-nums">
          {isLoading
            ? 'Mengira baki...'
            : isDeficit
              ? `Defisit · daripada ${totalCount} jumlah transaksi`
              : `Lebihan · daripada ${totalCount} jumlah transaksi`}
        </p>
      </div>
    </section>
  );
}
