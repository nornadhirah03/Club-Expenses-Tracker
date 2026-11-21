'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { KpiCards } from '@/components/KpiCards';
import { TransaksiLedger } from '@/components/TransaksiLedger';
import { CategoryBreakdown } from '@/components/CategoryBreakdown';
import { TransaksiModal } from '@/components/TransaksiModal';
import { DeleteConfirmModal } from '@/components/DeleteConfirmModal';
import { ToastContainer, type ToastItem } from '@/components/ToastContainer';
import {
  type TransaksiPayload,
  type TransaksiRecord,
} from '@/lib/transaksi';

export default function ClubExpenseTrackerPage() {
  const [transactions, setTransactions] = useState<TransaksiRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJenis, setSelectedJenis] = useState('Semua');
  const [selectedKategori, setSelectedKategori] = useState('Semua');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<TransaksiRecord | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<TransaksiRecord | null>(null);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastCounterRef = useRef(0);

  const pushToast = useCallback((type: 'success' | 'error', message: string) => {
    toastCounterRef.current += 1;
    const id = toastCounterRef.current;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const fetchTransactions = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await fetch('/api/transaksi', { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Gagal memuatkan data transaksi.');
      }
      setTransactions(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal menghubungi pelayan.';
      setLoadError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadInitial() {
      try {
        const response = await fetch('/api/transaksi', { cache: 'no-store' });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || 'Gagal memuatkan data transaksi.');
        }
        if (!cancelled) {
          setTransactions(Array.isArray(result.data) ? result.data : []);
          setLoadError(null);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error ? err.message : 'Gagal menghubungi pelayan.';
          setLoadError(message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }
    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  const { totalPendapatan, totalPerbelanjaan, bakiSemasa, incomeCount, expenseCount } =
    useMemo(() => {
      let income = 0;
      let expense = 0;
      let inCount = 0;
      let exCount = 0;

      for (const item of transactions) {
        if (item.jenis_transaksi === 'Pendapatan') {
          income += item.jumlah_rm;
          inCount += 1;
        } else {
          expense += item.jumlah_rm;
          exCount += 1;
        }
      }

      return {
        totalPendapatan: Math.round(income * 100) / 100,
        totalPerbelanjaan: Math.round(expense * 100) / 100,
        bakiSemasa: Math.round((income - expense) * 100) / 100,
        incomeCount: inCount,
        expenseCount: exCount,
      };
    }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return transactions.filter((item) => {
      if (selectedJenis !== 'Semua' && item.jenis_transaksi !== selectedJenis) {
        return false;
      }
      if (selectedKategori !== 'Semua' && item.kategori !== selectedKategori) {
        return false;
      }
      if (
        query !== '' &&
        !item.perkara.toLowerCase().includes(query) &&
        !item.kategori.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [transactions, searchQuery, selectedJenis, selectedKategori]);

  const handleOpenCreate = () => {
    setEditingRecord(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (record: TransaksiRecord) => {
    setEditingRecord(record);
    setIsFormOpen(true);
  };

  const handleSaveTransaksi = async (
    payload: TransaksiPayload,
    editingId?: number
  ) => {
    const isEdit = typeof editingId === 'number';
    const url = isEdit ? `/api/transaksi/${editingId}` : '/api/transaksi';
    const method = isEdit ? 'PATCH' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (!response.ok) {
      const errorMsg = result.error || 'Gagal menyimpan transaksi.';
      pushToast('error', errorMsg);
      throw new Error(errorMsg);
    }

    await fetchTransactions();
    pushToast(
      'success',
      isEdit
        ? 'Rekod transaksi berjaya dikemas kini.'
        : 'Rekod transaksi baharu berjaya disimpan.'
    );
  };

  const handleConfirmDelete = async (id: number) => {
    try {
      const response = await fetch(`/api/transaksi/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Gagal memadam rekod transaksi.');
      }

      setDeletingRecord(null);
      setTransactions((prev) => prev.filter((item) => item.id !== id));
      pushToast('success', 'Rekod transaksi telah dipadam.');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal memadam rekod transaksi.';
      pushToast('error', message);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedJenis('Semua');
    setSelectedKategori('Semua');
  };

  const handleExportCsv = () => {
    if (filteredTransactions.length === 0) return;

    const escapeCsv = (value: string) => {
      const safe = value.replace(/"/g, '""');
      return `"${safe}"`;
    };

    const headers = ['ID', 'Tarikh', 'Perkara', 'Kategori', 'Jenis Transaksi', 'Jumlah (RM)'];
    const rows = filteredTransactions.map((item) => [
      String(item.id),
      item.tarikh.slice(0, 10),
      escapeCsv(item.perkara),
      escapeCsv(item.kategori),
      escapeCsv(item.jenis_transaksi),
      item.jumlah_rm.toFixed(2),
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `club-expense-tracker-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    pushToast('success', 'Fail CSV berjaya dieksport.');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#ringkasan"
            className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-lg"
          >
            Club Expense Tracker
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
          >
            <a
              href="#ringkasan"
              className="transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Ringkasan
            </a>
            <a
              href="#lejar-transaksi"
              className="transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Lejar Transaksi
            </a>
            <a
              href="#pecahan-kategori"
              className="transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Pecahan Kategori
            </a>
          </nav>

          {/* Zone 3: Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Transaksi
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {/* Page Heading */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-slate-900 text-balance sm:text-3xl">
              Sistem Penjejak Bajet & Perbelanjaan Kelab
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600 sm:text-base">
              Urus rekod pendapatan tajaan, kutipan yuran, dan perbelanjaan program kelab pelajar dalam satu lejar berpusat.
            </p>
          </div>
        </div>

        {/* 3 Main Statistic Cards */}
        <KpiCards
          totalPendapatan={totalPendapatan}
          totalPerbelanjaan={totalPerbelanjaan}
          bakiSemasa={bakiSemasa}
          incomeCount={incomeCount}
          expenseCount={expenseCount}
          totalCount={transactions.length}
          isLoading={isLoading}
        />

        {/* Transaction Ledger Table & Filters */}
        <TransaksiLedger
          transactions={transactions}
          filteredTransactions={filteredTransactions}
          isLoading={isLoading}
          loadError={loadError}
          searchQuery={searchQuery}
          selectedJenis={selectedJenis}
          selectedKategori={selectedKategori}
          onSearchChange={setSearchQuery}
          onJenisChange={setSelectedJenis}
          onKategoriChange={setSelectedKategori}
          onResetFilters={handleResetFilters}
          onRetryLoad={fetchTransactions}
          onOpenCreate={handleOpenCreate}
          onOpenEdit={handleOpenEdit}
          onOpenDelete={(record) => setDeletingRecord(record)}
          onExportCsv={handleExportCsv}
        />

        {/* Category Breakdown */}
        <CategoryBreakdown
          transactions={transactions}
          activeCategory={selectedKategori}
          onSelectCategory={(category) => {
            setSelectedKategori(category);
            document
              .getElementById('lejar-transaksi')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        />
      </main>

      <footer className="mx-auto max-w-6xl border-t border-slate-200 px-4 py-6 text-xs text-slate-500 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>Club Expense Tracker · Sistem Bendahari & Jawatankuasa Program</p>
          <p className="font-mono tabular-nums">Mata wang: Ringgit Malaysia (RM)</p>
        </div>
      </footer>

      {/* Modals & Notifications */}
      <TransaksiModal
        isOpen={isFormOpen}
        editingRecord={editingRecord}
        onClose={() => {
          setIsFormOpen(false);
          setEditingRecord(null);
        }}
        onSubmit={handleSaveTransaksi}
      />

      <DeleteConfirmModal
        record={deletingRecord}
        onCancel={() => setDeletingRecord(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
