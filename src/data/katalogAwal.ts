import type { BukuPerpus, PeminjamanSiswa } from "@/types/perpus";

export const KATALOG_BUKU_AWAL: BukuPerpus[] = [
  {
    id: "BK-001",
    kodeRak: "FKS-01",
    judul: "Cerita Rakyat Nusantara Pilihan",
    penulis: "Dewi Anggraini",
    jenisKoleksi: "Buku Bacaan",
    stokTotal: 8,
    stokTersedia: 7
  },
  {
    id: "BK-002",
    kodeRak: "IPA-02",
    judul: "Mengenal Ekosistem Sawah dan Hutan",
    penulis: "Hendra Wijaya",
    jenisKoleksi: "Buku Bacaan",
    stokTotal: 6,
    stokTersedia: 5
  },
  {
    id: "BK-003",
    kodeRak: "PKT-04",
    judul: "Matematika Kelas 4 SD",
    penulis: "Tim Penyusun Kemdikbud",
    jenisKoleksi: "Buku Paket",
    stokTotal: 32,
    stokTersedia: 31
  },
  {
    id: "BK-004",
    kodeRak: "PKT-04",
    judul: "Bahasa Indonesia Kelas 6 SD",
    penulis: "Tim Penyusun Kemdikbud",
    jenisKoleksi: "Buku Paket",
    stokTotal: 30,
    stokTersedia: 30
  },
  {
    id: "BK-005",
    kodeRak: "AGM-03",
    judul: "Akhlak Mulia untuk Siswa Sekolah Dasar",
    penulis: "Ahmad Fauzi",
    jenisKoleksi: "Buku Bacaan",
    stokTotal: 10,
    stokTersedia: 9
  }
];

export const PEMINJAMAN_AWAL: PeminjamanSiswa[] = [
  {
    id: "PJM-2026-001",
    namaSiswa: "Nadia Putri",
    kelas: 4,
    bukuId: "BK-001",
    judulBuku: "Cerita Rakyat Nusantara Pilihan",
    kodeRak: "FKS-01",
    tanggalPinjam: "2026-12-05",
    tanggalJatuhTempo: "2026-12-12",
    tanggalKembali: null,
    status: "Dipinjam",
    catatanPetugas: "Dipinjam saat jam istirahat pertama"
  },
  {
    id: "PJM-2026-002",
    namaSiswa: "Bagas Pratama",
    kelas: 5,
    bukuId: "BK-002",
    judulBuku: "Mengenal Ekosistem Sawah dan Hutan",
    kodeRak: "IPA-02",
    tanggalPinjam: "2026-11-28",
    tanggalJatuhTempo: "2026-12-05",
    tanggalKembali: null,
    status: "Terlambat",
    catatanPetugas: "Perlu diingatkan lewat wali kelas 5"
  },
  {
    id: "PJM-2026-003",
    namaSiswa: "Aulia Zahra",
    kelas: 4,
    bukuId: "BK-003",
    judulBuku: "Matematika Kelas 4 SD",
    kodeRak: "PKT-04",
    tanggalPinjam: "2026-07-15",
    tanggalJatuhTempo: "2026-12-15",
    tanggalKembali: null,
    status: "Dipinjam",
    catatanPetugas: "Pinjaman buku paket semester ganjil"
  },
  {
    id: "PJM-2026-004",
    namaSiswa: "Rizky Ramadhan",
    kelas: 2,
    bukuId: "BK-005",
    judulBuku: "Akhlak Mulia untuk Siswa Sekolah Dasar",
    kodeRak: "AGM-03",
    tanggalPinjam: "2026-12-01",
    tanggalJatuhTempo: "2026-12-08",
    tanggalKembali: "2026-12-07",
    status: "Dikembalikan",
    catatanPetugas: "Kondisi sampul buku tetap rapi"
  }
];
