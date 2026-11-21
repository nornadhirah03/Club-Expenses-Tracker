export const JENIS_TRANSAKSI_OPTIONS = ['Pendapatan', 'Perbelanjaan'] as const;
export type JenisTransaksi = (typeof JENIS_TRANSAKSI_OPTIONS)[number];

export const KATEGORI_OPTIONS = [
  'Tajaan',
  'Yuran',
  'Makanan',
  'Percetakan',
  'Logistik',
  'Cenderamata',
  'Lain-lain',
] as const;
export type KategoriTransaksi = (typeof KATEGORI_OPTIONS)[number];

export interface TransaksiRecord {
  id: number;
  perkara: string;
  jenis_transaksi: JenisTransaksi;
  kategori: KategoriTransaksi;
  jumlah_rm: number;
  tarikh: string;
  createdAt: string;
}

export interface TransaksiPayload {
  perkara: string;
  jenis_transaksi: JenisTransaksi;
  kategori: KategoriTransaksi;
  jumlah_rm: number;
  tarikh: string;
}

export function formatRM(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const absFormatted = Math.abs(safeAmount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return safeAmount < 0 ? `-RM ${absFormatted}` : `RM ${absFormatted}`;
}

export function formatTarikh(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('ms-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function toDateInputValue(isoDate?: string): string {
  const date = isoDate ? new Date(isoDate) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}
