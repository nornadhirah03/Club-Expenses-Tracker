import {
  JENIS_TRANSAKSI_OPTIONS,
  KATEGORI_OPTIONS,
  type JenisTransaksi,
  type KategoriTransaksi,
} from '@/lib/transaksi';

export interface ValidatedTransaksiInput {
  perkara: string;
  jenis_transaksi: JenisTransaksi;
  kategori: KategoriTransaksi;
  jumlah_rm: number;
  tarikh: Date;
}

type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export function validateCreateTransaksi(
  raw: unknown
): ValidationResult<ValidatedTransaksiInput> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Payload JSON tidak sah.' };
  }

  const body = raw as Record<string, unknown>;

  if (typeof body.perkara !== 'string' || body.perkara.trim().length === 0) {
    return { ok: false, error: 'Perkara wajib diisi.' };
  }
  const perkara = body.perkara.trim();
  if (perkara.length > 200) {
    return { ok: false, error: 'Perkara tidak boleh melebihi 200 aksara.' };
  }

  if (
    typeof body.jenis_transaksi !== 'string' ||
    !(JENIS_TRANSAKSI_OPTIONS as readonly string[]).includes(body.jenis_transaksi)
  ) {
    return {
      ok: false,
      error: 'Jenis transaksi mestilah Pendapatan atau Perbelanjaan.',
    };
  }
  const jenis_transaksi = body.jenis_transaksi as JenisTransaksi;

  if (
    typeof body.kategori !== 'string' ||
    !(KATEGORI_OPTIONS as readonly string[]).includes(body.kategori)
  ) {
    return { ok: false, error: 'Kategori yang dipilih tidak sah.' };
  }
  const kategori = body.kategori as KategoriTransaksi;

  const parsedAmount =
    typeof body.jumlah_rm === 'number'
      ? body.jumlah_rm
      : typeof body.jumlah_rm === 'string' && body.jumlah_rm.trim() !== ''
        ? Number(body.jumlah_rm)
        : Number.NaN;

  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    return {
      ok: false,
      error: 'Jumlah (RM) mestilah nombor positif melebihi 0.',
    };
  }
  if (parsedAmount > 100_000_000) {
    return {
      ok: false,
      error: 'Jumlah (RM) melebihi had maksimum yang dibenarkan.',
    };
  }
  const jumlah_rm = Math.round(parsedAmount * 100) / 100;

  if (typeof body.tarikh !== 'string' || body.tarikh.trim().length === 0) {
    return { ok: false, error: 'Tarikh transaksi wajib diisi.' };
  }
  const tarikh = new Date(body.tarikh);
  if (Number.isNaN(tarikh.getTime())) {
    return { ok: false, error: 'Format tarikh tidak sah.' };
  }

  return {
    ok: true,
    data: {
      perkara,
      jenis_transaksi,
      kategori,
      jumlah_rm,
      tarikh,
    },
  };
}

export function validatePatchTransaksi(
  raw: unknown
): ValidationResult<Partial<ValidatedTransaksiInput>> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Payload JSON tidak sah.' };
  }

  const body = raw as Record<string, unknown>;
  const updateData: Partial<ValidatedTransaksiInput> = {};

  if (body.perkara !== undefined) {
    if (typeof body.perkara !== 'string' || body.perkara.trim().length === 0) {
      return { ok: false, error: 'Perkara wajib diisi.' };
    }
    const perkara = body.perkara.trim();
    if (perkara.length > 200) {
      return { ok: false, error: 'Perkara tidak boleh melebihi 200 aksara.' };
    }
    updateData.perkara = perkara;
  }

  if (body.jenis_transaksi !== undefined) {
    if (
      typeof body.jenis_transaksi !== 'string' ||
      !(JENIS_TRANSAKSI_OPTIONS as readonly string[]).includes(body.jenis_transaksi)
    ) {
      return {
        ok: false,
        error: 'Jenis transaksi mestilah Pendapatan atau Perbelanjaan.',
      };
    }
    updateData.jenis_transaksi = body.jenis_transaksi as JenisTransaksi;
  }

  if (body.kategori !== undefined) {
    if (
      typeof body.kategori !== 'string' ||
      !(KATEGORI_OPTIONS as readonly string[]).includes(body.kategori)
    ) {
      return { ok: false, error: 'Kategori yang dipilih tidak sah.' };
    }
    updateData.kategori = body.kategori as KategoriTransaksi;
  }

  if (body.jumlah_rm !== undefined) {
    const parsedAmount =
      typeof body.jumlah_rm === 'number'
        ? body.jumlah_rm
        : typeof body.jumlah_rm === 'string' && body.jumlah_rm.trim() !== ''
          ? Number(body.jumlah_rm)
          : Number.NaN;

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return {
        ok: false,
        error: 'Jumlah (RM) mestilah nombor positif melebihi 0.',
      };
    }
    if (parsedAmount > 100_000_000) {
      return {
        ok: false,
        error: 'Jumlah (RM) melebihi had maksimum yang dibenarkan.',
      };
    }
    updateData.jumlah_rm = Math.round(parsedAmount * 100) / 100;
  }

  if (body.tarikh !== undefined) {
    if (typeof body.tarikh !== 'string' || body.tarikh.trim().length === 0) {
      return { ok: false, error: 'Tarikh transaksi wajib diisi.' };
    }
    const tarikh = new Date(body.tarikh);
    if (Number.isNaN(tarikh.getTime())) {
      return { ok: false, error: 'Format tarikh tidak sah.' };
    }
    updateData.tarikh = tarikh;
  }

  if (Object.keys(updateData).length === 0) {
    return { ok: false, error: 'Tiada medan untuk dikemas kini.' };
  }

  return { ok: true, data: updateData };
}
