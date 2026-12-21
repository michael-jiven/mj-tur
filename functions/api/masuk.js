// POST /api/masuk : login panitia dengan kata sandi.
// Berhasil: server mengirim cookie sesi (HttpOnly, berlaku 7 hari).

import {
    bandingkanAman,
    buatCookieSesi,
    loginSudahDiatur,
    periksaAsalPermintaan
} from '../_lib/akses.js';
import { catatBerhasil, catatGagal, periksaBolehMencoba } from '../_lib/pembatas.js';

function jawab(isi, status, headerTambahan) {
    return Response.json(isi, {
        status: status,
        headers: Object.assign({ 'Cache-Control': 'no-store' }, headerTambahan || {})
    });
}

export async function onRequestPost(context) {
    const { request, env } = context;

    try {
        periksaAsalPermintaan(request);
    } catch (galat) {
        return jawab({ galat: galat.message }, 403);
    }

    if (!loginSudahDiatur(env)) {
        return jawab({ galat: 'Login panitia belum diatur di server.' }, 503);
    }

    const kunciIp = 'ip:' + (request.headers.get('CF-Connecting-IP') || 'tidak-diketahui');
    const sekarang = Date.now();

    try {
        const status = await periksaBolehMencoba(env.DB, kunciIp, sekarang);

        if (!status.boleh) {
            const menit = Math.ceil(status.sisaDetik / 60);
            return jawab(
                { galat: 'Terlalu banyak percobaan. Coba lagi dalam ' + menit + ' menit.' },
                429,
                { 'Retry-After': String(status.sisaDetik) }
            );
        }

        let isi = {};
        try {
            isi = await request.json();
        } catch (galat) {
            isi = {};
        }

        const kataSandi = typeof isi.kataSandi === 'string' ? isi.kataSandi : '';
        const benar = kataSandi !== '' && await bandingkanAman(kataSandi, env.KATA_SANDI_PANITIA);

        if (!benar) {
            await catatGagal(env.DB, kunciIp, sekarang);
            return jawab({ galat: 'Kata sandi salah.' }, 401);
        }

        await catatBerhasil(env.DB, kunciIp);
        const cookie = await buatCookieSesi(env, Math.floor(sekarang / 1000));

        return jawab({ ok: true }, 200, { 'Set-Cookie': cookie });
    } catch (galat) {
        return jawab({ galat: 'Login belum bisa diproses. Coba lagi sebentar.' }, 500);
    }
}
