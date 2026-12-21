// POST /api/keluar : mengakhiri sesi panitia (menghapus cookie).

import { buatCookieHapus, periksaAsalPermintaan } from '../_lib/akses.js';

export async function onRequestPost(context) {
    try {
        periksaAsalPermintaan(context.request);
    } catch (galat) {
        return Response.json({ galat: galat.message }, { status: 403 });
    }

    return Response.json(
        { ok: true },
        { headers: { 'Set-Cookie': buatCookieHapus(), 'Cache-Control': 'no-store' } }
    );
}
