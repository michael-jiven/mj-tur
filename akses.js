// ============================================================
// VERIFIKASI LOGIN CLOUDFLARE ACCESS
// Setiap permintaan ke /api/panitia/* harus membawa token (JWT) yang
// ditandatangani Cloudflare Access. Token diperiksa di sini:
// tanda tangan, penerbit, audience, dan masa berlaku.
// Jika pengaturan belum lengkap, semua permintaan ditolak (aman secara bawaan).
//
// Variabel yang harus diisi di Cloudflare Pages:
//   ACCESS_TEAM_DOMAIN : contoh namatim.cloudflareaccess.com
//   ACCESS_AUD         : kode "Application Audience (AUD) Tag" dari aplikasi Access
//   EMAIL_PANITIA      : (opsional) daftar email dipisah koma sebagai lapisan tambahan
// ============================================================

const MASA_SIMPAN_KUNCI_MS = 60 * 60 * 1000;
let kunciTersimpan = null;
let waktuKunciTersimpan = 0;

function dekodeBase64Url(teks) {
    const dasar = teks.replace(/-/g, '+').replace(/_/g, '/');
    const lengkap = dasar + '='.repeat((4 - (dasar.length % 4)) % 4);
    const biner = atob(lengkap);
    const byte = new Uint8Array(biner.length);

    for (let i = 0; i < biner.length; i++) {
        byte[i] = biner.charCodeAt(i);
    }

    return byte;
}

function dekodeJson(teksBase64Url) {
    return JSON.parse(new TextDecoder().decode(dekodeBase64Url(teksBase64Url)));
}

async function ambilKunciPublik(domainTim) {
    const sekarang = Date.now();

    if (kunciTersimpan && sekarang - waktuKunciTersimpan < MASA_SIMPAN_KUNCI_MS) {
        return kunciTersimpan;
    }

    const respons = await fetch('https://' + domainTim + '/cdn-cgi/access/certs');

    if (!respons.ok) {
        throw new Error('Tidak bisa mengambil kunci verifikasi Cloudflare Access.');
    }

    kunciTersimpan = await respons.json();
    waktuKunciTersimpan = sekarang;
    return kunciTersimpan;
}

export function aturUlangKunciTersimpan() {
    kunciTersimpan = null;
    waktuKunciTersimpan = 0;
}

export async function verifikasiAkses(request, env) {
    if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) {
        throw new Error('Cloudflare Access belum diatur di server.');
    }

    const token = request.headers.get('Cf-Access-Jwt-Assertion');

    if (!token) {
        throw new Error('Belum login.');
    }

    const bagian = token.split('.');

    if (bagian.length !== 3) {
        throw new Error('Token login tidak valid.');
    }

    const header = dekodeJson(bagian[0]);
    const isi = dekodeJson(bagian[1]);

    if (header.alg !== 'RS256') {
        throw new Error('Token login tidak valid.');
    }

    const kumpulanKunci = await ambilKunciPublik(env.ACCESS_TEAM_DOMAIN);
    const kunciJwk = (kumpulanKunci.keys || []).find(function (kunci) {
        return kunci.kid === header.kid;
    });

    if (!kunciJwk) {
        throw new Error('Token login tidak dikenali.');
    }

    const kunci = await crypto.subtle.importKey(
        'jwk',
        kunciJwk,
        { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
        false,
        ['verify']
    );

    const dataTertanda = new TextEncoder().encode(bagian[0] + '.' + bagian[1]);
    const tandaTangan = dekodeBase64Url(bagian[2]);
    const sah = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', kunci, tandaTangan, dataTertanda);

    if (!sah) {
        throw new Error('Tanda tangan token tidak sah.');
    }

    const detikSekarang = Math.floor(Date.now() / 1000);
    const audience = Array.isArray(isi.aud) ? isi.aud : [isi.aud];

    if (isi.iss !== 'https://' + env.ACCESS_TEAM_DOMAIN) {
        throw new Error('Penerbit token tidak sesuai.');
    }
    if (!audience.includes(env.ACCESS_AUD)) {
        throw new Error('Token bukan untuk aplikasi ini.');
    }
    if (!isi.exp || isi.exp < detikSekarang) {
        throw new Error('Sesi login sudah habis.');
    }
    if (isi.nbf && isi.nbf > detikSekarang + 60) {
        throw new Error('Token belum berlaku.');
    }
    if (!isi.email) {
        throw new Error('Token tidak berisi email.');
    }

    if (env.EMAIL_PANITIA) {
        const diizinkan = env.EMAIL_PANITIA
            .split(',')
            .map(function (email) {
                return email.trim().toLowerCase();
            })
            .filter(Boolean);

        if (!diizinkan.includes(isi.email.toLowerCase())) {
            throw new Error('Email ini tidak terdaftar sebagai panitia.');
        }
    }

    return { email: isi.email };
}
