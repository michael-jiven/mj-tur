// Semua alamat di /api/panitia/* wajib login (cookie sesi dari /api/masuk).

import { periksaAsalPermintaan, verifikasiSesi } from '../../_lib/akses.js';

export async function onRequest(context) {
    try {
        periksaAsalPermintaan(context.request);

        const pengguna = await verifikasiSesi(context.request, context.env);
        context.data.pengguna = pengguna.pengguna;
    } catch (galat) {
        return Response.json(
            { galat: galat.message },
            { status: galat.status || 401, headers: { 'Cache-Control': 'no-store' } }
        );
    }

    return context.next();
}
