// ============================================================
// WORKER MJ TUR
// Pintu masuk bagian server untuk project berjenis Worker.
// Hanya alamat /api/* yang diproses di sini (diatur lewat
// run_worker_first di wrangler.jsonc). Halaman biasa dilayani
// langsung sebagai file statis.
//
// Fungsi-fungsi di folder functions dipakai ulang tanpa diubah.
// ============================================================

import { onRequestGet as bacaBaganPublik } from './functions/api/bagan.js';
import { onRequestGet as bacaDaftarTimPublik } from './functions/api/daftar-tim.js';
import { onRequestPost as keluarPanitia } from './functions/api/keluar.js';
import { onRequestPost as masukPanitia } from './functions/api/masuk.js';
import { onRequest as periksaLoginPanitia } from './functions/api/panitia/_middleware.js';
import { onRequestGet as bacaDataPanitia } from './functions/api/panitia/data.js';
import { onRequestPost as kirimAksiPanitia } from './functions/api/panitia/aksi.js';

function jawabGalat(pesan, status) {
    return Response.json(
        { galat: pesan },
        { status: status, headers: { 'Cache-Control': 'no-store' } }
    );
}

// Rute di bawah /api/panitia/ (sudah lolos pemeriksaan login).
async function jalankanRutePanitia(alamat, request, env, data) {
    const konteks = { request: request, env: env, data: data };

    if (alamat === '/api/panitia/data') {
        return request.method === 'GET'
            ? bacaDataPanitia(konteks)
            : jawabGalat('Metode tidak diizinkan.', 405);
    }

    if (alamat === '/api/panitia/aksi') {
        return request.method === 'POST'
            ? kirimAksiPanitia(konteks)
            : jawabGalat('Metode tidak diizinkan.', 405);
    }

    return jawabGalat('Alamat tidak ditemukan.', 404);
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const alamat = url.pathname.replace(/\/+$/, '') || '/';

        if (alamat === '/api/bagan') {
            return request.method === 'GET'
                ? bacaBaganPublik({ request: request, env: env })
                : jawabGalat('Metode tidak diizinkan.', 405);
        }

        if (alamat === '/api/daftar-tim') {
            return request.method === 'GET'
                ? bacaDaftarTimPublik({ request: request, env: env })
                : jawabGalat('Metode tidak diizinkan.', 405);
        }

        if (alamat === '/api/masuk') {
            return request.method === 'POST'
                ? masukPanitia({ request: request, env: env })
                : jawabGalat('Metode tidak diizinkan.', 405);
        }

        if (alamat === '/api/keluar') {
            return request.method === 'POST'
                ? keluarPanitia({ request: request, env: env })
                : jawabGalat('Metode tidak diizinkan.', 405);
        }

        if (alamat.startsWith('/api/panitia/')) {
            const data = {};
            const konteks = {
                request: request,
                env: env,
                data: data,
                next: function () {
                    return jalankanRutePanitia(alamat, request, env, data);
                }
            };

            return periksaLoginPanitia(konteks);
        }

        if (alamat.startsWith('/api/')) {
            return jawabGalat('Alamat tidak ditemukan.', 404);
        }

        // Cadangan: halaman biasa diserahkan ke file statis.
        return env.ASSETS.fetch(request);
    }
};
