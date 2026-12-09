"use client";

import { useState, type FormEvent } from "react";
import { hitungJatuhTempoRak, terjemahkanKodeRak } from "@/lib/polaRakPerpus";
import type { BukuPerpus, KelasSD, KodeRakPerpus } from "@/types/perpus";

interface FormPinjamBukuProps {
  katalog: BukuPerpus[];
  onBerhasil: (pesan: string) => Promise<void> | void;
}

const PILIHAN_KELAS: KelasSD[] = [1, 2, 3, 4, 5, 6];
const PILIHAN_RAK: KodeRakPerpus[] = ["FKS-01", "IPA-02", "PKT-04", "AGM-03"];

export default function FormPinjamBuku({ katalog, onBerhasil }: FormPinjamBukuProps) {
  const [modeForm, setModeForm] = useState<"pinjam" | "buku">("pinjam");

  const [namaSiswa, setNamaSiswa] = useState("");
  const [kelas, setKelas] = useState<KelasSD>(4);
  const [bukuId, setBukuId] = useState(katalog[0]?.id ?? "");
  const [tanggalPinjam, setTanggalPinjam] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [catatanPetugas, setCatatanPetugas] = useState("");

  const [judulBaru, setJudulBaru] = useState("");
  const [penulisBaru, setPenulisBaru] = useState("");
  const [kodeRakBaru, setKodeRakBaru] = useState<KodeRakPerpus>("FKS-01");
  const [stokBaru, setStokBaru] = useState("5");

  const [sedangKirim, setSedangKirim] = useState(false);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [pesanSukses, setPesanSukses] = useState<string | null>(null);

  const bukuAktif = katalog.find((item) => item.id === bukuId) ?? katalog[0];
  const infoRakTerpilih = bukuAktif ? terjemahkanKodeRak(bukuAktif.kodeRak) : null;
  const infoRakFormBuku = terjemahkanKodeRak(kodeRakBaru);

  let estimasiKembali = "";
  if (bukuAktif && /^\d{4}-\d{2}-\d{2}$/.test(tanggalPinjam)) {
    try {
      estimasiKembali = hitungJatuhTempoRak(tanggalPinjam, bukuAktif.kodeRak);
    } catch {
      estimasiKembali = "";
    }
  }

  async function handleSubmitPinjam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPesanError(null);
    setPesanSukses(null);

    if (namaSiswa.trim().length < 2) {
      setPesanError("Nama siswa peminjam wajib diisi minimal 2 huruf.");
      return;
    }
    if (!bukuAktif) {
      setPesanError("Pilih buku dari katalog sebelum menyimpan peminjaman.");
      return;
    }

    setSedangKirim(true);
    try {
      const respons = await fetch("/api/peminjaman", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaSiswa: namaSiswa.trim(),
          kelas,
          bukuId: bukuAktif.id,
          tanggalPinjam,
          catatanPetugas: catatanPetugas.trim()
        })
      });
      const data = (await respons.json()) as { error?: string };
      if (!respons.ok) {
        setPesanError(data.error ?? "Gagal mencatat peminjaman buku.");
        return;
      }

      const pesan = `Peminjaman atas nama ${namaSiswa.trim()} (Kelas ${kelas}) berhasil dicatat.`;
      setNamaSiswa("");
      setCatatanPetugas("");
      setPesanSukses(pesan);
      await onBerhasil(pesan);
    } catch {
      setPesanError("Koneksi ke server terputus. Periksa jaringan lokal lalu coba ulang.");
    } finally {
      setSedangKirim(false);
    }
  }

  async function handleSubmitBuku(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPesanError(null);
    setPesanSukses(null);

    const stokAngka = Number(stokBaru);
    if (judulBaru.trim().length < 3) {
      setPesanError("Judul buku minimal terdiri dari 3 karakter.");
      return;
    }
    if (penulisBaru.trim().length < 2) {
      setPesanError("Nama penulis atau penyusun buku wajib diisi.");
      return;
    }
    if (!Number.isInteger(stokAngka) || stokAngka < 1) {
      setPesanError("Stok buku harus berupa bilangan bulat minimal 1 eksemplar.");
      return;
    }

    setSedangKirim(true);
    try {
      const respons = await fetch("/api/peminjaman", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aksi: "tambah_buku",
          judul: judulBaru.trim(),
          penulis: penulisBaru.trim(),
          kodeRak: kodeRakBaru,
          stokTotal: stokAngka
        })
      });
      const data = (await respons.json()) as {
        error?: string;
        buku?: BukuPerpus;
      };
      if (!respons.ok) {
        setPesanError(data.error ?? "Gagal menambahkan buku baru ke katalog.");
        return;
      }

      const pesan = `Buku "${judulBaru.trim()}" ditambahkan ke rak ${kodeRakBaru}.`;
      setJudulBaru("");
      setPenulisBaru("");
      setStokBaru("5");
      if (data.buku) {
        setBukuId(data.buku.id);
      }
      setPesanSukses(pesan);
      await onBerhasil(pesan);
    } catch {
      setPesanError("Gagal menghubungi server katalog. Silakan muat ulang dan coba lagi.");
    } finally {
      setSedangKirim(false);
    }
  }

  return (
    <section
      id="form-pinjam"
      aria-labelledby="judul-form-meja"
      className="rounded-lg border-2 border-[#5B6472] bg-white p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#D5D9E0] pb-3">
        <div>
          <h2 id="judul-form-meja" className="text-xl font-bold text-[#1B365D]">
            Meja Layanan Petugas
          </h2>
          <p className="mt-1 text-sm text-[#4A5568]">
            Catat peminjaman siswa per kelas atau tambahkan koleksi baru ke rak.
          </p>
        </div>

        <div role="tablist" aria-label="Mode formulir perpustakaan" className="flex flex-wrap gap-2">
          <button
            type="button"
            role="tab"
            id="tab-pinjam"
            aria-selected={modeForm === "pinjam"}
            onClick={() => {
              setModeForm("pinjam");
              setPesanError(null);
            }}
            className={`min-h-[44px] rounded-md border-2 px-4 py-2 text-sm font-semibold transition-colors ${
              modeForm === "pinjam"
                ? "border-[#1B365D] bg-[#1B365D] text-white"
                : "border-[#5B6472] bg-[#FAF8F3] text-[#1C2430] hover:bg-[#EDE9DF]"
            }`}
          >
            Catat Peminjaman
          </button>
          <button
            type="button"
            role="tab"
            id="tab-buku"
            aria-selected={modeForm === "buku"}
            onClick={() => {
              setModeForm("buku");
              setPesanError(null);
            }}
            className={`min-h-[44px] rounded-md border-2 px-4 py-2 text-sm font-semibold transition-colors ${
              modeForm === "buku"
                ? "border-[#1B365D] bg-[#1B365D] text-white"
                : "border-[#5B6472] bg-[#FAF8F3] text-[#1C2430] hover:bg-[#EDE9DF]"
            }`}
          >
            Tambah Buku Katalog
          </button>
        </div>
      </div>

      {pesanError && (
        <div
          role="alert"
          className="mb-4 rounded-md border-2 border-[#991B1B] bg-[#FEF2F2] p-3 text-sm font-medium text-[#991B1B]"
        >
          {pesanError}
        </div>
      )}

      {pesanSukses && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 rounded-md border-2 border-[#065F46] bg-[#ECFDF5] p-3 text-sm font-medium text-[#065F46]"
        >
          {pesanSukses}
        </div>
      )}

      {modeForm === "pinjam" ? (
        <form onSubmit={handleSubmitPinjam} className="space-y-4" noValidate>
          <div>
            <label htmlFor="nama-siswa" className="mb-1 block text-sm font-semibold text-[#1C2430]">
              Nama Lengkap Siswa
            </label>
            <input
              id="nama-siswa"
              name="namaSiswa"
              type="text"
              value={namaSiswa}
              onChange={(e) => setNamaSiswa(e.target.value)}
              placeholder="Contoh: Siti Aminah"
              required
              className="min-h-[44px] w-full rounded-md border-2 border-[#5B6472] bg-white px-3 py-2 text-base text-[#1C2430]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="kelas-siswa" className="mb-1 block text-sm font-semibold text-[#1C2430]">
                Kelas Siswa (SD)
              </label>
              <select
                id="kelas-siswa"
                name="kelas"
                value={kelas}
                onChange={(e) => setKelas(Number(e.target.value) as KelasSD)}
                className="min-h-[44px] w-full rounded-md border-2 border-[#5B6472] bg-white px-3 py-2 text-base text-[#1C2430]"
              >
                {PILIHAN_KELAS.map((k) => (
                  <option key={k} value={k}>
                    Kelas {k}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tanggal-pinjam" className="mb-1 block text-sm font-semibold text-[#1C2430]">
                Tanggal Pinjam
              </label>
              <input
                id="tanggal-pinjam"
                name="tanggalPinjam"
                type="date"
                value={tanggalPinjam}
                onChange={(e) => setTanggalPinjam(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-md border-2 border-[#5B6472] bg-white px-3 py-2 text-base text-[#1C2430]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pilih-buku" className="mb-1 block text-sm font-semibold text-[#1C2430]">
              Judul Buku yang Dipinjam
            </label>
            <select
              id="pilih-buku"
              name="bukuId"
              value={bukuAktif?.id ?? ""}
              onChange={(e) => setBukuId(e.target.value)}
              disabled={katalog.length === 0}
              className="min-h-[44px] w-full rounded-md border-2 border-[#5B6472] bg-white px-3 py-2 text-base text-[#1C2430]"
            >
              {katalog.length === 0 ? (
                <option value="">Katalog buku masih kosong</option>
              ) : (
                katalog.map((item) => (
                  <option key={item.id} value={item.id} disabled={item.stokTersedia <= 0}>
                    [{item.kodeRak}] {item.judul} (Sisa {item.stokTersedia}/{item.stokTotal})
                  </option>
                ))
              )}
            </select>
          </div>

          {infoRakTerpilih && (
            <div className="rounded-md border-2 border-[#9A3B14] bg-[#FAF8F3] p-3 text-sm text-[#1C2430]">
              <p className="font-bold text-[#9A3B14]">
                Terjemahan Kode Rak {infoRakTerpilih.kodeRak}: {infoRakTerpilih.kategoriKoleksi}
              </p>
              <ul className="mt-1 space-y-1 text-[#1C2430]">
                <li>Lokasi: {infoRakTerpilih.lokasiLemari}</li>
                <li>
                  Batas pinjam siswa SD: {infoRakTerpilih.batasHariPinjam} hari
                  {estimasiKembali ? ` (Jatuh tempo: ${estimasiKembali})` : ""}
                </li>
                <li>Aturan: {infoRakTerpilih.aturanPinjamSiswa}</li>
              </ul>
            </div>
          )}

          <div>
            <label htmlFor="catatan-petugas" className="mb-1 block text-sm font-semibold text-[#1C2430]">
              Catatan Kondisi Buku (Opsional)
            </label>
            <input
              id="catatan-petugas"
              name="catatanPetugas"
              type="text"
              value={catatanPetugas}
              onChange={(e) => setCatatanPetugas(e.target.value)}
              placeholder="Contoh: Sampul plastik utuh, dipinjam sebelum pelajaran IPA"
              className="min-h-[44px] w-full rounded-md border-2 border-[#5B6472] bg-white px-3 py-2 text-base text-[#1C2430]"
            />
          </div>

          <button
            type="submit"
            disabled={sedangKirim || katalog.length === 0}
            className="min-h-[44px] w-full rounded-md bg-[#9A3B14] px-5 py-2.5 text-base font-bold text-white transition-colors hover:bg-[#7C2D12] disabled:opacity-50"
          >
            {sedangKirim ? "Menyimpan Catatan..." : "Simpan Peminjaman Siswa"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleSubmitBuku} className="space-y-4" noValidate>
          <div>
            <label htmlFor="judul-buku-baru" className="mb-1 block text-sm font-semibold text-[#1C2430]">
              Judul Buku Bacaan atau Paket
            </label>
            <input
              id="judul-buku-baru"
              name="judul"
              type="text"
              value={judulBaru}
              onChange={(e) => setJudulBaru(e.target.value)}
              placeholder="Contoh: Atlas Indonesia untuk Sekolah Dasar"
              required
              className="min-h-[44px] w-full rounded-md border-2 border-[#5B6472] bg-white px-3 py-2 text-base text-[#1C2430]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="penulis-baru" className="mb-1 block text-sm font-semibold text-[#1C2430]">
                Penulis atau Penyusun
              </label>
              <input
                id="penulis-baru"
                name="penulis"
                type="text"
                value={penulisBaru}
                onChange={(e) => setPenulisBaru(e.target.value)}
                placeholder="Nama penulis atau tim penyusun"
                required
                className="min-h-[44px] w-full rounded-md border-2 border-[#5B6472] bg-white px-3 py-2 text-base text-[#1C2430]"
              />
            </div>

            <div>
              <label htmlFor="stok-baru" className="mb-1 block text-sm font-semibold text-[#1C2430]">
                Jumlah Eksemplar
              </label>
              <input
                id="stok-baru"
                name="stokTotal"
                type="number"
                min={1}
                max={200}
                value={stokBaru}
                onChange={(e) => setStokBaru(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-md border-2 border-[#5B6472] bg-white px-3 py-2 text-base text-[#1C2430]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="kode-rak-baru" className="mb-1 block text-sm font-semibold text-[#1C2430]">
              Kode Rak Penempatan
            </label>
            <select
              id="kode-rak-baru"
              name="kodeRak"
              value={kodeRakBaru}
              onChange={(e) => setKodeRakBaru(e.target.value as KodeRakPerpus)}
              className="min-h-[44px] w-full rounded-md border-2 border-[#5B6472] bg-white px-3 py-2 text-base text-[#1C2430]"
            >
              {PILIHAN_RAK.map((kode) => (
                <option key={kode} value={kode}>
                  {kode} ({terjemahkanKodeRak(kode).kategoriKoleksi})
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-md border border-[#5B6472] bg-[#FAF8F3] p-3 text-sm text-[#1C2430]">
            <p className="font-semibold text-[#1B365D]">
              Jenis otomatis: {infoRakFormBuku.jenisKoleksi} | {infoRakFormBuku.lokasiLemari}
            </p>
            <p className="mt-1 text-[#4A5568]">
              Batas waktu pinjam standar rak ini adalah {infoRakFormBuku.batasHariPinjam} hari.
            </p>
          </div>

          <button
            type="submit"
            disabled={sedangKirim}
            className="min-h-[44px] w-full rounded-md bg-[#1B365D] px-5 py-2.5 text-base font-bold text-white transition-colors hover:bg-[#142947] disabled:opacity-50"
          >
            {sedangKirim ? "Menambahkan Buku..." : "Simpan Buku ke Katalog"}
          </button>
        </form>
      )}
    </section>
  );
}
