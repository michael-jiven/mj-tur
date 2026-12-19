// GET /api/bagan : data bagan untuk halaman publik (hanya baca).

import { bacaKondisi } from '../_lib/penyimpanan.js';

export async function onRequestGet(context) {
    try {
        const kondisi = await bacaKondisi(context.env.DB);

        return Response.json(
            { state: kondisi.state },
            { headers: { 'Cache-Control': 'no-store' } }
        );
    } catch (galat) {
        return Response.json(
            { galat: 'Data bagan belum bisa dimuat.' },
            { status: 500, headers: { 'Cache-Control': 'no-store' } }
        );
    }
}
