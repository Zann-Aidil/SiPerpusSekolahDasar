# SiPerpus Sekolah Dasar

Aplikasi web berbasis Next.js 14 (App Router), TypeScript, dan Tailwind CSS untuk pencatatan sirkulasi buku bacaan dan buku paket siswa Sekolah Dasar (Kelas 1 sampai Kelas 6). Kode rak pada katalog (`FKS-01`, `IPA-02`, `PKT-04`, `AGM-03`) diterjemahkan secara otomatis menjadi kategori koleksi, batas hari peminjaman siswa SD, serta lokasi lemari penyimpanannya.

## Tumpukan Teknologi

- Next.js 14 (App Router) dengan TypeScript mode ketat
- Tailwind CSS dengan aturan aksesibilitas antarmuka pada `src/app/globals.css`
- Rute API `/api/peminjaman` untuk pengelolaan katalog buku dan catatan pinjaman di memori server
- Pengujian unit bawaan Node.js (`node --test`) tanpa dependensi eksternal tambahan

## Struktur Berkas Utama

| Berkas | Kegunaan |
| --- | --- |
| `src/types/perpus.ts` | Definisi tipe kelas SD (1 sampai 6), kode rak, buku katalog, dan peminjaman siswa |
| `src/lib/polaRakPerpus.ts` | Penerjemah kode rak `FKS-01`, `IPA-02`, `PKT-04`, `AGM-03` menjadi kategori, batas hari pinjam, dan lokasi lemari |
| `src/data/katalogAwal.ts` | Data awal contoh katalog buku SD dan beberapa baris simulasi peminjaman siswa |
| `src/app/api/peminjaman/route.ts` | Penanganan GET, POST, PATCH, dan DELETE untuk transaksi peminjaman dan stok katalog |
| `src/components/FormPinjamBuku.tsx` | Formulir pencatatan peminjaman siswa dan penambahan buku katalog dengan pratinjau aturan rak |
| `src/components/DaftarPeminjaman.tsx` | Daftar pinjaman dengan filter status, filter kelas, pencarian, serta tabel katalog buku |
| `tests/polaRakPerpus.test.mjs` | Skenario uji penerjemahan kode rak, jatuh tempo, dan validasi kode tidak dikenal |

## Cara Menjalankan Lokal

1. Pasang dependensi proyek:

```bash
npm install
```

2. Jalankan server pengembangan Next.js:

```bash
npm run dev
```

3. Buka `http://localhost:3000` di peramban.

4. Jalankan pengujian unit modul penerjemah kode rak:

```bash
npm test
```

Catatan arah antarmuka dan verifikasi kontras warna tersedia pada [DESIGN.md](DESIGN.md).

## Lisensi

Proyek ini menggunakan [MIT License](LICENSE).
