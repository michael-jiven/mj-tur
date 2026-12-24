// GET /api/panitia/data : data lengkap untuk halaman panitia.

import { bacaKondisi } from '../../_lib/penyimpanan.js';

export async function onRequestGet(context) {
    const kondisi = await bacaKondisi(context.env.DB);

    return Response.json(
        {
            pengguna: context.data.pengguna,
            state: kondisi.state,
            daftarTim: kondisi.daftarTim,
            arsip: kondisi.arsip,
            adaCadangan: kondisi.cadangan !== null
        },
        { headers: { 'Cache-Control': 'no-store' } }
    );
}
