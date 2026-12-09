export type KelasSD = 1 | 2 | 3 | 4 | 5 | 6;

export type KodeRakPerpus = "FKS-01" | "IPA-02" | "PKT-04" | "AGM-03";

export type JenisKoleksi = "Buku Bacaan" | "Buku Paket";

export type StatusPeminjaman = "Dipinjam" | "Terlambat" | "Dikembalikan";

export interface PolaRakPerpusInfo {
  kodeRak: KodeRakPerpus;
  kategoriKoleksi: string;
  jenisKoleksi: JenisKoleksi;
  batasHariPinjam: number;
  lokasiLemari: string;
  aturanPinjamSiswa: string;
}

export interface BukuPerpus {
  id: string;
  kodeRak: KodeRakPerpus;
  judul: string;
  penulis: string;
  jenisKoleksi: JenisKoleksi;
  stokTotal: number;
  stokTersedia: number;
  infoRak?: PolaRakPerpusInfo;
}

export interface PeminjamanSiswa {
  id: string;
  namaSiswa: string;
  kelas: KelasSD;
  bukuId: string;
  judulBuku: string;
  kodeRak: KodeRakPerpus;
  tanggalPinjam: string;
  tanggalJatuhTempo: string;
  tanggalKembali: string | null;
  status: StatusPeminjaman;
  catatanPetugas: string;
  infoRak?: PolaRakPerpusInfo;
}
