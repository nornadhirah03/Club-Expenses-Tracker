import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { validatePatchTransaksi } from '@/lib/validation';

export const dynamic = 'force-dynamic';

function parseValidId(rawId: string): number | null {
  if (!/^\d+$/.test(rawId)) return null;
  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

function isPrismaNotFoundError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2025'
  );
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const numericId = parseValidId(id);

  if (numericId === null) {
    return NextResponse.json(
      { error: 'ID transaksi tidak sah.' },
      { status: 400 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Format badan permintaan JSON tidak sah.' },
      { status: 400 }
    );
  }

  const validation = validatePatchTransaksi(rawBody);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    const updated = await prisma.transaksi.update({
      where: { id: numericId },
      data: validation.data,
    });

    return NextResponse.json({ data: updated }, { status: 200 });
  } catch (error) {
    if (isPrismaNotFoundError(error)) {
      return NextResponse.json(
        { error: 'Rekod transaksi tidak ditemui.' },
        { status: 404 }
      );
    }
    console.error(`PATCH /api/transaksi/${id} error:`, error);
    return NextResponse.json(
      { error: 'Gagal mengemas kini rekod transaksi.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const numericId = parseValidId(id);

  if (numericId === null) {
    return NextResponse.json(
      { error: 'ID transaksi tidak sah.' },
      { status: 400 }
    );
  }

  try {
    await prisma.transaksi.delete({
      where: { id: numericId },
    });

    return NextResponse.json(
      { message: 'Rekod transaksi berjaya dipadam.' },
      { status: 200 }
    );
  } catch (error) {
    if (isPrismaNotFoundError(error)) {
      return NextResponse.json(
        { error: 'Rekod transaksi tidak ditemui.' },
        { status: 404 }
      );
    }
    console.error(`DELETE /api/transaksi/${id} error:`, error);
    return NextResponse.json(
      { error: 'Gagal memadam rekod transaksi.' },
      { status: 500 }
    );
  }
}
