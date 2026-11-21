import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.transaksi.deleteMany();

  await prisma.transaksi.createMany({
    data: [
      {
        perkara: 'Tajaan Korporat CelcomDigi — Hari Inovasi Siswa',
        jenis_transaksi: 'Pendapatan',
        kategori: 'Tajaan',
        jumlah_rm: 2500.0,
        tarikh: new Date('2026-10-02T09:00:00.000Z'),
      },
      {
        perkara: 'Kutipan Yuran Keahlian Baharu Semester 1',
        jenis_transaksi: 'Pendapatan',
        kategori: 'Yuran',
        jumlah_rm: 1450.0,
        tarikh: new Date('2026-10-05T10:30:00.000Z'),
      },
      {
        perkara: 'Sumbangan Dana Alumni Fakulti Kejuruteraan',
        jenis_transaksi: 'Pendapatan',
        kategori: 'Tajaan',
        jumlah_rm: 800.0,
        tarikh: new Date('2026-10-11T14:00:00.000Z'),
      },
      {
        perkara: 'Yuran Penyertaan Bengkel Kepimpinan Mahasiswa',
        jenis_transaksi: 'Pendapatan',
        kategori: 'Yuran',
        jumlah_rm: 620.0,
        tarikh: new Date('2026-10-18T08:45:00.000Z'),
      },
      {
        perkara: 'Jamuan Tengah Hari & Minum Petang AJK Program',
        jenis_transaksi: 'Perbelanjaan',
        kategori: 'Makanan',
        jumlah_rm: 485.5,
        tarikh: new Date('2026-10-20T12:15:00.000Z'),
      },
      {
        perkara: 'Cetakan Banner, Bunting & Buku Program',
        jenis_transaksi: 'Perbelanjaan',
        kategori: 'Percetakan',
        jumlah_rm: 340.0,
        tarikh: new Date('2026-10-23T15:20:00.000Z'),
      },
      {
        perkara: 'Sewaan Sistem PA & Khemah Dewan Terbuka',
        jenis_transaksi: 'Perbelanjaan',
        kategori: 'Logistik',
        jumlah_rm: 650.0,
        tarikh: new Date('2026-10-27T11:00:00.000Z'),
      },
      {
        perkara: 'Plak Penghargaan & Beg Goodies Penceramah Jemputan',
        jenis_transaksi: 'Perbelanjaan',
        kategori: 'Cenderamata',
        jumlah_rm: 295.0,
        tarikh: new Date('2026-11-03T16:10:00.000Z'),
      },
      {
        perkara: 'Pembelian Kertas A4, Fail & Alat Tulis Sekretariat',
        jenis_transaksi: 'Perbelanjaan',
        kategori: 'Lain-lain',
        jumlah_rm: 128.4,
        tarikh: new Date('2026-11-08T09:30:00.000Z'),
      },
      {
        perkara: 'Jamuan Ringan Mesyuarat Agung Tahunan Kelab',
        jenis_transaksi: 'Perbelanjaan',
        kategori: 'Makanan',
        jumlah_rm: 210.0,
        tarikh: new Date('2026-11-15T17:00:00.000Z'),
      },
    ],
  });

  console.log('Seed completed: 10 Malaysian student club transactions inserted.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
