'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, X } from 'lucide-react';
import {
  JENIS_TRANSAKSI_OPTIONS,
  KATEGORI_OPTIONS,
  toDateInputValue,
  type JenisTransaksi,
  type KategoriTransaksi,
  type TransaksiPayload,
  type TransaksiRecord,
} from '@/lib/transaksi';

interface TransaksiModalProps {
  isOpen: boolean;
  editingRecord: TransaksiRecord | null;
  onClose: () => void;
  onSubmit: (payload: TransaksiPayload, editingId?: number) => Promise<void>;
}

interface TransaksiFormDialogProps {
  editingRecord: TransaksiRecord | null;
  onClose: () => void;
  onSubmit: (payload: TransaksiPayload, editingId?: number) => Promise<void>;
}

function TransaksiFormDialog({
  editingRecord,
  onClose,
  onSubmit,
}: TransaksiFormDialogProps) {
  const [perkara, setPerkara] = useState(editingRecord?.perkara ?? '');
  const [jenis, setJenis] = useState<JenisTransaksi>(
    editingRecord?.jenis_transaksi ?? 'Perbelanjaan'
  );
  const [kategori, setKategori] = useState<KategoriTransaksi>(
    editingRecord?.kategori ?? 'Makanan'
  );
  const [jumlahRm, setJumlahRm] = useState(
    editingRecord ? editingRecord.jumlah_rm.toFixed(2) : ''
  );
  const [tarikh, setTarikh] = useState(
    editingRecord ? toDateInputValue(editingRecord.tarikh) : toDateInputValue()
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitting, onClose]);

  const handleJenisChange = (nextJenis: JenisTransaksi) => {
    setJenis(nextJenis);
    if (!editingRecord) {
      if (
        nextJenis === 'Pendapatan' &&
        !['Tajaan', 'Yuran', 'Lain-lain'].includes(kategori)
      ) {
        setKategori('Tajaan');
      } else if (
        nextJenis === 'Perbelanjaan' &&
        ['Tajaan', 'Yuran'].includes(kategori)
      ) {
        setKategori('Makanan');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const trimmedPerkara = perkara.trim();
    if (!trimmedPerkara) {
      setFormError('Sila masukkan keterangan perkara.');
      return;
    }

    const parsedAmount = Number(jumlahRm);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('Sila masukkan jumlah RM yang sah (melebihi 0.00).');
      return;
    }

    if (!tarikh) {
      setFormError('Sila pilih tarikh transaksi.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(
        {
          perkara: trimmedPerkara,
          jenis_transaksi: jenis,
          kategori,
          jumlah_rm: Math.round(parsedAmount * 100) / 100,
          tarikh: new Date(`${tarikh}T00:00:00.000Z`).toISOString(),
        },
        editingRecord?.id
      );
      onClose();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal menyimpan rekod transaksi.';
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaksi-modal-title"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        onClick={() => !isSubmitting && onClose()}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-lg"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2
              id="transaksi-modal-title"
              className="font-[family-name:var(--font-display)] text-lg font-semibold text-slate-900"
            >
              {editingRecord ? 'Edit Rekod Transaksi' : 'Tambah Transaksi Baharu'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {editingRecord
                ? 'Kemas kini butiran transaksi kewangan kelab.'
                : 'Rekodkan wang masuk atau perbelanjaan aktiviti kelab.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Tutup borang"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {formError}
            </div>
          )}

          <div>
            <span className="block text-sm font-medium text-slate-700">
              Jenis Transaksi
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
              {JENIS_TRANSAKSI_OPTIONS.map((option) => {
                const active = jenis === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleJenisChange(option)}
                    className={`rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? option === 'Pendapatan'
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'bg-white text-red-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option === 'Pendapatan' ? '+ Pendapatan' : '− Perbelanjaan'}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="input-perkara"
              className="block text-sm font-medium text-slate-700"
            >
              Perkara
            </label>
            <input
              id="input-perkara"
              type="text"
              required
              maxLength={200}
              value={perkara}
              onChange={(e) => setPerkara(e.target.value)}
              placeholder="Contoh: Jamuan Mesyuarat Agung Tahunan"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="input-kategori"
                className="block text-sm font-medium text-slate-700"
              >
                Kategori
              </label>
              <select
                id="input-kategori"
                value={kategori}
                onChange={(e) => setKategori(e.target.value as KategoriTransaksi)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              >
                {KATEGORI_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="input-tarikh"
                className="block text-sm font-medium text-slate-700"
              >
                Tarikh
              </label>
              <input
                id="input-tarikh"
                type="date"
                required
                value={tarikh}
                onChange={(e) => setTarikh(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="input-jumlah"
              className="block text-sm font-medium text-slate-700"
            >
              Jumlah (RM)
            </label>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-mono text-sm font-medium text-slate-500">
                RM
              </span>
              <input
                id="input-jumlah"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={jumlahRm}
                onChange={(e) => setJumlahRm(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-12 pr-3.5 font-mono text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting
                ? 'Menyimpan...'
                : editingRecord
                  ? 'Simpan Perubahan'
                  : 'Simpan Transaksi'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export function TransaksiModal({
  isOpen,
  editingRecord,
  onClose,
  onSubmit,
}: TransaksiModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <TransaksiFormDialog
          key={editingRecord ? `edit-${editingRecord.id}` : 'create'}
          editingRecord={editingRecord}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </AnimatePresence>
  );
}
