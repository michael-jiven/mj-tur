// GET /api/daftar-tim : daftar tim pendaftar untuk halaman List Tim (hanya baca).
// Id internal tidak ikut dikirim.

import { bacaKondisi } from '../_lib/penyimpanan.js';

export async function onRequestGet(context) {
    try {
        const kondisi = await bacaKondisi(context.env.DB);

        return Response.json(
            {
                season: kondisi.state.season,
                daftarTim: kondisi.daftarTim.map(function (tim) {
                    return {
                        nama: tim.nama,
                        noKapten1: tim.noKapten1,
                        noKapten2: tim.noKapten2,
                        status: tim.status
                    };
                })
            },
            { headers: { 'Cache-Control': 'no-store' } }
        );
    } catch (galat) {
        return Response.json(
            { galat: 'Daftar tim belum bisa dimuat.' },
            { status: 500, headers: { 'Cache-Control': 'no-store' } }
        );
    }
}
