import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { validateCreateTransaksi } from '@/lib/validation';
import { JENIS_TRANSAKSI_OPTIONS, KATEGORI_OPTIONS } from '@/lib/transaksi';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const kategori = searchParams.get('kategori');
    const jenis = searchParams.get('jenis_transaksi');

    const where: {
      kategori?: string;
      jenis_transaksi?: string;
    } = {};

    if (kategori && kategori !== 'Semua') {
      if (!(KATEGORI_OPTIONS as readonly string[]).includes(kategori)) {
        return NextResponse.json(
          { error: 'Penapis kategori tidak sah.' },
          { status: 400 }
        );
      }
      where.kategori = kategori;
    }

    if (jenis && jenis !== 'Semua') {
      if (!(JENIS_TRANSAKSI_OPTIONS as readonly string[]).includes(jenis)) {
        return NextResponse.json(
          { error: 'Penapis jenis transaksi tidak sah.' },
          { status: 400 }
        );
      }
      where.jenis_transaksi = jenis;
    }

    const transaksi = await prisma.transaksi.findMany({
      where,
      orderBy: [{ tarikh: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
    });

    return NextResponse.json({ data: transaksi }, { status: 200 });
  } catch (error) {
    console.error('GET /api/transaksi error:', error);
    return NextResponse.json(
      {
        error:
          'Gagal memuatkan rekod transaksi. Pastikan sambungan pangkalan data PostgreSQL telah dikonfigurasi.',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Format badan permintaan JSON tidak sah.' },
      { status: 400 }
    );
  }

  const validation = validateCreateTransaksi(rawBody);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    const created = await prisma.transaksi.create({
      data: validation.data,
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    console.error('POST /api/transaksi error:', error);
    return NextResponse.json(
      { error: 'Gagal menyimpan transaksi ke pangkalan data.' },
      { status: 500 }
    );
  }
}
