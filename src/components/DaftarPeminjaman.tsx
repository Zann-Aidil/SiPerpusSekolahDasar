"use client";

import { useState } from "react";
import type { BukuPerpus, PeminjamanSiswa, StatusPeminjaman } from "@/types/perpus";

interface PeminjamanDenganInfo extends PeminjamanSiswa {
  hariTerlambat?: number;
}

interface DaftarPeminjamanProps {
  peminjaman: PeminjamanDenganInfo[];
  totalSemuaPeminjaman: number;
  katalog: BukuPerpus[];
  sedangMemuat: boolean;
  errorMemuat: string | null;
  filterStatus: string;
  filterKelas: string;
  kataKunci: string;
  onUbahFilterStatus: (status: string) => void;
  onUbahFilterKelas: (kelas: string) => void;
  onUbahKataKunci: (q: string) => void;
  onResetFilter: () => void;
  onMuatUlang: () => Promise<void>;
  onUbahStatusPinjaman: (id: string, statusBaru: StatusPeminjaman) => Promise<void>;
  onHapusPinjaman: (id: string) => Promise<void>;
  onTambahStokBuku: (buku: BukuPerpus, delta: number) => Promise<void>;
  onHapusBuku: (id: string) => Promise<void>;
}

function lencanaStatus(status: StatusPeminjaman): {
  simbol: string;
  label: string;
  kelasCss: string;
} {
  if (status === "Dikembalikan") {
    return {
      simbol: "[Selesai]",
      label: "Dikembalikan",
      kelasCss: "border-[#065F46] bg-[#ECFDF5] text-[#065F46]"
    };
  }
  if (status === "Terlambat") {
    return {
      simbol: "[Lewat Batas]",
      label: "Terlambat",
      kelasCss: "border-[#991B1B] bg-[#FEF2F2] text-[#991B1B]"
    };
  }
  return {
    simbol: "[Aktif]",
    label: "Dipinjam",
    kelasCss: "border-[#1E40AF] bg-[#EFF6FF] text-[#1E40AF]"
  };
}

export default function DaftarPeminjaman({
  peminjaman,
  totalSemuaPeminjaman,
  katalog,
  sedangMemuat,
  errorMemuat,
  filterStatus,
  filterKelas,
  kataKunci,
  onUbahFilterStatus,
  onUbahFilterKelas,
  onUbahKataKunci,
  onResetFilter,
  onMuatUlang,
  onUbahStatusPinjaman,
  onHapusPinjaman,
  onTambahStokBuku,
  onHapusBuku
}: DaftarPeminjamanProps) {
  const [idProses, setIdProses] = useState<string | null>(null);
  const [pesanAksiError, setPesanAksiError] = useState<string | null>(null);

  const adaFilterAktif =
    filterStatus !== "Semua" || filterKelas !== "Semua" || kataKunci.trim() !== "";

  async function jalankanAksi(id: string, fn: () => Promise<void>) {
    setPesanAksiError(null);
    setIdProses(id);
    try {
      await fn();
    } catch (err) {
      setPesanAksiError(
        err instanceof Error ? err.message : "Terjadi kendala saat memperbarui data."
      );
    } finally {
      setIdProses(null);
    }
  }

  return (
    <div className="space-y-8">
      <section
        id="daftar-peminjaman"
        aria-labelledby="judul-daftar-pinjam"
        className="rounded-lg border-2 border-[#5B6472] bg-white p-5"
      >
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-[#D5D9E0] pb-3">
          <div>
            <h2 id="judul-daftar-pinjam" className="text-xl font-bold text-[#1B365D]">
              Buku Catatan Peminjaman Siswa
            </h2>
            <p className="mt-1 text-sm text-[#4A5568]">
              Menampilkan {peminjaman.length} dari {totalSemuaPeminjaman} catatan peminjaman.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onMuatUlang()}
            className="min-h-[44px] rounded-md border-2 border-[#1B365D] bg-white px-4 py-2 text-sm font-semibold text-[#1B365D] hover:bg-[#FAF8F3]"
          >
            Muat Ulang Daftar
          </button>
        </div>

        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="cari-pinjaman" className="mb-1 block text-sm font-semibold text-[#1C2430]">
              Cari Nama, Judul, atau Rak
            </label>
            <input
              id="cari-pinjaman"
              type="search"
              value={kataKunci}
              onChange={(e) => onUbahKataKunci(e.target.value)}
              placeholder="Contoh: Nadia atau FKS-01"
              className="min-h-[44px] w-full rounded-md border-2 border-[#5B6472] bg-white px-3 py-2 text-sm text-[#1C2430]"
            />
          </div>

          <div>
            <label htmlFor="filter-status" className="mb-1 block text-sm font-semibold text-[#1C2430]">
              Status Pengembalian
            </label>
            <select
              id="filter-status"
              value={filterStatus}
              onChange={(e) => onUbahFilterStatus(e.target.value)}
              className="min-h-[44px] w-full rounded-md border-2 border-[#5B6472] bg-white px-3 py-2 text-sm text-[#1C2430]"
            >
              <option value="Semua">Semua Status</option>
              <option value="Dipinjam">Dipinjam</option>
              <option value="Terlambat">Terlambat</option>
              <option value="Dikembalikan">Dikembalikan</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-kelas" className="mb-1 block text-sm font-semibold text-[#1C2430]">
              Filter Kelas
            </label>
            <select
              id="filter-kelas"
              value={filterKelas}
              onChange={(e) => onUbahFilterKelas(e.target.value)}
              className="min-h-[44px] w-full rounded-md border-2 border-[#5B6472] bg-white px-3 py-2 text-sm text-[#1C2430]"
            >
              <option value="Semua">Semua Kelas (1 sampai 6)</option>
              {[1, 2, 3, 4, 5, 6].map((k) => (
                <option key={k} value={String(k)}>
                  Kelas {k}
                </option>
              ))}
            </select>
          </div>
        </div>

        {pesanAksiError && (
          <div
            role="alert"
            className="mb-4 rounded-md border-2 border-[#991B1B] bg-[#FEF2F2] p-3 text-sm font-medium text-[#991B1B]"
          >
            {pesanAksiError}
          </div>
        )}

        {sedangMemuat ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-md border border-[#5B6472] bg-[#FAF8F3] p-6 text-center text-sm font-medium text-[#1C2430]"
          >
            Memuat data peminjaman siswa dan aturan rak perpustakaan...
          </div>
        ) : errorMemuat ? (
          <div
            role="alert"
            className="rounded-md border-2 border-[#991B1B] bg-[#FEF2F2] p-5 text-sm text-[#991B1B]"
          >
            <p className="font-bold">Gagal memuat daftar peminjaman</p>
            <p className="mt-1">{errorMemuat}</p>
            <button
              type="button"
              onClick={() => void onMuatUlang()}
              className="mt-3 min-h-[44px] rounded-md bg-[#991B1B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7F1D1D]"
            >
              Coba Muat Ulang
            </button>
          </div>
        ) : peminjaman.length === 0 ? (
          <div className="rounded-md border border-[#5B6472] bg-[#FAF8F3] p-6 text-center">
            {adaFilterAktif ? (
              <>
                <p className="font-bold text-[#1C2430]">
                  Tidak ada catatan peminjaman yang sesuai dengan saringan.
                </p>
                <p className="mt-1 text-sm text-[#4A5568]">
                  Ubah kata kunci pencarian atau kembalikan saringan status dan kelas ke awal.
                </p>
                <button
                  type="button"
                  onClick={onResetFilter}
                  className="mt-4 min-h-[44px] rounded-md bg-[#1B365D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#142947]"
                >
                  Tampilkan Semua Peminjaman
                </button>
              </>
            ) : (
              <>
                <p className="font-bold text-[#1C2430]">
                  Belum ada catatan peminjaman buku siswa.
                </p>
                <p className="mt-1 text-sm text-[#4A5568]">
                  Isi formulir Meja Layanan Petugas untuk mencatat peminjaman buku pertama.
                </p>
              </>
            )}
          </div>
        ) : (
          <ul className="space-y-3">
            {peminjaman.map((item) => {
              const badge = lencanaStatus(item.status);
              const sedangDiproses = idProses === item.id;
              return (
                <li
                  key={item.id}
                  className="rounded-md border-2 border-[#5B6472] bg-[#FAF8F3] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#1C2430]">
                          {item.namaSiswa} (Kelas {item.kelas})
                        </h3>
                        <span
                          className={`inline-flex items-center rounded border px-2.5 py-0.5 text-xs font-bold ${badge.kelasCss}`}
                        >
                          <span aria-hidden="true" className="mr-1 font-mono">
                            {badge.simbol}
                          </span>
                          {badge.label}
                        </span>
                      </div>

                      <p className="mt-1 text-sm font-semibold text-[#1B365D]">
                        {item.judulBuku}
                      </p>

                      <p className="mt-1 text-xs text-[#4A5568]">
                        Rak {item.kodeRak} ({item.infoRak?.kategoriKoleksi ?? "Koleksi SD"}) |{" "}
                        {item.infoRak?.lokasiLemari ?? "Lemari Perpus"}
                      </p>

                      <p className="mt-2 text-xs text-[#1C2430]">
                        Pinjam: <span className="font-mono">{item.tanggalPinjam}</span> | Batas
                        kembali: <span className="font-mono">{item.tanggalJatuhTempo}</span>
                        {item.tanggalKembali ? (
                          <>
                            {" "}
                            | Kembali: <span className="font-mono">{item.tanggalKembali}</span>
                          </>
                        ) : null}
                        {item.status === "Terlambat" && (item.hariTerlambat ?? 0) > 0 ? (
                          <span className="ml-2 font-bold text-[#991B1B]">
                            (Lewat {item.hariTerlambat} hari)
                          </span>
                        ) : null}
                      </p>

                      {item.catatanPetugas && (
                        <p className="mt-1 text-xs text-[#4A5568]">
                          Catatan: {item.catatanPetugas}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {item.status !== "Dikembalikan" ? (
                        <button
                          type="button"
                          disabled={sedangDiproses}
                          onClick={() =>
                            void jalankanAksi(item.id, () =>
                              onUbahStatusPinjaman(item.id, "Dikembalikan")
                            )
                          }
                          className="min-h-[44px] rounded-md bg-[#1B365D] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#142947] disabled:opacity-50"
                        >
                          Tandai Dikembalikan
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={sedangDiproses}
                          onClick={() =>
                            void jalankanAksi(item.id, () =>
                              onUbahStatusPinjaman(item.id, "Dipinjam")
                            )
                          }
                          className="min-h-[44px] rounded-md border-2 border-[#1B365D] bg-white px-3.5 py-2 text-sm font-semibold text-[#1B365D] hover:bg-[#EDE9DF] disabled:opacity-50"
                        >
                          Buka Pinjaman Lagi
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={sedangDiproses}
                        onClick={() =>
                          void jalankanAksi(item.id, () => onHapusPinjaman(item.id))
                        }
                        className="min-h-[44px] rounded-md border-2 border-[#991B1B] bg-white px-3.5 py-2 text-sm font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section
        id="katalog-buku"
        aria-labelledby="judul-katalog-rak"
        className="rounded-lg border-2 border-[#5B6472] bg-white p-5"
      >
        <h2 id="judul-katalog-rak" className="text-xl font-bold text-[#1B365D]">
          Katalog Buku dan Terjemahan Kode Rak
        </h2>
        <p className="mt-1 mb-4 text-sm text-[#4A5568]">
          Kelola stok eksemplar buku bacaan dan buku paket. Penghapusan buku dibatasi apabila
          masih ada siswa yang meminjam.
        </p>

        {katalog.length === 0 ? (
          <p className="rounded-md border border-[#5B6472] bg-[#FAF8F3] p-4 text-sm text-[#1C2430]">
            Belum ada buku di katalog. Buka tab Tambah Buku Katalog pada Meja Layanan Petugas.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-[#1B365D] bg-[#FAF8F3] text-[#1B365D]">
                  <th scope="col" className="px-3 py-2.5 font-bold">
                    Kode Rak
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-bold">
                    Judul dan Penulis
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-bold">
                    Kategori dan Lemari
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-bold">
                    Stok Tersedia
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-bold">
                    Kelola
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D5D9E0]">
                {katalog.map((buku) => {
                  const sedangDiproses = idProses === buku.id;
                  return (
                    <tr key={buku.id} className="align-top">
                      <td className="px-3 py-3 font-mono font-bold text-[#9A3B14]">
                        {buku.kodeRak}
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-semibold text-[#1C2430]">{buku.judul}</div>
                        <div className="text-xs text-[#4A5568]">{buku.penulis}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-medium text-[#1C2430]">
                          {buku.infoRak?.kategoriKoleksi ?? buku.jenisKoleksi}
                        </div>
                        <div className="text-xs text-[#4A5568]">
                          {buku.infoRak?.lokasiLemari ?? "-"} (Batas{" "}
                          {buku.infoRak?.batasHariPinjam ?? 7} hari)
                        </div>
                      </td>
                      <td className="px-3 py-3 font-mono text-[#1C2430]">
                        {buku.stokTersedia} / {buku.stokTotal}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={sedangDiproses}
                            onClick={() =>
                              void jalankanAksi(buku.id, () => onTambahStokBuku(buku, 1))
                            }
                            aria-label={`Tambah stok ${buku.judul}`}
                            className="min-h-[44px] rounded border border-[#5B6472] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C2430] hover:bg-[#FAF8F3] disabled:opacity-50"
                          >
                            +1 Stok
                          </button>
                          <button
                            type="button"
                            disabled={sedangDiproses}
                            onClick={() =>
                              void jalankanAksi(buku.id, () => onHapusBuku(buku.id))
                            }
                            className="min-h-[44px] rounded border border-[#991B1B] bg-white px-3 py-1.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-50"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
