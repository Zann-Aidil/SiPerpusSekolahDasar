"use client";

import { useCallback, useEffect, useState } from "react";
import DaftarPeminjaman from "@/components/DaftarPeminjaman";
import FormPinjamBuku from "@/components/FormPinjamBuku";
import type { BukuPerpus, PeminjamanSiswa, StatusPeminjaman } from "@/types/perpus";

interface ResponPerpus {
  katalog: BukuPerpus[];
  peminjaman: Array<PeminjamanSiswa & { hariTerlambat?: number }>;
  totalSemuaPeminjaman: number;
  error?: string;
}

export default function HalamanPerpustakaan() {
  const [katalog, setKatalog] = useState<BukuPerpus[]>([]);
  const [peminjaman, setPeminjaman] = useState<
    Array<PeminjamanSiswa & { hariTerlambat?: number }>
  >([]);
  const [totalSemua, setTotalSemua] = useState(0);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [errorMemuat, setErrorMemuat] = useState<string | null>(null);

  const [filterStatus, setFilterStatus] = useState("Semua");
  const [filterKelas, setFilterKelas] = useState("Semua");
  const [kataKunci, setKataKunci] = useState("");

  const muatData = useCallback(async () => {
    setSedangMemuat(true);
    setErrorMemuat(null);
    try {
      const params = new URLSearchParams();
      if (filterStatus !== "Semua") params.set("status", filterStatus);
      if (filterKelas !== "Semua") params.set("kelas", filterKelas);
      if (kataKunci.trim() !== "") params.set("q", kataKunci.trim());

      const respons = await fetch(`/api/peminjaman?${params.toString()}`, {
        cache: "no-store"
      });
      const data = (await respons.json()) as ResponPerpus;
      if (!respons.ok) {
        throw new Error(data.error ?? "Server tidak mengembalikan data perpustakaan.");
      }

      setKatalog(data.katalog);
      setPeminjaman(data.peminjaman);
      setTotalSemua(data.totalSemuaPeminjaman);
    } catch (err) {
      setErrorMemuat(
        err instanceof Error
          ? err.message
          : "Gagal mengambil data dari server lokal. Klik Coba Muat Ulang."
      );
    } finally {
      setSedangMemuat(false);
    }
  }, [filterStatus, filterKelas, kataKunci]);

  useEffect(() => {
    void muatData();
  }, [muatData]);

  async function ubahStatusPinjaman(id: string, statusBaru: StatusPeminjaman) {
    const respons = await fetch("/api/peminjaman", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: statusBaru })
    });
    const data = (await respons.json()) as { error?: string };
    if (!respons.ok) {
      throw new Error(data.error ?? "Gagal memperbarui status peminjaman.");
    }
    await muatData();
  }

  async function hapusPinjaman(id: string) {
    const respons = await fetch(
      `/api/peminjaman?id=${encodeURIComponent(id)}&target=peminjaman`,
      { method: "DELETE" }
    );
    const data = (await respons.json()) as { error?: string };
    if (!respons.ok) {
      throw new Error(data.error ?? "Gagal menghapus catatan peminjaman.");
    }
    await muatData();
  }

  async function tambahStokBuku(buku: BukuPerpus, delta: number) {
    const respons = await fetch("/api/peminjaman", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        aksi: "ubah_buku",
        bukuId: buku.id,
        stokTotal: buku.stokTotal + delta
      })
    });
    const data = (await respons.json()) as { error?: string };
    if (!respons.ok) {
      throw new Error(data.error ?? "Gagal menambah stok buku.");
    }
    await muatData();
  }

  async function hapusBuku(id: string) {
    const respons = await fetch(
      `/api/peminjaman?id=${encodeURIComponent(id)}&target=buku`,
      { method: "DELETE" }
    );
    const data = (await respons.json()) as { error?: string };
    if (!respons.ok) {
      throw new Error(data.error ?? "Gagal menghapus buku dari katalog.");
    }
    await muatData();
  }

  return (
    <div className="space-y-6">
      <section aria-labelledby="judul-halaman" className="border-b border-[#D5D9E0] pb-4">
        <h1 id="judul-halaman" className="text-2xl font-bold text-[#1B365D] sm:text-3xl">
          Pencatatan Peminjaman Buku Sekolah Dasar
        </h1>
        <p className="mt-2 max-w-3xl text-base text-[#4A5568]">
          Petugas perpustakaan dapat mencatat peminjaman buku bacaan maupun buku paket per kelas,
          memantau keterlambatan, dan memeriksa penempatan rak dari kode koleksi.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <FormPinjamBuku katalog={katalog} onBerhasil={() => muatData()} />
        </div>
        <div className="min-w-0 lg:col-span-7">
          <DaftarPeminjaman
            peminjaman={peminjaman}
            totalSemuaPeminjaman={totalSemua}
            katalog={katalog}
            sedangMemuat={sedangMemuat}
            errorMemuat={errorMemuat}
            filterStatus={filterStatus}
            filterKelas={filterKelas}
            kataKunci={kataKunci}
            onUbahFilterStatus={setFilterStatus}
            onUbahFilterKelas={setFilterKelas}
            onUbahKataKunci={setKataKunci}
            onResetFilter={() => {
              setFilterStatus("Semua");
              setFilterKelas("Semua");
              setKataKunci("");
            }}
            onMuatUlang={muatData}
            onUbahStatusPinjaman={ubahStatusPinjaman}
            onHapusPinjaman={hapusPinjaman}
            onTambahStokBuku={tambahStokBuku}
            onHapusBuku={hapusBuku}
          />
        </div>
      </div>
    </div>
  );
}
