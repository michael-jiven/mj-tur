// Semua alamat di /api/panitia/* wajib login lewat Cloudflare Access.

import { verifikasiAkses } from '../../_lib/akses.js';

export async function onRequest(context) {
    try {
        const pengguna = await verifikasiAkses(context.request, context.env);
        context.data.email = pengguna.email;
    } catch (galat) {
        return Response.json(
            { galat: galat.message },
            { status: 401, headers: { 'Cache-Control': 'no-store' } }
        );
    }

    return context.next();
}
