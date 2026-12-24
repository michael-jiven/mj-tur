// ============================================================
// PENYIMPANAN DATA DI CLOUDFLARE D1
// Seluruh data disimpan di satu tabel sederhana: kunci dan nilai (JSON).
// Tabel dibuat otomatis saat pertama kali dipakai.
// ============================================================

import { buatKondisiAwal, normalisasiKondisi } from './aksi.js';

const KUNCI_KONDISI = 'kondisi-turnamen';
let tabelSudahDisiapkan = false;

async function pastikanTabelAda(database) {
    if (tabelSudahDisiapkan) {
        return;
    }

    await database
        .prepare('CREATE TABLE IF NOT EXISTS data (kunci TEXT PRIMARY KEY, nilai TEXT NOT NULL)')
        .run();

    tabelSudahDisiapkan = true;
}

export async function bacaKondisi(database) {
    await pastikanTabelAda(database);

    const baris = await database
        .prepare('SELECT nilai FROM data WHERE kunci = ?1')
        .bind(KUNCI_KONDISI)
        .first();

    if (!baris) {
        return buatKondisiAwal(Date.now());
    }

    return normalisasiKondisi(JSON.parse(baris.nilai));
}

export async function simpanKondisi(database, kondisi) {
    await pastikanTabelAda(database);

    await database
        .prepare('INSERT INTO data (kunci, nilai) VALUES (?1, ?2) ON CONFLICT(kunci) DO UPDATE SET nilai = excluded.nilai')
        .bind(KUNCI_KONDISI, JSON.stringify(kondisi))
        .run();
}

// Hanya dipakai pengujian: mengatur ulang penanda tabel.
export function aturUlangPenandaTabel() {
    tabelSudahDisiapkan = false;
}
