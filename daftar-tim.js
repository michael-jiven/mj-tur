// ============================================================
// DAFTAR TIM PENDAFTAR
// Fungsi murni untuk mengelola daftar tim yang mendaftar di satu season:
// menambah, mengubah, menandai lunas atau booking, dan menghapus.
// Dipakai oleh server (functions) dan oleh pratinjau.
// ============================================================

export const JUMLAH_TIM_DAFTAR_MAKSIMAL = 64;
export const PANJANG_NAMA_MAKSIMAL = 30;
export const PANJANG_NOMOR_MAKSIMAL = 20;
export const STATUS_BOOKING = 'booking';
export const STATUS_LUNAS = 'lunas';

export function bersihkanNama(teks) {
    const asli = teks === undefined || teks === null ? '' : String(teks);
    return asli.replace(/\s+/g, ' ').trim().slice(0, PANJANG_NAMA_MAKSIMAL);
}

// Nomor kapten hanya boleh berisi angka, tanda +, spasi, dan tanda hubung.
export function bersihkanNomor(teks) {
    const asli = teks === undefined || teks === null ? '' : String(teks);
    return asli.replace(/[^0-9+\-\s]/g, '').replace(/\s+/g, ' ').trim().slice(0, PANJANG_NOMOR_MAKSIMAL);
}

function periksaStatus(status) {
    if (status !== STATUS_BOOKING && status !== STATUS_LUNAS) {
        throw new Error('Status harus booking atau lunas.');
    }
    return status;
}

function cariIndeksTim(daftar, id) {
    const indeks = daftar.findIndex(function (tim) {
        return tim.id === id;
    });

    if (indeks === -1) {
        throw new Error('Tim tidak ditemukan.');
    }

    return indeks;
}

function bersihkanDataTim(data) {
    const nama = bersihkanNama(data.nama);

    if (nama === '') {
        throw new Error('Nama tim wajib diisi.');
    }

    return {
        nama: nama,
        noKapten1: bersihkanNomor(data.noKapten1),
        noKapten2: bersihkanNomor(data.noKapten2)
    };
}

export function tambahTim(daftar, data, waktuSekarang) {
    if (daftar.length >= JUMLAH_TIM_DAFTAR_MAKSIMAL) {
        throw new Error('Daftar tim sudah penuh (' + JUMLAH_TIM_DAFTAR_MAKSIMAL + ' tim).');
    }

    const dataBersih = bersihkanDataTim(data);
    const status = data.status === undefined ? STATUS_BOOKING : periksaStatus(data.status);
    const idTerbesar = daftar.reduce(function (terbesar, tim) {
        return Math.max(terbesar, tim.id);
    }, 0);

    return daftar.concat([{
        id: idTerbesar + 1,
        nama: dataBersih.nama,
        noKapten1: dataBersih.noKapten1,
        noKapten2: dataBersih.noKapten2,
        status: status,
        dibuat: waktuSekarang
    }]);
}

export function ubahTim(daftar, id, data) {
    const indeks = cariIndeksTim(daftar, id);
    const dataBersih = bersihkanDataTim(data);

    return daftar.map(function (tim, posisi) {
        return posisi === indeks ? Object.assign({}, tim, dataBersih) : tim;
    });
}

export function aturStatusTim(daftar, id, status) {
    const indeks = cariIndeksTim(daftar, id);
    const statusSah = periksaStatus(status);

    return daftar.map(function (tim, posisi) {
        return posisi === indeks ? Object.assign({}, tim, { status: statusSah }) : tim;
    });
}

export function hapusTim(daftar, id) {
    const indeks = cariIndeksTim(daftar, id);

    return daftar.filter(function (tim, posisi) {
        return posisi !== indeks;
    });
}

export function ambilNamaTimLunas(daftar) {
    return daftar
        .filter(function (tim) {
            return tim.status === STATUS_LUNAS;
        })
        .map(function (tim) {
            return tim.nama;
        });
}

export function hitungRingkasan(daftar) {
    const lunas = ambilNamaTimLunas(daftar).length;

    return {
        total: daftar.length,
        lunas: lunas,
        booking: daftar.length - lunas
    };
}

// Mengubah nomor kapten (08..., +62..., atau 62...) menjadi tautan chat WhatsApp.
// Mengembalikan null jika nomor tidak masuk akal.
export function buatTautanWhatsapp(nomor) {
    const angka = String(nomor === undefined || nomor === null ? '' : nomor).replace(/[^0-9]/g, '');
    let nomorInternasional = angka;

    if (angka.startsWith('0')) {
        nomorInternasional = '62' + angka.slice(1);
    } else if (angka.startsWith('8')) {
        nomorInternasional = '62' + angka;
    }

    if (nomorInternasional.length < 10 || nomorInternasional.length > 15) {
        return null;
    }

    return 'https://wa.me/' + nomorInternasional;
}
