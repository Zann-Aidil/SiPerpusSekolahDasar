import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SiPerpus Sekolah Dasar | Catatan Peminjaman dan Katalog Rak",
  description:
    "Aplikasi pencatatan peminjaman buku bacaan dan buku paket siswa Sekolah Dasar per kelas."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#FAF8F3] font-sans text-[#1C2430] antialiased">
        <a href="#konten-utama" className="skip-link">
          Lewati ke konten utama
        </a>

        <header className="border-b-4 border-[#9A3B14] bg-[#1B365D] text-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-lg font-bold tracking-tight">SiPerpus Sekolah Dasar</p>
              <p className="text-sm text-[#E2E8F0]">
                Meja Sirkulasi Buku Bacaan dan Buku Paket Kelas 1 sampai 6
              </p>
            </div>

            <nav aria-label="Navigasi bagian halaman">
              <ul className="flex flex-wrap gap-2">
                <li>
                  <a
                    href="#form-pinjam"
                    className="inline-flex min-h-[44px] items-center rounded border border-white/40 px-3.5 py-2 text-sm font-semibold text-white hover:bg-white/15"
                  >
                    Meja Petugas
                  </a>
                </li>
                <li>
                  <a
                    href="#daftar-peminjaman"
                    className="inline-flex min-h-[44px] items-center rounded border border-white/40 px-3.5 py-2 text-sm font-semibold text-white hover:bg-white/15"
                  >
                    Daftar Pinjaman
                  </a>
                </li>
                <li>
                  <a
                    href="#katalog-buku"
                    className="inline-flex min-h-[44px] items-center rounded border border-white/40 px-3.5 py-2 text-sm font-semibold text-white hover:bg-white/15"
                  >
                    Katalog Rak
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </header>

        <main id="konten-utama" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6">
          {children}
        </main>

        <footer className="mt-10 border-t border-[#5B6472] bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-sm text-[#4A5568] sm:flex-row sm:items-center sm:justify-between">
            <p>SiPerpus Sekolah Dasar: buku bantu sirkulasi perpustakaan sekolah.</p>
            <p>Data awal yang ditampilkan adalah contoh simulasi katalog SD.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
