// ============================================================
// AKSI PANITIA
// Fungsi murni: menerima kondisi sekarang dan satu perintah,
// lalu mengembalikan kondisi baru (atau melempar galat berisi
// pesan yang aman ditampilkan ke panitia).
//
// kondisi = {
//     state: data season yang sedang berjalan,
//     arsip: daftar hasil season-season sebelumnya,
//     cadangan: salinan sebelum reset terakhir (untuk batalkan reset)
// }
// ============================================================

import {
    aturJumlahTim,
    aturJuara3,
    aturLawanPenantang,
    aturNamaTim,
    aturPemenang,
    aturSeason,
    adaDataSeason,
    batalkanPemenang,
    buatArsip,
    buatStateAwal,
    resetSeason
} from '../../bagan-inti.js';

const JUMLAH_ARSIP_MAKSIMAL = 50;
const KATA_KONFIRMASI_RESET = 'RESET';

export function buatKondisiAwal(waktuSekarang) {
    return {
        state: buatStateAwal(1, 24, waktuSekarang),
        arsip: [],
        cadangan: null
    };
}

function salinKondisi(kondisi) {
    return JSON.parse(JSON.stringify(kondisi));
}

function wajibBilanganBulat(nilai, namaBidang) {
    if (!Number.isInteger(nilai)) {
        throw new Error('Data ' + namaBidang + ' tidak valid.');
    }
    return nilai;
}

export function terapkanAksi(kondisiSekarang, permintaan, waktuSekarang) {
    const kondisi = salinKondisi(kondisiSekarang);
    const state = kondisi.state;

    switch (permintaan.aksi) {
        case 'atur-jumlah-tim':
            kondisi.state = aturJumlahTim(state, wajibBilanganBulat(permintaan.jumlahTim, 'jumlah tim'));
            break;

        case 'atur-nama-tim':
            kondisi.state = aturNamaTim(state, permintaan.namaTim);
            break;

        case 'set-pemenang':
            kondisi.state = aturPemenang(
                state,
                wajibBilanganBulat(permintaan.babak, 'babak'),
                wajibBilanganBulat(permintaan.urutan, 'urutan'),
                wajibBilanganBulat(permintaan.timId, 'tim')
            );
            break;

        case 'batalkan-pemenang':
            kondisi.state = batalkanPemenang(
                state,
                wajibBilanganBulat(permintaan.babak, 'babak'),
                wajibBilanganBulat(permintaan.urutan, 'urutan')
            );
            break;

        case 'set-lawan-penantang':
            kondisi.state = aturLawanPenantang(
                state,
                wajibBilanganBulat(permintaan.babak, 'babak'),
                wajibBilanganBulat(permintaan.timId, 'tim')
            );
            break;

        case 'set-juara3':
            kondisi.state = aturJuara3(
                state,
                permintaan.timId === null ? null : wajibBilanganBulat(permintaan.timId, 'tim')
            );
            break;

        case 'atur-season':
            kondisi.state = aturSeason(state, wajibBilanganBulat(permintaan.season, 'season'));
            break;

        case 'reset':
            if (permintaan.konfirmasi !== KATA_KONFIRMASI_RESET) {
                throw new Error('Ketik ' + KATA_KONFIRMASI_RESET + ' untuk melakukan reset.');
            }
            kondisi.cadangan = {
                state: salinKondisi({ x: state }).x,
                arsip: salinKondisi({ x: kondisiSekarang.arsip }).x
            };
            if (adaDataSeason(state)) {
                kondisi.arsip.push(buatArsip(state, waktuSekarang));
                kondisi.arsip = kondisi.arsip.slice(-JUMLAH_ARSIP_MAKSIMAL);
            }
            kondisi.state = resetSeason(state, waktuSekarang);
            break;

        case 'batalkan-reset':
            if (!kondisi.cadangan) {
                throw new Error('Tidak ada reset yang bisa dibatalkan.');
            }
            kondisi.state = kondisi.cadangan.state;
            kondisi.arsip = kondisi.cadangan.arsip;
            kondisi.cadangan = null;
            break;

        default:
            throw new Error('Perintah tidak dikenal.');
    }

    kondisi.state.diperbarui = waktuSekarang;
    return kondisi;
}
