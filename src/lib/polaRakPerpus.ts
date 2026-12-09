export type KodeRakPerpus = "FKS-01" | "IPA-02" | "PKT-04" | "AGM-03";

export interface PolaRakPerpusInfo {
  kodeRak: KodeRakPerpus;
  kategoriKoleksi: string;
  jenisKoleksi: "Buku Bacaan" | "Buku Paket";
  batasHariPinjam: number;
  lokasiLemari: string;
  aturanPinjamSiswa: string;
}

const PETA_POLA_RAK: Record<KodeRakPerpus, PolaRakPerpusInfo> = {
  "FKS-01": {
    kodeRak: "FKS-01",
    kategoriKoleksi: "Fiksi dan Cerita Anak",
    jenisKoleksi: "Buku Bacaan",
    batasHariPinjam: 7,
    lokasiLemari: "Lemari A Baris 1 (Sudut Baca Siswa)",
    aturanPinjamSiswa: "Maksimal 2 buku bacaan fiksi per siswa dalam 1 minggu."
  },
  "IPA-02": {
    kodeRak: "IPA-02",
    kategoriKoleksi: "Ilmu Pengetahuan Alam Dasar",
    jenisKoleksi: "Buku Bacaan",
    batasHariPinjam: 7,
    lokasiLemari: "Lemari B Baris 2 (Pojok Sains SD)",
    aturanPinjamSiswa: "Boleh dibawa pulang untuk tugas pengamatan kelas 3 sampai 6."
  },
  "PKT-04": {
    kodeRak: "PKT-04",
    kategoriKoleksi: "Buku Paket Pelajaran Wajib",
    jenisKoleksi: "Buku Paket",
    batasHariPinjam: 150,
    lokasiLemari: "Lemari D Baris 1 sampai 4 (Gudang Paket)",
    aturanPinjamSiswa: "Pinjaman satu semester pelajaran dan wajib disampul plastik bening."
  },
  "AGM-03": {
    kodeRak: "AGM-03",
    kategoriKoleksi: "Pendidikan Agama dan Budi Pekerti",
    jenisKoleksi: "Buku Bacaan",
    batasHariPinjam: 10,
    lokasiLemari: "Lemari C Baris 3 (Pojok Karakter)",
    aturanPinjamSiswa: "Masa pinjam 10 hari kalender dengan persetujuan petugas perpus."
  }
};

export function apakahKodeRakValid(kode: string): kode is KodeRakPerpus {
  const normal = kode.trim().toUpperCase();
  return Object.prototype.hasOwnProperty.call(PETA_POLA_RAK, normal);
}

export function terjemahkanKodeRak(kodeRaw: string): PolaRakPerpusInfo {
  const normal = kodeRaw.trim().toUpperCase();
  if (!apakahKodeRakValid(normal)) {
    throw new Error(
      `Kode rak "${kodeRaw}" tidak terdaftar. Gunakan FKS-01, IPA-02, PKT-04, atau AGM-03.`
    );
  }
  return { ...PETA_POLA_RAK[normal] };
}

export function hitungJatuhTempoRak(tanggalPinjamIso: string, kodeRaw: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggalPinjamIso)) {
    throw new Error("Format tanggal pinjam wajib YYYY-MM-DD.");
  }
  const info = terjemahkanKodeRak(kodeRaw);
  const tanggal = new Date(`${tanggalPinjamIso}T00:00:00Z`);
  if (Number.isNaN(tanggal.getTime())) {
    throw new Error("Tanggal pinjam tidak valid di kalender.");
  }
  tanggal.setUTCDate(tanggal.getUTCDate() + info.batasHariPinjam);
  return tanggal.toISOString().slice(0, 10);
}

export function hitungHariTerlambat(
  tanggalJatuhTempoIso: string,
  tanggalAcuanIso: string
): number {
  const jatuhTempo = new Date(`${tanggalJatuhTempoIso}T00:00:00Z`);
  const acuan = new Date(`${tanggalAcuanIso}T00:00:00Z`);
  if (Number.isNaN(jatuhTempo.getTime()) || Number.isNaN(acuan.getTime())) {
    return 0;
  }
  const selisihMs = acuan.getTime() - jatuhTempo.getTime();
  if (selisihMs <= 0) {
    return 0;
  }
  return Math.floor(selisihMs / 86_400_000);
}

export function daftarSemuaPolaRak(): PolaRakPerpusInfo[] {
  return Object.values(PETA_POLA_RAK).map((item) => ({ ...item }));
}
