# Arah Desain Antarmuka: SiPerpus Sekolah Dasar

Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

## Pembacaan Produk (Design Read)
Aplikasi ini digunakan oleh petugas perpustakaan Sekolah Dasar untuk mencatat peminjaman buku bacaan dan buku paket siswa kelas 1 sampai kelas 6, memantau keterlambatan pengembalian, serta mengelola stok eksemplar katalog. Tampilan dirancang menyerupai buku catatan sirkulasi perpustakaan sekolah yang rapi dan tenang agar petugas dapat memindai nama siswa, kelas, kode rak, dan tanggal jatuh tempo dalam satu layar kerja.

## Alasan Keputusan Visual (Satu Baris per Keputusan)
- Latar kertas hangat (`#FAF8F3`) dan permukaan kartu putih (`#FFFFFF`) mengurangi silau saat petugas mencatat peminjaman sepanjang jam sekolah.
- Warna inti biru dongker seragam sekolah (`#1B365D`) dipakai pada kepala halaman, judul bagian, dan tombol simpan buku katalog karena memberi kontras tinggi terhadap teks putih.
- Warna inti tinta gelap (`#1C2430`) dan teks sekunder abu-abu gelap (`#4A5568`) menjaga keterbacaan daftar pinjaman tanpa kesan pudar.
- Warna aksen terakota rak kayu (`#9A3B14`) dibatasi pada garis bawah kepala halaman, panel pratinjau terjemahan kode rak, tombol simpan peminjaman utama, dan cincin fokus papan ketik.
- Lencana status peminjaman (`Dipinjam`, `Terlambat`, `Dikembalikan`) selalu menggabungkan label teks eksplisit, penanda kurung siku (`[Aktif]`, `[Lewat Batas]`, `[Selesai]`), dan garis tepi tebal agar tidak bergantung pada warna saja.
- Tipografi sans-serif bawaan sistem dipadukan dengan font monospace hanya untuk kode rak (`FKS-01`, `PKT-04`) dan tanggal ISO supaya urutan digit mudah dibaca.
- Komposisi `RHYTHM 2` memakai tata letak asimetris 5:7 pada layar desktop antara meja formulir di kiri dan daftar pinjaman beserta tabel katalog di kanan, lalu menumpuk vertikal pada layar ponsel.
- Radius sudut `6px` sampai `8px` dan garis tepi `2px` (`#5B6472`) dipilih untuk membedakan kotak input, kartu catatan, dan tombol tanpa memakai bentuk kapsul di semua elemen.
- Gerak `MOTION 1` dibatasi pada perubahan warna sorot tombol dan tautan yang dinonaktifkan otomatis di bawah aturan `prefers-reduced-motion: reduce`.

## Pemeriksaan Kontras WCAG AA
Seluruh pasangan warna utama diuji dengan `contrast-check.py`:
- `#FAF8F3` vs `#1C2430` (teks utama di atas latar kertas): `14.72:1` (PASS normal & besar)
- `#FFFFFF` vs `#1C2430` (teks utama di atas kartu): `15.62:1` (PASS normal & besar)
- `#FAF8F3` vs `#4A5568` (teks sekunder di atas latar kertas): `7.09:1` (PASS normal & besar)
- `#FFFFFF` vs `#4A5568` (teks sekunder di atas kartu): `7.53:1` (PASS normal & besar)
- `#1B365D` vs `#FFFFFF` (teks putih di atas bilah kepala & tombol navy): `12.12:1` (PASS normal & besar)
- `#9A3B14` vs `#FFFFFF` (teks putih di atas tombol aksen rak): `6.98:1` (PASS normal & besar)
- `#FAF8F3` vs `#9A3B14` (teks aksen di atas panel kode rak): `6.57:1` (PASS normal & besar)
- `#EFF6FF` vs `#1E40AF` (lencana status Dipinjam): `8.01:1` (PASS normal & besar)
- `#ECFDF5` vs `#065F46` (lencana status Dikembalikan): `7.29:1` (PASS normal & besar)
- `#FEF2F2` vs `#991B1B` (lencana status Terlambat dan pesan galat): `7.60:1` (PASS normal & besar)
- `#FFFFFF` vs `#5B6472` (garis tepi input dan kartu non-teks): `5.98:1` (PASS di atas ambang 3.0:1)
