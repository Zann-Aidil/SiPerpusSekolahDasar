import { NextRequest, NextResponse } from "next/server";
import { KATALOG_BUKU_AWAL, PEMINJAMAN_AWAL } from "@/data/katalogAwal";
import {
  apakahKodeRakValid,
  daftarSemuaPolaRak,
  hitungHariTerlambat,
  hitungJatuhTempoRak,
  terjemahkanKodeRak
} from "@/lib/polaRakPerpus";
import type {
  BukuPerpus,
  KelasSD,
  KodeRakPerpus,
  PeminjamanSiswa,
  StatusPeminjaman
} from "@/types/perpus";

const katalogStore: BukuPerpus[] = KATALOG_BUKU_AWAL.map((item) => ({ ...item }));
const peminjamanStore: PeminjamanSiswa[] = PEMINJAMAN_AWAL.map((item) => ({ ...item }));

function kelasValid(nilai: unknown): nilai is KelasSD {
  return typeof nilai === "number" && Number.isInteger(nilai) && nilai >= 1 && nilai <= 6;
}

function sinkronkanStatusTerlambat(hariIniIso: string): void {
  for (const item of peminjamanStore) {
    if (item.status === "Dipinjam" && item.tanggalJatuhTempo < hariIniIso) {
      item.status = "Terlambat";
    }
  }
}

function perkayaBuku(buku: BukuPerpus): BukuPerpus {
  return {
    ...buku,
    infoRak: terjemahkanKodeRak(buku.kodeRak)
  };
}

function perkayaPeminjaman(
  item: PeminjamanSiswa,
  hariIniIso: string
): PeminjamanSiswa & { hariTerlambat: number } {
  const acuan = item.tanggalKembali ?? hariIniIso;
  return {
    ...item,
    infoRak: terjemahkanKodeRak(item.kodeRak),
    hariTerlambat:
      item.status === "Dikembalikan"
        ? 0
        : hitungHariTerlambat(item.tanggalJatuhTempo, acuan)
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const statusFilter = searchParams.get("status");
  const kelasFilter = searchParams.get("kelas");
  const kataKunci = (searchParams.get("q") || "").trim().toLowerCase();
  const hariIni = new Date().toISOString().slice(0, 10);

  sinkronkanStatusTerlambat(hariIni);

  const hasilPeminjaman = peminjamanStore
    .filter((item) => {
      if (statusFilter && statusFilter !== "Semua" && item.status !== statusFilter) {
        return false;
      }
      if (kelasFilter && kelasFilter !== "Semua" && String(item.kelas) !== kelasFilter) {
        return false;
      }
      if (kataKunci) {
        const cocokNama = item.namaSiswa.toLowerCase().includes(kataKunci);
        const cocokJudul = item.judulBuku.toLowerCase().includes(kataKunci);
        const cocokRak = item.kodeRak.toLowerCase().includes(kataKunci);
        if (!cocokNama && !cocokJudul && !cocokRak) {
          return false;
        }
      }
      return true;
    })
    .map((item) => perkayaPeminjaman(item, hariIni));

  return NextResponse.json({
    katalog: katalogStore.map(perkayaBuku),
    peminjaman: hasilPeminjaman,
    daftarRak: daftarSemuaPolaRak(),
    totalSemuaPeminjaman: peminjamanStore.length
  });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Format JSON permintaan tidak dapat dibaca." },
      { status: 400 }
    );
  }

  if (body.aksi === "tambah_buku") {
    const judul = typeof body.judul === "string" ? body.judul.trim() : "";
    const penulis = typeof body.penulis === "string" ? body.penulis.trim() : "";
    const kodeRakRaw = typeof body.kodeRak === "string" ? body.kodeRak.trim().toUpperCase() : "";
    const stokTotal = Number(body.stokTotal);

    if (judul.length < 3) {
      return NextResponse.json(
        { error: "Judul buku minimal terdiri dari 3 karakter." },
        { status: 400 }
      );
    }
    if (penulis.length < 2) {
      return NextResponse.json(
        { error: "Nama penulis atau penyusun buku wajib diisi." },
        { status: 400 }
      );
    }
    if (!apakahKodeRakValid(kodeRakRaw)) {
      return NextResponse.json(
        { error: "Kode rak harus salah satu dari FKS-01, IPA-02, PKT-04, atau AGM-03." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(stokTotal) || stokTotal < 1 || stokTotal > 200) {
      return NextResponse.json(
        { error: "Jumlah stok buku harus berupa bilangan bulat antara 1 sampai 200." },
        { status: 400 }
      );
    }

    const infoRak = terjemahkanKodeRak(kodeRakRaw);
    const bukuBaru: BukuPerpus = {
      id: `BK-${String(katalogStore.length + 1).padStart(3, "0")}-${Date.now().toString().slice(-3)}`,
      kodeRak: infoRak.kodeRak,
      judul,
      penulis,
      jenisKoleksi: infoRak.jenisKoleksi,
      stokTotal,
      stokTersedia: stokTotal
    };

    katalogStore.unshift(bukuBaru);
    return NextResponse.json({ buku: perkayaBuku(bukuBaru) }, { status: 201 });
  }

  const namaSiswa = typeof body.namaSiswa === "string" ? body.namaSiswa.trim() : "";
  const kelas = Number(body.kelas);
  const bukuId = typeof body.bukuId === "string" ? body.bukuId.trim() : "";
  const tanggalPinjam =
    typeof body.tanggalPinjam === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.tanggalPinjam)
      ? body.tanggalPinjam
      : new Date().toISOString().slice(0, 10);
  const catatanPetugas =
    typeof body.catatanPetugas === "string" ? body.catatanPetugas.trim() : "";

  if (namaSiswa.length < 2) {
    return NextResponse.json(
      { error: "Nama siswa peminjam wajib diisi minimal 2 huruf." },
      { status: 400 }
    );
  }
  if (!kelasValid(kelas)) {
    return NextResponse.json(
      { error: "Kelas siswa harus dipilih antara Kelas 1 sampai Kelas 6." },
      { status: 400 }
    );
  }

  const buku = katalogStore.find((item) => item.id === bukuId);
  if (!buku) {
    return NextResponse.json(
      { error: "Buku yang dipilih tidak ditemukan di katalog perpustakaan." },
      { status: 404 }
    );
  }
  if (buku.stokTersedia <= 0) {
    return NextResponse.json(
      { error: `Stok buku "${buku.judul}" sedang habis dipinjam.` },
      { status: 409 }
    );
  }

  const jatuhTempo = hitungJatuhTempoRak(tanggalPinjam, buku.kodeRak);
  buku.stokTersedia -= 1;

  const hariIni = new Date().toISOString().slice(0, 10);
  const pinjamanBaru: PeminjamanSiswa = {
    id: `PJM-${tanggalPinjam.slice(0, 4)}-${String(peminjamanStore.length + 1).padStart(3, "0")}-${Date.now().toString().slice(-3)}`,
    namaSiswa,
    kelas,
    bukuId: buku.id,
    judulBuku: buku.judul,
    kodeRak: buku.kodeRak as KodeRakPerpus,
    tanggalPinjam,
    tanggalJatuhTempo: jatuhTempo,
    tanggalKembali: null,
    status: jatuhTempo < hariIni ? "Terlambat" : "Dipinjam",
    catatanPetugas: catatanPetugas || "Dicatat oleh petugas perpustakaan"
  };

  peminjamanStore.unshift(pinjamanBaru);
  return NextResponse.json(
    { peminjaman: perkayaPeminjaman(pinjamanBaru, hariIni) },
    { status: 201 }
  );
}

export async function PATCH(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Format JSON pembaruan tidak valid." },
      { status: 400 }
    );
  }

  if (body.aksi === "ubah_buku") {
    const bukuId = typeof body.bukuId === "string" ? body.bukuId.trim() : "";
    const buku = katalogStore.find((item) => item.id === bukuId);
    if (!buku) {
      return NextResponse.json({ error: "Data buku tidak ditemukan." }, { status: 404 });
    }

    const judul = typeof body.judul === "string" ? body.judul.trim() : buku.judul;
    const penulis = typeof body.penulis === "string" ? body.penulis.trim() : buku.penulis;
    const stokBaru = body.stokTotal !== undefined ? Number(body.stokTotal) : buku.stokTotal;

    if (judul.length < 3 || penulis.length < 2) {
      return NextResponse.json(
        { error: "Judul minimal 3 karakter dan nama penulis minimal 2 karakter." },
        { status: 400 }
      );
    }
    const sedangDipinjam = buku.stokTotal - buku.stokTersedia;
    if (!Number.isInteger(stokBaru) || stokBaru < sedangDipinjam || stokBaru > 200) {
      return NextResponse.json(
        {
          error: `Stok total minimal ${sedangDipinjam} sesuai jumlah buku yang sedang dipinjam.`
        },
        { status: 400 }
      );
    }

    buku.judul = judul;
    buku.penulis = penulis;
    buku.stokTotal = stokBaru;
    buku.stokTersedia = stokBaru - sedangDipinjam;

    return NextResponse.json({ buku: perkayaBuku(buku) });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  const statusBaru = body.status as StatusPeminjaman | undefined;
  const catatanPetugas =
    typeof body.catatanPetugas === "string" ? body.catatanPetugas.trim() : undefined;

  const pinjaman = peminjamanStore.find((item) => item.id === id);
  if (!pinjaman) {
    return NextResponse.json({ error: "Catatan peminjaman tidak ditemukan." }, { status: 404 });
  }

  const statusSah: StatusPeminjaman[] = ["Dipinjam", "Terlambat", "Dikembalikan"];
  if (statusBaru && !statusSah.includes(statusBaru)) {
    return NextResponse.json({ error: "Status peminjaman tidak dikenali." }, { status: 400 });
  }

  if (statusBaru && statusBaru !== pinjaman.status) {
    const buku = katalogStore.find((b) => b.id === pinjaman.bukuId);
    // Kembalikan stok sekali saja ketika status berpindah ke Dikembalikan.
    if (statusBaru === "Dikembalikan" && pinjaman.status !== "Dikembalikan") {
      if (buku && buku.stokTersedia < buku.stokTotal) {
        buku.stokTersedia += 1;
      }
      pinjaman.tanggalKembali = new Date().toISOString().slice(0, 10);
    } else if (pinjaman.status === "Dikembalikan" && statusBaru !== "Dikembalikan") {
      if (buku && buku.stokTersedia > 0) {
        buku.stokTersedia -= 1;
      }
      pinjaman.tanggalKembali = null;
    }
    pinjaman.status = statusBaru;
  }

  if (catatanPetugas !== undefined) {
    pinjaman.catatanPetugas = catatanPetugas;
  }

  const hariIni = new Date().toISOString().slice(0, 10);
  return NextResponse.json({ peminjaman: perkayaPeminjaman(pinjaman, hariIni) });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "";
  const target = searchParams.get("target") || "peminjaman";

  if (!id) {
    return NextResponse.json({ error: "Parameter id wajib disertakan." }, { status: 400 });
  }

  if (target === "buku") {
    const masihDipinjam = peminjamanStore.some(
      (p) => p.bukuId === id && p.status !== "Dikembalikan"
    );
    if (masihDipinjam) {
      return NextResponse.json(
        { error: "Buku masih dipinjam siswa sehingga belum dapat dihapus dari katalog." },
        { status: 409 }
      );
    }
    const idxBuku = katalogStore.findIndex((b) => b.id === id);
    if (idxBuku === -1) {
      return NextResponse.json({ error: "Buku tidak ditemukan." }, { status: 404 });
    }
    katalogStore.splice(idxBuku, 1);
    return NextResponse.json({ terhapus: id });
  }

  const idx = peminjamanStore.findIndex((p) => p.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Catatan peminjaman tidak ditemukan." }, { status: 404 });
  }

  const targetItem = peminjamanStore[idx];
  if (targetItem.status !== "Dikembalikan") {
    const buku = katalogStore.find((b) => b.id === targetItem.bukuId);
    if (buku && buku.stokTersedia < buku.stokTotal) {
      buku.stokTersedia += 1;
    }
  }
  peminjamanStore.splice(idx, 1);
  return NextResponse.json({ terhapus: id });
}
