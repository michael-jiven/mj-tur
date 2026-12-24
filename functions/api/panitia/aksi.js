// POST /api/panitia/aksi : menjalankan satu perintah panitia.

import { terapkanAksi } from '../../_lib/aksi.js';
import { bacaKondisi, simpanKondisi } from '../../_lib/penyimpanan.js';

export async function onRequestPost(context) {
    let permintaan;

    try {
        permintaan = await context.request.json();
    } catch (galat) {
        return Response.json({ galat: 'Data yang dikirim tidak valid.' }, { status: 400 });
    }

    try {
        const kondisiSekarang = await bacaKondisi(context.env.DB);
        const kondisiBaru = terapkanAksi(kondisiSekarang, permintaan, Date.now());

        await simpanKondisi(context.env.DB, kondisiBaru);

        return Response.json(
            {
                pengguna: context.data.pengguna,
                state: kondisiBaru.state,
                daftarTim: kondisiBaru.daftarTim,
                arsip: kondisiBaru.arsip,
                adaCadangan: kondisiBaru.cadangan !== null
            },
            { headers: { 'Cache-Control': 'no-store' } }
        );
    } catch (galat) {
        return Response.json({ galat: galat.message }, { status: 400 });
    }
}
