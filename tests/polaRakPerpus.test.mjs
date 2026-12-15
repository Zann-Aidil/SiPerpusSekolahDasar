import test from "node:test";
import assert from "node:assert/strict";
import {
  apakahKodeRakValid,
  daftarSemuaPolaRak,
  hitungHariTerlambat,
  hitungJatuhTempoRak,
  terjemahkanKodeRak
} from "../src/lib/polaRakPerpus.ts";

test("menerjemahkan kode FKS-01 menjadi fiksi anak dengan batas 7 hari", () => {
  const hasil = terjemahkanKodeRak("FKS-01");
  assert.equal(hasil.kodeRak, "FKS-01");
  assert.equal(hasil.jenisKoleksi, "Buku Bacaan");
  assert.equal(hasil.batasHariPinjam, 7);
  assert.match(hasil.lokasiLemari, /Lemari A/i);
});

test("menerjemahkan kode PKT-04 menjadi buku paket wajib dengan batas 150 hari", () => {
  const hasil = terjemahkanKodeRak("pkt-04");
  assert.equal(hasil.kodeRak, "PKT-04");
  assert.equal(hasil.jenisKoleksi, "Buku Paket");
  assert.equal(hasil.batasHariPinjam, 150);
  assert.match(hasil.lokasiLemari, /Lemari D/i);
});

test("menghitung tanggal jatuh tempo sesuai batas hari rak IPA-02 dan AGM-03", () => {
  assert.equal(hitungJatuhTempoRak("2026-12-01", "IPA-02"), "2026-12-08");
  assert.equal(hitungJatuhTempoRak("2026-12-01", "AGM-03"), "2026-12-11");
});

test("menghitung selisih hari terlambat dengan benar", () => {
  assert.equal(hitungHariTerlambat("2026-12-05", "2026-12-08"), 3);
  assert.equal(hitungHariTerlambat("2026-12-10", "2026-12-08"), 0);
});

test("menolak kode rak di luar daftar resmi sekolah", () => {
  assert.equal(apakahKodeRakValid("XYZ-99"), false);
  assert.throws(() => terjemahkanKodeRak("XYZ-99"), /tidak terdaftar/);
});

test("daftar semua pola rak memuat tepat 4 kategori rak perpustakaan sd", () => {
  const daftar = daftarSemuaPolaRak();
  assert.equal(daftar.length, 4);
  const kode = daftar.map((item) => item.kodeRak);
  assert.deepEqual(kode, ["FKS-01", "IPA-02", "PKT-04", "AGM-03"]);
});

test("mengembalikan keterlambatan nol hari tepat pada tanggal jatuh tempo", () => {
  assert.equal(hitungHariTerlambat("2026-12-08", "2026-12-08"), 0);
  assert.equal(apakahKodeRakValid("fks-01"), true);
});
