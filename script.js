// ============================================================
// 1. DATA POSTER
// ============================================================

// Season VANGUARD yang sedang dibuka/berjalan (cadangan).
// Normalnya nomor season mengikuti data dari panitia (naik otomatis saat reset).
// Angka ini hanya dipakai jika server tidak bisa dihubungi.
// Poster season ini tampil di beranda dengan efek neon.
const SEASON_VANGUARD_AKTIF = 1;

// Poster VANGUARD (dipakai di halaman Sejarah dan di beranda).
// Cara menambah poster: unggah gambar ke folder img/vanguard/,
// lalu tambahkan atau aktifkan baris season yang sesuai.
// Season yang belum punya baris tampil sebagai "Segera diumumkan".
const POSTER_VANGUARD_SEJARAH = {
    1: 'img/vanguard/s1.jpg',
    2: 'img/vanguard/s2.jpg',
    3: 'img/vanguard/s3.jpg',
    4: 'img/vanguard/s4.jpg',
    5: 'img/vanguard/s5.jpg',
    6: 'img/vanguard/s6.jpg',
    7: 'img/vanguard/s7.jpg',
    8: 'img/vanguard/s8.jpg',
    9: 'img/vanguard/s9.jpg',
    10: 'img/vanguard/s10.jpg',
    11 : 'img/vanguard/s11.jpg',
    12 : 'img/vanguard/s12.jpg',
    13 : 'img/vanguard/s13.jpg',
    14 : 'img/vanguard/s14.jpg',
    15 : 'img/vanguard/s15.jpg',
    16 : 'img/vanguard/s16.jpg',
    17 : 'img/vanguard/s17.jpg',
};

// Poster arsip MJ TUR lama (Season 1 sampai 15).
// Season 2 dan 12 tidak punya poster, jadi tampil "Poster tidak tersedia".
const POSTER_ARSIP_SEJARAH = {
    1: 'img/arsip/s1.jpg',
    3: 'img/arsip/s3.jpg',
    4: 'img/arsip/s4.jpg',
    5: 'img/arsip/s5.jpg',
    6: 'img/arsip/s6.jpg',
    7: 'img/arsip/s7.jpg',
    8: 'img/arsip/s8.jpg',
    9: 'img/arsip/s9.jpg',
    10: 'img/arsip/s10.jpg',
    11: 'img/arsip/s11.jpg',
    13: 'img/arsip/s13.jpg',
    14: 'img/arsip/s14.jpg',
    15: 'img/arsip/s15.jpg',
};


// Sertifikat pemenang VANGUARD.
// Juara 1 sampai 3 dijadikan satu gambar (grid dari Picsart) untuk tiap season.
// Cara menambah: unggah gambar ke folder img/winner/,
// lalu hapus tanda // di depan baris season yang sesuai.
// Season yang belum punya baris tampil sebagai "Sertifikat belum tersedia".
// Jika nanti ada season lebih dari 10, cukup tambahkan barisnya (contoh 11: ...).
const SERTIFIKAT_VANGUARD_WINNER = {
    // 1: 'img/winner/s1.jpg',
    // 2: 'img/winner/s2.jpg',
    // 3: 'img/winner/s3.jpg',
    // 4: 'img/winner/s4.jpg',
    // 5: 'img/winner/s5.jpg',
    // 6: 'img/winner/s6.jpg',
    // 7: 'img/winner/s7.jpg',
    // 8: 'img/winner/s8.jpg',
    // 9: 'img/winner/s9.jpg',
    // 10: 'img/winner/s10.jpg'
};

// Jumlah season yang selalu ditampilkan (kosong jika belum ada sertifikat).
const JUMLAH_SEASON_WINNER_MINIMAL = 17;

// ============================================================
// 2. DATA JADWAL, TIM, DAN PENDAFTARAN
// ============================================================

// Jadwal turnamen mingguan (setiap Sabtu pukul 20.00 WIB).
const JADWAL_VANGUARD = [
    {
        nama: 'VANGUARD Season 1',
        tanggal: 'Sabtu, 2 Jan 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 2',
        tanggal: 'Sabtu, 9 Jan 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 3',
        tanggal: 'Sabtu, 16 Jan 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 4',
        tanggal: 'Sabtu, 23 Jan 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 5',
        tanggal: 'Sabtu, 30 Jan 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 6',
        tanggal: 'Sabtu, 13 Feb 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 7',
        tanggal: 'Sabtu, 20 Feb 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 8',
        tanggal: 'Sabtu, 27 Feb 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 9',
        tanggal: 'Sabtu, 6 Mar 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 10',
        tanggal: 'Sabtu, 20 Mar 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 11',
        tanggal: 'Sabtu, 27 Maret 2027',
        jam : '20.00'
    },
    {
        nama: 'VANGUARD Season 12',
        tanggal: 'Sabtu, 3 April 2027',
        jam : '20.00'
    },
    {
        nama: 'VANGUARD Season 13',
        tanggal: 'Sabtu, 10 April 2027',
        jam : '20.00'
    },
    {
        nama: 'VANGUARD Season 14',
        tanggal: 'Sabtu, 17 April 2027',
        jam : '20.00'
    },
    {
        nama: 'VANGUARD Season 15',
        tanggal: 'Sabtu, 24 April 2027',
        jam : '20.00'
    },
    {
        nama: 'VANGUARD Season 16',
        tanggal: 'Sabtu, 1 Mei 2027',
        jam : '20.00'
    },
    {
        nama: 'VANGUARD Season 17',
        tanggal: 'Sabtu, 8 Mei 2027',
        jam : '20.00'
    }
];

// Nomor WhatsApp panitia (format internasional tanpa tanda +).
const NOMOR_WA_PANITIA = '62881012522177';

const PESAN_WA_SOLO = [
    '*Untuk pembayaran, ketik QRIS*',
    '',
    'NICKNAME ML : ',
    'NO WA ANDA : ',
    'ROLE ANDA (Maks. 2) : ',
    '',
    '',
    'ATURAN FORMAT : ',
    '1. Ketik "QRIS" untuk pembayaran.',
    '3. Data pemain, wajib nickname ML (jangan ID). ',
    '5. Langsung masuk grup ketika sudah membayar (telat masuk grup adalah konsekuensi anda sendiri). untuk yang solo'
].join('\n');

const PESAN_WA_TIM = [
    '*Untuk pembayaran, ketik QRIS*',
    '',
    'NAMA TIM : ',
    'NO KAPTEN 1 : wa.me/+62',
    'NO KAPTEN 2 : wa.me/+62',
    'PLAYER 1 : ',
    'PLAYER 2 : ',
    'PLAYER 3 : ',
    'PLAYER 4 : ',
    'PLAYER 5 : ',
    '',
    'CADANGAN 1 : ',
    'CADANGAN 2 : ',
    '',
    '',
    'ATURAN FORMAT : ',
    '1. Ketik "QRIS" untuk pembayaran.',
    '2. Nomor kapten 1 dan 2 wajib diisi. ',
    '3. Data pemain, wajib nickname ML (jangan ID), salin di game! ',
    '4. Cadangan opsional, bisa daftar tanpa cadangan',
    '5. Langsung masuk grup ketika sudah membayar (telat masuk grup adalah konsekuensi anda sendiri).'
].join('\n');


// Pesan siap pakai untuk kapten yang mengirim hasil match ke panitia.
const PESAN_WA_HASIL = [
    '*HASIL MATCH VANGUARD*',
    '',
    'SEASON : ',
    'BABAK : ',
    'TIM 1 : ',
    'TIM 2 : ',
    'PEMENANG : ',
    '',
    'Screenshot hasil match saya lampirkan.'
].join('\n');

// ============================================================
// 3. FUNGSI BANTU
// ============================================================

function buatLinkWhatsapp(pesan) {
    return 'https://wa.me/' + NOMOR_WA_PANITIA + '?text=' + encodeURIComponent(pesan);
}

// Buka poster dalam ukuran besar. Ketuk lagi untuk menutup.
function perbesarPoster(alamatGambar) {
    const lapisan = document.createElement('div');
    lapisan.className = 'zm';
    lapisan.innerHTML = '<img src="' + alamatGambar + '" alt="">';
    lapisan.onclick = function () {
        lapisan.remove();
    };
    document.body.appendChild(lapisan);
}

// Satu poster dengan label di bawahnya.
function buatKartuPoster(alamatGambar, teksAlternatif, label) {
    return `
        <div class="pw">
            <img class="pi" src="${alamatGambar}" alt="${teksAlternatif}" loading="lazy" onclick="perbesarPoster(this.src)">
            <div class="pl">${label}</div>
        </div>
    `;
}


// ============================================================
// 4. ISI TIAP HALAMAN
// ============================================================

// index.html (beranda) : poster turnamen yang sedang berjalan (efek neon)
function tampilkanPosterBeranda(season) {
    const posterAktif = POSTER_VANGUARD_SEJARAH[season];
    const wadahPoster = document.getElementById('poster-beranda');

    if (!wadahPoster) {
        return;
    }

    if (posterAktif) {
        wadahPoster.innerHTML = `
            <img src="${posterAktif}" alt="VANGUARD Season ${season}" onclick="perbesarPoster(this.src)">
        `;
    } else {
        wadahPoster.innerHTML = `
            <div class="nph">
                VANGUARD
                <span>Season ${season}</span>
                <small>Poster segera diumumkan</small>
            </div>
        `;
    }
}

// Mengambil nomor season yang sedang berjalan dari data panitia.
async function ambilSeasonAktifDariServer() {
    try {
        const respons = await fetch('/api/bagan', { cache: 'no-store' });

        if (!respons.ok) {
            return SEASON_VANGUARD_AKTIF;
        }

        const data = await respons.json();
        return Number(data.state.season) || SEASON_VANGUARD_AKTIF;
    } catch (galat) {
        return SEASON_VANGUARD_AKTIF;
    }
}

function isiPosterBeranda() {
    tampilkanPosterBeranda(SEASON_VANGUARD_AKTIF);

    ambilSeasonAktifDariServer().then(function (season) {
        if (season !== SEASON_VANGUARD_AKTIF) {
            tampilkanPosterBeranda(season);
        }
    });
}

// daftar.html : tombol Tim dan Solo membuka WhatsApp dengan pesan siap pakai
function isiTombolDaftar() {
    document.getElementById('tombol-daftar-tim').href = buatLinkWhatsapp(PESAN_WA_TIM);
    document.getElementById('tombol-daftar-solo').href = buatLinkWhatsapp(PESAN_WA_SOLO);
}

// jadwal.html : jadwal turnamen mingguan
function isiJadwal() {
    const barisJadwal = JADWAL_VANGUARD.map(function (jadwal) {
        return `
            <div class="li">
                <div>
                    <b>${jadwal.nama}</b><br>
                    <span class="tgl">${jadwal.tanggal}</span>
                </div>
                <b>${jadwal.jam} WIB</b>
            </div>
        `;
    }).join('');

    document.getElementById('daftar-jadwal').innerHTML = barisJadwal;
}

// bagan.html : tombol kirim hasil match ke panitia lewat WhatsApp
function isiTombolKirimHasil() {
    const tombol = document.getElementById('tombol-kirim-hasil');

    if (tombol) {
        tombol.href = buatLinkWhatsapp(PESAN_WA_HASIL);
    }
}

// winner.html : kumpulan sertifikat pemenang tiap season VANGUARD
function isiHalamanWinner() {
    const nomorSeasonTertinggi = Math.max(
        JUMLAH_SEASON_WINNER_MINIMAL,
        ...Object.keys(SERTIFIKAT_VANGUARD_WINNER).map(Number)
    );
    let kartuSertifikat = '';

    for (let season = 1; season <= nomorSeasonTertinggi; season++) {
        const sertifikat = SERTIFIKAT_VANGUARD_WINNER[season];
        const label = 'VANGUARD Season ' + season;

        if (sertifikat) {
            kartuSertifikat += buatKartuPoster(sertifikat, 'Sertifikat ' + label, label);
        } else {
            kartuSertifikat += `
                <div class="pw">
                    <div class="p miss kosong">Sertifikat belum tersedia</div>
                    <div class="pl">${label}</div>
                </div>
            `;
        }
    }

    document.getElementById('daftar-sertifikat').innerHTML = kartuSertifikat;
}


// sejarah.html : arsip poster lama dan poster VANGUARD
// 15 ganti menjadi sesuai 15 + turnamen vanguard yang sudah dilaksanakan
function isiHalamanSejarah() {
    let kartuArsip = '';
    for (let season = 1; season <= 15; season++) {
        const poster = POSTER_ARSIP_SEJARAH[season];

        if (poster) {
            kartuArsip += buatKartuPoster(poster, 'Season ' + season, 'Season ' + season);
        } else {
            kartuArsip += `
                <div class="pw">
                    <div class="p miss">Poster tidak tersedia</div>
                    <div class="pl">Season ${season}</div>
                </div>
            `;
        }
    }

    let kartuVanguard = '';
    for (let season = 1; season <= 17; season++) {
        const poster = POSTER_VANGUARD_SEJARAH[season];

        if (poster) {
            kartuVanguard += buatKartuPoster(poster, 'VANGUARD Season ' + season, 'VANGUARD Season ' + season);
        } else {
            kartuVanguard += `
                <div class="pw">
                    <div class="p next">
                        VANGUARD
                        <span>Season ${season}</span>
                        <small>Segera diumumkan</small>
                    </div>
                </div>
            `;
        }
    }

    document.getElementById('poster-arsip').innerHTML = kartuArsip;
    document.getElementById('poster-vanguard').innerHTML = kartuVanguard;
}


// ============================================================
// 5. MENJALANKAN HALAMAN
// ============================================================

// Setiap file HTML punya atribut data-halaman di tag <body>.
// Nilainya menentukan fungsi mana yang dijalankan.
const ISI_HALAMAN = {
    beranda: isiPosterBeranda,
    daftar: isiTombolDaftar,
    jadwal: isiJadwal,
    bagan: isiTombolKirimHasil,
    sejarah: isiHalamanSejarah,
    winner: isiHalamanWinner
};

function jalankanHalaman(namaHalaman) {
    const isiHalaman = ISI_HALAMAN[namaHalaman];

    if (isiHalaman) {
        isiHalaman();
    }
}

jalankanHalaman(document.body.dataset.halaman);
