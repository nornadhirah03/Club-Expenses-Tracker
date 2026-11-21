'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { formatRM, formatTarikh, type TransaksiRecord } from '@/lib/transaksi';

interface DeleteConfirmModalProps {
  record: TransaksiRecord | null;
  onCancel: () => void;
  onConfirm: (id: number) => Promise<void>;
}

export function DeleteConfirmModal({
  record,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!record) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [record, isDeleting, onCancel]);

  const handleConfirm = async () => {
    if (!record) return;
    setIsDeleting(true);
    try {
      await onConfirm(record.id);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AnimatePresence>
      {record && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => !isDeleting && onCancel()}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="delete-modal-title"
                  className="font-[family-name:var(--font-display)] text-base font-semibold text-slate-900"
                >
                  Padam Rekod Transaksi?
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Tindakan ini tidak boleh dipulihkan selepas rekod dipadam daripada pangkalan data.
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
              <p className="font-medium text-slate-900">{record.perkara}</p>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                <span>{record.kategori}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{formatTarikh(record.tarikh)}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={`font-mono font-medium tabular-nums ${
                    record.jenis_transaksi === 'Pendapatan'
                      ? 'text-emerald-700'
                      : 'text-red-700'
                  }`}
                >
                  {record.jenis_transaksi === 'Pendapatan' ? '+' : '−'}{' '}
                  {formatRM(record.jumlah_rm)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                disabled={isDeleting}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-60 whitespace-nowrap"
              >
                {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isDeleting ? 'Memadam...' : 'Ya, Padam Rekod'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
