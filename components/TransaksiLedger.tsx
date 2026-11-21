'use client';

import {
  Download,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  JENIS_TRANSAKSI_OPTIONS,
  KATEGORI_OPTIONS,
  formatRM,
  formatTarikh,
  type TransaksiRecord,
} from '@/lib/transaksi';

interface TransaksiLedgerProps {
  transactions: TransaksiRecord[];
  filteredTransactions: TransaksiRecord[];
  isLoading: boolean;
  loadError: string | null;
  searchQuery: string;
  selectedJenis: string;
  selectedKategori: string;
  onSearchChange: (value: string) => void;
  onJenisChange: (value: string) => void;
  onKategoriChange: (value: string) => void;
  onResetFilters: () => void;
  onRetryLoad: () => void;
  onOpenCreate: () => void;
  onOpenEdit: (record: TransaksiRecord) => void;
  onOpenDelete: (record: TransaksiRecord) => void;
  onExportCsv: () => void;
}

export function TransaksiLedger({
  transactions,
  filteredTransactions,
  isLoading,
  loadError,
  searchQuery,
  selectedJenis,
  selectedKategori,
  onSearchChange,
  onJenisChange,
  onKategoriChange,
  onResetFilters,
  onRetryLoad,
  onOpenCreate,
  onOpenEdit,
  onOpenDelete,
  onExportCsv,
}: TransaksiLedgerProps) {
  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    selectedJenis !== 'Semua' ||
    selectedKategori !== 'Semua';

  const filteredNet = filteredTransactions.reduce((acc, item) => {
    return item.jenis_transaksi === 'Pendapatan'
      ? acc + item.jumlah_rm
      : acc - item.jumlah_rm;
  }, 0);

  return (
    <section
      id="lejar-transaksi"
      aria-label="Lejar Transaksi Kelab"
      className="rounded-xl border border-slate-200 bg-white"
    >
      {/* Header & Filter Toolbar */}
      <div className="border-b border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-slate-900">
              Lejar Transaksi
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {isLoading
                ? 'Memuatkan senarai transaksi...'
                : `Memaparkan ${filteredTransactions.length} daripada ${transactions.length} rekod`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Segmented Type Filter */}
            <div
              role="group"
              aria-label="Tapis mengikut jenis transaksi"
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {(['Semua', ...JENIS_TRANSAKSI_OPTIONS] as const).map((jenis) => {
                const active = selectedJenis === jenis;
                return (
                  <button
                    key={jenis}
                    type="button"
                    onClick={() => onJenisChange(jenis)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {jenis}
                  </button>
                );
              })}
            </div>

            {/* Category Dropdown */}
            <select
              aria-label="Tapis mengikut kategori"
              value={selectedKategori}
              onChange={(e) => onKategoriChange(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            >
              <option value="Semua">Semua Kategori</option>
              {KATEGORI_OPTIONS.map((kat) => (
                <option key={kat} value={kat}>
                  {kat}
                </option>
              ))}
            </select>

            {/* Export CSV */}
            <button
              type="button"
              onClick={onExportCsv}
              disabled={isLoading || filteredTransactions.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Eksport CSV
            </button>
          </div>
        </div>

        {/* Search Input & Active Reset */}
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari perkara atau penerangan..."
              aria-label="Cari perkara transaksi"
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-slate-600 hover:text-slate-900 sm:self-auto whitespace-nowrap"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Set semula penapis
            </button>
          )}
        </div>
      </div>

      {/* Body States */}
      {isLoading ? (
        <div className="divide-y divide-slate-100 p-5 sm:p-6">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
            >
              <div className="space-y-2">
                <div className="h-4 w-56 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-red-700">{loadError}</p>
          <p className="mt-1 text-xs text-slate-500">
            Semak sambungan pangkalan data PostgreSQL (`DATABASE_URL`) dan cuba semula.
          </p>
          <button
            type="button"
            onClick={onRetryLoad}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Cuba Lagi
          </button>
        </div>
      ) : transactions.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="font-[family-name:var(--font-display)] text-base font-medium text-slate-900">
            Belum ada rekod transaksi
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Mulakan dengan merekodkan pendapatan atau perbelanjaan pertama kelab anda.
          </p>
          <button
            type="button"
            onClick={onOpenCreate}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Transaksi Pertama
          </button>
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-900">
            Tiada rekod sepadan dengan penapis semasa
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Cuba tukar kata kunci carian, kategori, atau jenis transaksi.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Set Semula Penapis
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-500">
                  <th className="py-3 pr-4 pl-6">Tarikh</th>
                  <th className="px-4 py-3">Perkara</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Jenis</th>
                  <th className="px-4 py-3 text-right">Jumlah (RM)</th>
                  <th className="py-3 pr-6 pl-4 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredTransactions.map((item) => {
                  const isIncome = item.jenis_transaksi === 'Pendapatan';
                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="py-3.5 pr-4 pl-6 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {formatTarikh(item.tarikh)}
                      </td>
                      <td className="max-w-md px-4 py-3.5 font-medium text-slate-900">
                        {item.perkara}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {item.kategori}
                      </td>
                      <td
                        className={`px-4 py-3.5 font-medium whitespace-nowrap ${
                          isIncome ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        <span aria-hidden="true" className="mr-1 font-mono">
                          {isIncome ? '+' : '−'}
                        </span>
                        {item.jenis_transaksi}
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                          isIncome ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {isIncome ? '+' : '−'} {formatRM(item.jumlah_rm)}
                      </td>
                      <td className="py-3.5 pr-6 pl-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onOpenEdit(item)}
                            aria-label={`Edit ${item.perkara}`}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenDelete(item)}
                            aria-label={`Padam ${item.perkara}`}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Padam
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile List */}
          <div className="divide-y divide-slate-100 md:hidden">
            {filteredTransactions.map((item) => {
              const isIncome = item.jenis_transaksi === 'Pendapatan';
              return (
                <div key={item.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">
                        {item.perkara}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        <span>{item.kategori}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatTarikh(item.tarikh)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            isIncome ? 'text-emerald-700' : 'text-red-700'
                          }
                        >
                          {isIncome ? '+ Pendapatan' : '− Perbelanjaan'}
                        </span>
                      </div>
                    </div>

                    <p
                      className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${
                        isIncome ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {isIncome ? '+' : '−'} {formatRM(item.jumlah_rm)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenEdit(item)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDelete(item)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Padam
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Summary */}
          <div className="flex flex-col gap-1 border-t border-slate-200 bg-slate-50/50 px-5 py-3.5 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>
              {hasActiveFilter
                ? `Aliran bersih bagi ${filteredTransactions.length} rekod ditapis`
                : `Aliran bersih keseluruhan (${filteredTransactions.length} rekod)`}
            </span>
            <span
              className={`font-mono text-sm font-semibold tabular-nums ${
                filteredNet < 0 ? 'text-red-600' : 'text-slate-900'
              }`}
            >
              {filteredNet >= 0 ? '+ ' : ''}
              {formatRM(filteredNet)}
            </span>
          </div>
        </>
      )}
    </section>
  );
}
