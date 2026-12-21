// ============================================================
// PEMBATAS PERCOBAAN LOGIN
// Mencegah tebakan kata sandi beruntun.
// - Per alamat IP: 5 kali salah dalam 15 menit, lalu dikunci 15 menit.
// - Seluruh dunia: 60 kali salah dalam 15 menit, lalu login dikunci 5 menit
//   (menahan serangan yang memakai banyak alamat IP). Sesi yang sudah
//   masuk tetap berjalan normal.
// Data disimpan di tabel percobaan_login pada database D1.
// ============================================================

const ATURAN_PER_IP = {
    batasGagal: 5,
    jendelaMs: 15 * 60 * 1000,
    kunciMs: 15 * 60 * 1000
};

const ATURAN_GLOBAL = {
    batasGagal: 60,
    jendelaMs: 15 * 60 * 1000,
    kunciMs: 5 * 60 * 1000
};

const KUNCI_GLOBAL = 'global';
let tabelSudahDisiapkan = false;

async function pastikanTabelAda(database) {
    if (tabelSudahDisiapkan) {
        return;
    }

    await database
        .prepare('CREATE TABLE IF NOT EXISTS percobaan_login (kunci TEXT PRIMARY KEY, jumlah INTEGER NOT NULL, mulai INTEGER NOT NULL, terkunci_sampai INTEGER NOT NULL)')
        .run();

    tabelSudahDisiapkan = true;
}

async function bacaBaris(database, kunci) {
    return database
        .prepare('SELECT jumlah, mulai, terkunci_sampai FROM percobaan_login WHERE kunci = ?1')
        .bind(kunci)
        .first();
}

async function simpanBaris(database, kunci, baris) {
    await database
        .prepare('INSERT INTO percobaan_login (kunci, jumlah, mulai, terkunci_sampai) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(kunci) DO UPDATE SET jumlah = excluded.jumlah, mulai = excluded.mulai, terkunci_sampai = excluded.terkunci_sampai')
        .bind(kunci, baris.jumlah, baris.mulai, baris.terkunci_sampai)
        .run();
}

// Fungsi murni: menghitung baris baru setelah satu kegagalan.
export function hitungSetelahGagal(barisLama, sekarang, aturan) {
    const jendelaBaru = !barisLama || sekarang - barisLama.mulai > aturan.jendelaMs;
    const jumlah = jendelaBaru ? 1 : barisLama.jumlah + 1;
    const mulai = jendelaBaru ? sekarang : barisLama.mulai;

    if (jumlah >= aturan.batasGagal) {
        return { jumlah: 0, mulai: sekarang, terkunci_sampai: sekarang + aturan.kunciMs };
    }

    return { jumlah: jumlah, mulai: mulai, terkunci_sampai: 0 };
}

export async function periksaBolehMencoba(database, kunciIp, sekarang) {
    await pastikanTabelAda(database);

    const barisIp = await bacaBaris(database, kunciIp);
    const barisGlobal = await bacaBaris(database, KUNCI_GLOBAL);
    const kunciSampai = Math.max(
        barisIp ? barisIp.terkunci_sampai : 0,
        barisGlobal ? barisGlobal.terkunci_sampai : 0
    );

    if (kunciSampai > sekarang) {
        return { boleh: false, sisaDetik: Math.ceil((kunciSampai - sekarang) / 1000) };
    }

    return { boleh: true, sisaDetik: 0 };
}

export async function catatGagal(database, kunciIp, sekarang) {
    await pastikanTabelAda(database);

    const barisIp = await bacaBaris(database, kunciIp);
    const barisGlobal = await bacaBaris(database, KUNCI_GLOBAL);

    await simpanBaris(database, kunciIp, hitungSetelahGagal(barisIp, sekarang, ATURAN_PER_IP));
    await simpanBaris(database, KUNCI_GLOBAL, hitungSetelahGagal(barisGlobal, sekarang, ATURAN_GLOBAL));
}

export async function catatBerhasil(database, kunciIp) {
    await pastikanTabelAda(database);

    await database
        .prepare('DELETE FROM percobaan_login WHERE kunci = ?1')
        .bind(kunciIp)
        .run();
}

// Hanya dipakai pengujian.
export function aturUlangPenandaTabelPembatas() {
    tabelSudahDisiapkan = false;
}
