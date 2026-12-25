// ============================================================
// AKSI PANITIA
// Fungsi murni: menerima kondisi sekarang dan satu perintah,
// lalu mengembalikan kondisi baru (atau melempar galat berisi
// pesan yang aman ditampilkan ke panitia).
//
// kondisi = {
//     state: data season yang sedang berjalan,
//     daftarTim: tim yang mendaftar di season ini,
//     arsip: daftar hasil season-season sebelumnya,
//     cadangan: salinan sebelum reset terakhir (untuk batalkan reset)
// }
// ============================================================

import {
    JUMLAH_TIM_MAKSIMAL,
    JUMLAH_TIM_MINIMAL,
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
import {
    aturStatusTim,
    ambilNamaTimLunas,
    hapusTim,
    tambahTim,
    ubahTim
} from '../../daftar-tim.js';

const JUMLAH_ARSIP_MAKSIMAL = 50;
const KATA_KONFIRMASI_RESET = 'RESET';

export function buatKondisiAwal(waktuSekarang) {
    return {
        state: buatStateAwal(1, 24, waktuSekarang),
        daftarTim: [],
        arsip: [],
        cadangan: null
    };
}

// Melengkapi data lama yang tersimpan sebelum fitur daftar tim ada.
export function normalisasiKondisi(kondisi) {
    return Object.assign({}, kondisi, {
        daftarTim: Array.isArray(kondisi.daftarTim) ? kondisi.daftarTim : [],
        arsip: Array.isArray(kondisi.arsip) ? kondisi.arsip : [],
        cadangan: kondisi.cadangan ? kondisi.cadangan : null
    });
}

function salin(nilai) {
    return JSON.parse(JSON.stringify(nilai));
}

function wajibBilanganBulat(nilai, namaBidang) {
    if (!Number.isInteger(nilai)) {
        throw new Error('Data ' + namaBidang + ' tidak valid.');
    }
    return nilai;
}

function wajibTeks(nilai, namaBidang) {
    if (typeof nilai !== 'string') {
        throw new Error('Data ' + namaBidang + ' tidak valid.');
    }
    return nilai;
}

function ambilDataTim(permintaan) {
    return {
        nama: wajibTeks(permintaan.nama, 'nama tim'),
        noKapten1: permintaan.noKapten1 === undefined ? '' : wajibTeks(permintaan.noKapten1, 'nomor kapten 1'),
        noKapten2: permintaan.noKapten2 === undefined ? '' : wajibTeks(permintaan.noKapten2, 'nomor kapten 2'),
        status: permintaan.status
    };
}

export function terapkanAksi(kondisiSekarang, permintaan, waktuSekarang) {
    const kondisi = salin(normalisasiKondisi(kondisiSekarang));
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

        case 'tambah-tim':
            kondisi.daftarTim = tambahTim(kondisi.daftarTim, ambilDataTim(permintaan), waktuSekarang);
            break;

        case 'ubah-tim':
            kondisi.daftarTim = ubahTim(
                kondisi.daftarTim,
                wajibBilanganBulat(permintaan.id, 'tim'),
                ambilDataTim(permintaan)
            );
            break;

        case 'atur-status-tim':
            kondisi.daftarTim = aturStatusTim(
                kondisi.daftarTim,
                wajibBilanganBulat(permintaan.id, 'tim'),
                permintaan.status
            );
            break;

        case 'hapus-tim':
            kondisi.daftarTim = hapusTim(kondisi.daftarTim, wajibBilanganBulat(permintaan.id, 'tim'));
            break;

        case 'isi-tim-dari-daftar': {
            const namaLunas = ambilNamaTimLunas(kondisi.daftarTim);

            if (namaLunas.length < JUMLAH_TIM_MINIMAL || namaLunas.length > JUMLAH_TIM_MAKSIMAL) {
                throw new Error('Tim yang lunas ada ' + namaLunas.length + '. Bagan butuh ' + JUMLAH_TIM_MINIMAL + ' sampai ' + JUMLAH_TIM_MAKSIMAL + ' tim.');
            }

            kondisi.state = aturNamaTim(aturJumlahTim(state, namaLunas.length), namaLunas);
            break;
        }

        case 'atur-season':
            kondisi.state = aturSeason(state, wajibBilanganBulat(permintaan.season, 'season'));
            break;

        case 'reset':
            if (permintaan.konfirmasi !== KATA_KONFIRMASI_RESET) {
                throw new Error('Ketik ' + KATA_KONFIRMASI_RESET + ' untuk melakukan reset.');
            }
            kondisi.cadangan = {
                state: salin(state),
                arsip: salin(kondisi.arsip),
                daftarTim: salin(kondisi.daftarTim)
            };
            if (adaDataSeason(state) || kondisi.daftarTim.length > 0) {
                const arsipBaru = buatArsip(state, waktuSekarang);
                arsipBaru.daftarTim = salin(kondisi.daftarTim);
                kondisi.arsip.push(arsipBaru);
                kondisi.arsip = kondisi.arsip.slice(-JUMLAH_ARSIP_MAKSIMAL);
            }
            kondisi.state = resetSeason(state, waktuSekarang);
            kondisi.daftarTim = [];
            break;

        case 'batalkan-reset':
            if (!kondisi.cadangan) {
                throw new Error('Tidak ada reset yang bisa dibatalkan.');
            }
            kondisi.state = kondisi.cadangan.state;
            kondisi.arsip = kondisi.cadangan.arsip;
            kondisi.daftarTim = Array.isArray(kondisi.cadangan.daftarTim) ? kondisi.cadangan.daftarTim : [];
            kondisi.cadangan = null;
            break;

        default:
            throw new Error('Perintah tidak dikenal.');
    }

    kondisi.state.diperbarui = waktuSekarang;
    return kondisi;
}
