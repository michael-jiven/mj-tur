// ============================================================
// LOGIN PANITIA (kata sandi + cookie sesi)
// Kata sandi disimpan sebagai secret di Cloudflare, bukan di kode.
//
// Variabel di Cloudflare (Settings > Variables and Secrets, tipe Secret):
//   KATA_SANDI_PANITIA : kata sandi panitia (wajib)
//   KUNCI_SESI         : (opsional) teks acak panjang untuk menandatangani cookie.
//                        Jika kosong, kunci diturunkan dari kata sandi, sehingga
//                        mengganti kata sandi otomatis mengeluarkan semua sesi lama.
// ============================================================

const NAMA_COOKIE_SESI = 'mjtur_sesi';
const MASA_SESI_DETIK = 7 * 24 * 60 * 60;
const VERSI_SESI = 1;

function buatGalat(pesan, status) {
    const galat = new Error(pesan);
    galat.status = status;
    return galat;
}

function keBase64Url(byte) {
    let biner = '';

    byte.forEach(function (nilai) {
        biner += String.fromCharCode(nilai);
    });

    return btoa(biner).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function dariBase64Url(teks) {
    const dasar = teks.replace(/-/g, '+').replace(/_/g, '/');
    const lengkap = dasar + '='.repeat((4 - (dasar.length % 4)) % 4);
    const biner = atob(lengkap);
    const byte = new Uint8Array(biner.length);

    for (let i = 0; i < biner.length; i++) {
        byte[i] = biner.charCodeAt(i);
    }

    return byte;
}

async function hitungSha256(teks) {
    const hasil = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(teks));
    return new Uint8Array(hasil);
}

async function buatKunciHmac(env) {
    const bahanKunci = env.KUNCI_SESI
        ? 'kunci|' + env.KUNCI_SESI
        : 'sesi|' + env.KATA_SANDI_PANITIA + '|mjtur';
    const bytes = await hitungSha256(bahanKunci);

    return crypto.subtle.importKey(
        'raw',
        bytes,
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign', 'verify']
    );
}

export function loginSudahDiatur(env) {
    return Boolean(env.KATA_SANDI_PANITIA);
}

// Membandingkan dua teks tanpa membocorkan perbedaan lewat waktu proses.
export async function bandingkanAman(teksA, teksB) {
    const hashA = await hitungSha256(teksA);
    const hashB = await hitungSha256(teksB);
    let selisih = 0;

    for (let i = 0; i < hashA.length; i++) {
        selisih |= hashA[i] ^ hashB[i];
    }

    return selisih === 0;
}

export async function buatCookieSesi(env, detikSekarang) {
    const isi = JSON.stringify({ v: VERSI_SESI, exp: detikSekarang + MASA_SESI_DETIK });
    const isiBase64 = keBase64Url(new TextEncoder().encode(isi));
    const kunci = await buatKunciHmac(env);
    const tandaTangan = await crypto.subtle.sign('HMAC', kunci, new TextEncoder().encode(isiBase64));

    return NAMA_COOKIE_SESI + '=' + isiBase64 + '.' + keBase64Url(new Uint8Array(tandaTangan))
        + '; Max-Age=' + MASA_SESI_DETIK + '; Path=/; HttpOnly; Secure; SameSite=Strict';
}

export function buatCookieHapus() {
    return NAMA_COOKIE_SESI + '=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict';
}

function ambilCookie(request, nama) {
    const header = request.headers.get('Cookie') || '';
    const pasangan = header.split(';').map(function (bagian) {
        return bagian.trim();
    });

    for (const bagian of pasangan) {
        const tanda = bagian.indexOf('=');

        if (tanda > 0 && bagian.slice(0, tanda) === nama) {
            return bagian.slice(tanda + 1);
        }
    }

    return null;
}

// Perubahan data hanya diterima dari halaman website sendiri.
export function periksaAsalPermintaan(request) {
    if (request.method === 'GET' || request.method === 'HEAD') {
        return;
    }

    const asal = request.headers.get('Origin');

    if (asal !== null && asal !== new URL(request.url).origin) {
        throw buatGalat('Permintaan dari alamat lain ditolak.', 403);
    }
}

export async function verifikasiSesi(request, env, detikSekarang) {
    if (!loginSudahDiatur(env)) {
        throw buatGalat('Login panitia belum diatur di server.', 401);
    }

    const cookie = ambilCookie(request, NAMA_COOKIE_SESI);

    if (!cookie) {
        throw buatGalat('Belum login.', 401);
    }

    const bagian = cookie.split('.');

    if (bagian.length !== 2) {
        throw buatGalat('Sesi tidak valid.', 401);
    }

    let sah = false;

    try {
        const kunci = await buatKunciHmac(env);
        sah = await crypto.subtle.verify(
            'HMAC',
            kunci,
            dariBase64Url(bagian[1]),
            new TextEncoder().encode(bagian[0])
        );
    } catch (galat) {
        sah = false;
    }

    if (!sah) {
        throw buatGalat('Sesi tidak valid.', 401);
    }

    let isi;

    try {
        isi = JSON.parse(new TextDecoder().decode(dariBase64Url(bagian[0])));
    } catch (galat) {
        throw buatGalat('Sesi tidak valid.', 401);
    }

    const sekarang = detikSekarang === undefined ? Math.floor(Date.now() / 1000) : detikSekarang;

    if (isi.v !== VERSI_SESI || !isi.exp || isi.exp < sekarang) {
        throw buatGalat('Sesi sudah habis. Silakan masuk lagi.', 401);
    }

    return { pengguna: 'Panitia' };
}
