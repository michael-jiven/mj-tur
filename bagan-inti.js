// ============================================================
// LOGIKA INTI BAGAN TURNAMEN
// File ini dipakai bersama oleh browser (bagan.html, panitia.html)
// dan oleh server Cloudflare (folder functions), jadi hanya berisi
// perhitungan murni tanpa akses ke halaman atau database.
// ============================================================

export const JUMLAH_TIM_MINIMAL = 7;
export const JUMLAH_TIM_MAKSIMAL = 32;
export const PANJANG_NAMA_TIM_MAKSIMAL = 30;

// Aturan bagan:
// - Semua pertandingan 2 tim, tanpa BYE.
// - Jika jumlah tim di suatu babak ganjil, tim yang tidak punya lawan
//   bermain di pertandingan penantang melawan salah satu tim yang kalah
//   di babak yang sama (dipilih panitia dari hasil undian).
// - Tim dikenali dengan nomor (1 sampai jumlah tim), nama diambil dari namaTim.


// ------------------------------------------------------------
// 1. DATA AWAL
// ------------------------------------------------------------

export function buatStateAwal(season, jumlahTim, waktuSekarang) {
    return {
        season: season,
        jumlahTim: jumlahTim,
        namaTim: [],
        hasil: {},
        lawanPenantang: {},
        juara3: null,
        diperbarui: waktuSekarang
    };
}

export function buatKunciKotak(babak, urutan) {
    return babak + '-' + urutan;
}

export function ambilNamaTim(state, timId) {
    const nama = state.namaTim[timId - 1];
    return nama ? nama : 'Tim ' + timId;
}

export function salinState(state) {
    return JSON.parse(JSON.stringify(state));
}


// ------------------------------------------------------------
// 2. STRUKTUR DAN PERHITUNGAN BAGAN
// ------------------------------------------------------------

export function hitungStrukturBagan(jumlahTim) {
    const struktur = [];
    let jumlahTersisa = jumlahTim;

    while (jumlahTersisa > 1) {
        const pertandinganBiasa = Math.floor(jumlahTersisa / 2);
        const adaPenantang = jumlahTersisa % 2 === 1;

        struktur.push({
            jumlahTim: jumlahTersisa,
            pertandinganBiasa: pertandinganBiasa,
            adaPenantang: adaPenantang
        });

        jumlahTersisa = pertandinganBiasa + (adaPenantang ? 1 : 0);
    }

    return struktur;
}

export function buatNamaBabak(indeksBabak, totalBabak) {
    const sisaBabak = totalBabak - 1 - indeksBabak;

    if (sisaBabak === 0) {
        return 'Final';
    }
    if (sisaBabak === 1) {
        return 'Semifinal';
    }
    return 'Babak ' + (indeksBabak + 1);
}

function buatKotak(state, babak, urutan, tipe, slot) {
    const slotBersih = slot.map(function (timId) {
        return timId === undefined ? null : timId;
    });
    const kunci = buatKunciKotak(babak, urutan);
    const bisaDimainkan = slotBersih[0] !== null && slotBersih[1] !== null;
    const hasilTersimpan = state.hasil[kunci];
    const pemenang = bisaDimainkan && slotBersih.includes(hasilTersimpan) ? hasilTersimpan : null;

    return {
        babak: babak,
        urutan: urutan,
        kunci: kunci,
        tipe: tipe,
        slot: slotBersih,
        bisaDimainkan: bisaDimainkan,
        pemenang: pemenang,
        opsiLawan: [],
        tujuan: 0
    };
}

// Menghitung seluruh bagan dari state: siapa saja di tiap kotak,
// siapa pemenangnya, dan siapa juara 1 dan 2.
// Hasil yang tidak lagi valid (misalnya pemenang diubah di babak awal)
// otomatis diabaikan.
export function hitungBagan(state) {
    const struktur = hitungStrukturBagan(state.jumlahTim);
    const semuaBabak = [];
    let peserta = [];

    for (let timId = 1; timId <= state.jumlahTim; timId++) {
        peserta.push(timId);
    }

    struktur.forEach(function (babak, indeksBabak) {
        const kotakBabak = [];
        const timKalah = [];

        for (let urutan = 0; urutan < babak.pertandinganBiasa; urutan++) {
            const slot = [peserta[2 * urutan], peserta[2 * urutan + 1]];
            const kotak = buatKotak(state, indeksBabak, urutan, 'biasa', slot);

            kotakBabak.push(kotak);

            if (kotak.pemenang !== null) {
                timKalah.push(kotak.pemenang === slot[0] ? slot[1] : slot[0]);
            }
        }

        if (babak.adaPenantang) {
            const lawanTersimpan = state.lawanPenantang[indeksBabak];
            const lawan = timKalah.includes(lawanTersimpan) ? lawanTersimpan : null;
            const slot = [peserta[peserta.length - 1], lawan];
            const kotak = buatKotak(state, indeksBabak, babak.pertandinganBiasa, 'penantang', slot);

            kotak.opsiLawan = timKalah;
            kotakBabak.push(kotak);
        }

        // Tujuan tiap kotak di babak berikutnya (urutan kotak di babak itu).
        const jumlahLolos = kotakBabak.length;
        const jumlahBiasaBerikutnya = Math.floor(jumlahLolos / 2);

        kotakBabak.forEach(function (kotak, indeks) {
            const terakhirDanGanjil = jumlahLolos % 2 === 1 && indeks === jumlahLolos - 1;
            kotak.tujuan = terakhirDanGanjil ? jumlahBiasaBerikutnya : Math.floor(indeks / 2);
        });

        semuaBabak.push({
            indeks: indeksBabak,
            nama: buatNamaBabak(indeksBabak, struktur.length),
            jumlahTim: babak.jumlahTim,
            adaPenantang: babak.adaPenantang,
            jumlahBiasa: babak.pertandinganBiasa,
            kotak: kotakBabak
        });

        peserta = kotakBabak.map(function (kotak) {
            return kotak.pemenang;
        });
    });

    const kotakFinal = semuaBabak[semuaBabak.length - 1].kotak[0];
    let juara1 = null;
    let juara2 = null;

    if (kotakFinal.pemenang !== null) {
        juara1 = kotakFinal.pemenang;
        juara2 = kotakFinal.slot[0] === juara1 ? kotakFinal.slot[1] : kotakFinal.slot[0];
    }

    return {
        babak: semuaBabak,
        juara1: juara1,
        juara2: juara2,
        selesai: juara1 !== null
    };
}

export function hitungJumlahHasil(state) {
    return Object.keys(state.hasil).length;
}


// ------------------------------------------------------------
// 3. PERUBAHAN DATA (selalu mengembalikan state baru)
// ------------------------------------------------------------

// Membuang hasil yang sudah tidak valid, sehingga data tersimpan selalu bersih.
export function rapikanState(state) {
    const bagan = hitungBagan(state);
    const hasilBaru = {};
    const lawanBaru = {};

    bagan.babak.forEach(function (babak) {
        babak.kotak.forEach(function (kotak) {
            if (kotak.pemenang !== null) {
                hasilBaru[kotak.kunci] = kotak.pemenang;
            }
            if (kotak.tipe === 'penantang' && kotak.slot[1] !== null) {
                lawanBaru[babak.indeks] = kotak.slot[1];
            }
        });
    });

    const stateBaru = salinState(state);
    stateBaru.hasil = hasilBaru;
    stateBaru.lawanPenantang = lawanBaru;
    return stateBaru;
}

function cariKotak(state, babak, urutan) {
    const bagan = hitungBagan(state);
    const dataBabak = bagan.babak[babak];

    if (!dataBabak || !dataBabak.kotak[urutan]) {
        throw new Error('Pertandingan tidak ditemukan.');
    }

    return dataBabak.kotak[urutan];
}

export function aturPemenang(state, babak, urutan, timId) {
    const kotak = cariKotak(state, babak, urutan);

    if (!kotak.bisaDimainkan) {
        throw new Error('Pertandingan ini belum punya dua tim.');
    }
    if (!kotak.slot.includes(timId)) {
        throw new Error('Tim itu tidak bermain di pertandingan ini.');
    }

    const stateBaru = salinState(state);
    stateBaru.hasil[kotak.kunci] = timId;
    return rapikanState(stateBaru);
}

export function batalkanPemenang(state, babak, urutan) {
    const kotak = cariKotak(state, babak, urutan);
    const stateBaru = salinState(state);

    delete stateBaru.hasil[kotak.kunci];
    return rapikanState(stateBaru);
}

export function aturLawanPenantang(state, babak, timId) {
    const bagan = hitungBagan(state);
    const dataBabak = bagan.babak[babak];

    if (!dataBabak || !dataBabak.adaPenantang) {
        throw new Error('Babak ini tidak punya pertandingan penantang.');
    }

    const kotakPenantang = dataBabak.kotak[dataBabak.kotak.length - 1];

    if (!kotakPenantang.opsiLawan.includes(timId)) {
        throw new Error('Tim itu belum kalah di babak ini.');
    }

    const stateBaru = salinState(state);
    stateBaru.lawanPenantang[babak] = timId;
    return rapikanState(stateBaru);
}

export function aturJuara3(state, timId) {
    const stateBaru = salinState(state);

    if (timId === null) {
        stateBaru.juara3 = null;
        return stateBaru;
    }
    if (!Number.isInteger(timId) || timId < 1 || timId > state.jumlahTim) {
        throw new Error('Tim juara 3 tidak valid.');
    }

    stateBaru.juara3 = timId;
    return stateBaru;
}

export function aturJumlahTim(state, jumlahTim) {
    if (!Number.isInteger(jumlahTim) || jumlahTim < JUMLAH_TIM_MINIMAL || jumlahTim > JUMLAH_TIM_MAKSIMAL) {
        throw new Error('Jumlah tim harus antara ' + JUMLAH_TIM_MINIMAL + ' dan ' + JUMLAH_TIM_MAKSIMAL + '.');
    }
    if (hitungJumlahHasil(state) > 0) {
        throw new Error('Jumlah tim tidak bisa diubah setelah ada hasil pertandingan. Reset dulu.');
    }

    const stateBaru = salinState(state);
    stateBaru.jumlahTim = jumlahTim;
    stateBaru.namaTim = stateBaru.namaTim.slice(0, jumlahTim);
    stateBaru.juara3 = null;
    stateBaru.lawanPenantang = {};
    return stateBaru;
}

export function aturNamaTim(state, daftarNama) {
    if (!Array.isArray(daftarNama)) {
        throw new Error('Daftar nama tim tidak valid.');
    }

    const namaBersih = daftarNama
        .slice(0, state.jumlahTim)
        .map(function (nama) {
            return String(nama).trim().slice(0, PANJANG_NAMA_TIM_MAKSIMAL);
        });

    const stateBaru = salinState(state);
    stateBaru.namaTim = namaBersih;
    return stateBaru;
}

export function aturSeason(state, season) {
    if (!Number.isInteger(season) || season < 1 || season > 999) {
        throw new Error('Nomor season tidak valid.');
    }

    const stateBaru = salinState(state);
    stateBaru.season = season;
    return stateBaru;
}


// ------------------------------------------------------------
// 4. RINGKASAN, ARSIP, DAN RESET
// ------------------------------------------------------------

export function adaDataSeason(state) {
    const adaNama = state.namaTim.some(function (nama) {
        return nama !== '';
    });
    return adaNama || hitungJumlahHasil(state) > 0 || state.juara3 !== null;
}

export function buatArsip(state, waktuSekarang) {
    const bagan = hitungBagan(state);

    function namaAtauNull(timId) {
        return timId === null ? null : ambilNamaTim(state, timId);
    }

    return {
        season: state.season,
        jumlahTim: state.jumlahTim,
        juara1: namaAtauNull(bagan.juara1),
        juara2: namaAtauNull(bagan.juara2),
        juara3: namaAtauNull(state.juara3),
        selesai: bagan.selesai,
        disimpan: waktuSekarang,
        state: salinState(state)
    };
}

// Season berikutnya: nomor season naik 1, jumlah tim dipertahankan,
// nama tim dan semua hasil dikosongkan.
export function resetSeason(state, waktuSekarang) {
    return buatStateAwal(state.season + 1, state.jumlahTim, waktuSekarang);
}
