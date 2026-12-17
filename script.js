// ============================================================
// 1. DATA POSTER
// ============================================================

// Season VANGUARD yang sedang dibuka/berjalan.
// Poster season ini tampil di beranda dengan efek neon.
const SEASON_VANGUARD_AKTIF = 1;

// Poster VANGUARD (dipakai di halaman Sejarah dan di beranda).
// Cara menambah poster: unggah gambar ke folder img/vanguard/,
// lalu tambahkan atau aktifkan baris season yang sesuai.
// Season yang belum punya baris tampil sebagai "Segera diumumkan".
const POSTER_VANGUARD_SEJARAH = {
    1: 'img/vanguard/s1.png',
    2: 'img/vanguard/s2.png',
    3: 'img/vanguard/s3.png',
    4: 'img/vanguard/s4.png',
    5: 'img/vanguard/s5.png',
    6: 'img/vanguard/s6.png',
    7: 'img/vanguard/s7.png',
    8: 'img/vanguard/s8.png',
    9: 'img/vanguard/s9.png',
    10: 'img/vanguard/s10.png'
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
    15: 'img/arsip/s15.jpg'
};


// ============================================================
// 2. DATA JADWAL, TIM, DAN PENDAFTARAN
// ============================================================

// Jadwal turnamen mingguan (setiap Sabtu pukul 20.00 WIB).
const JADWAL_VANGUARD = [
    {
        nama: 'VANGUARD Season 1',
        tanggal: 'Sabtu, 26 Des 2026',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 2',
        tanggal: 'Sabtu, 2 Jan 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 3',
        tanggal: 'Sabtu, 9 Jan 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 4',
        tanggal: 'Sabtu, 16 Jan 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 5',
        tanggal: 'Sabtu, 23 Jan 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 6',
        tanggal: 'Sabtu, 30 Jan 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 7',
        tanggal: 'Sabtu, 6 Feb 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 8',
        tanggal: 'Sabtu, 13 Feb 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 9',
        tanggal: 'Sabtu, 20 Feb 2027',
        jam: '20.00'
    },
    {
        nama: 'VANGUARD Season 10',
        tanggal: 'Sabtu, 27 Feb 2027',
        jam: '20.00'
    }
];

// Daftar tim yang sudah mendaftar (tampil di halaman list.html).
// status: 'lunas' tampil ✅, 'booking' tampil ⏳
// Contoh:
// {
//     nama: 'MJ ALPHA',
//     noKapten1: '+6281234567890',
//     noKapten2: '+6281298765432',
//     status: 'lunas'
// }
const DAFTAR_TIM = [];

// Nomor WhatsApp panitia (format internasional tanpa tanda +).
const NOMOR_WA_PANITIA = '6288286173799';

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


// ============================================================
// 3. FUNGSI BANTU
// ============================================================

// Jumlah tim yang dipilih di halaman Bagan Turnamen.
let jumlahTimBagan = 24;

function amankanTeks(teks) {
    return String(teks).replace(/[&<>"]/g, function (karakter) {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;'
        }[karakter];
    });
}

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

// beranda.html : poster turnamen yang sedang berjalan (efek neon)
function isiPosterBeranda() {
    const posterAktif = POSTER_VANGUARD_SEJARAH[SEASON_VANGUARD_AKTIF];
    const wadahPoster = document.getElementById('poster-beranda');

    if (posterAktif) {
        wadahPoster.innerHTML = `
            <img src="${posterAktif}" alt="VANGUARD Season ${SEASON_VANGUARD_AKTIF}" onclick="perbesarPoster(this.src)">
        `;
    } else {
        wadahPoster.innerHTML = `
            <div class="nph">
                VANGUARD
                <span>Season ${SEASON_VANGUARD_AKTIF}</span>
                <small>Poster segera diumumkan</small>
            </div>
        `;
    }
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

// list.html : daftar tim beserta status pembayaran
function isiListTim() {
    const barisTim = DAFTAR_TIM.map(function (tim, indeks) {
        const nomorKapten = [tim.noKapten1, tim.noKapten2]
            .filter(Boolean)
            .map(amankanTeks)
            .join(', ');
        const teksNomor = nomorKapten ? ', ' + nomorKapten : '';
        const emojiStatus = tim.status === 'lunas' ? '✅' : '⏳';

        return `
            <div class="tm">
                <div class="tmi"><b>${indeks + 1}. ${amankanTeks(tim.nama)}</b>${teksNomor}</div>
                <div class="st">${emojiStatus}</div>
            </div>
        `;
    }).join('');

    document.getElementById('daftar-tim').innerHTML =
        barisTim || '<div class="empty">Belum ada tim terdaftar</div>';
}

// sejarah.html : arsip poster lama dan poster VANGUARD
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
    for (let season = 1; season <= 10; season++) {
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
// 5. BAGAN TURNAMEN (bagan.html)
// ============================================================

// Aturan bagan:
// - Semua pertandingan hanya 2 tim.
// - Tidak ada BYE, semua tim bermain di setiap babak yang diikuti.
// - Jika jumlah tim di suatu babak ganjil, satu tim tidak punya lawan.
//   Tim itu bermain di "pertandingan penantang" melawan salah satu tim
//   yang kalah di babak yang sama (diundi).

const TINGGI_KOTAK = 56;
const JARAK_PUSAT_KOTAK = 68;

function buatNamaBabak(indeksBabak, totalBabak) {
    const sisaBabak = totalBabak - 1 - indeksBabak;

    if (sisaBabak === 0) {
        return 'Final';
    }
    if (sisaBabak === 1) {
        return 'Semifinal';
    }
    return 'Babak ' + (indeksBabak + 1);
}

function ambilNamaTim(nomorTim) {
    const tim = DAFTAR_TIM[nomorTim - 1];
    return tim ? amankanTeks(tim.nama) : 'Tim ' + nomorTim;
}

// Menghitung jumlah tim dan pertandingan di setiap babak.
function hitungStrukturBagan(jumlahTim) {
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

// Membuat daftar kotak pertandingan beserta posisi vertikalnya.
function hitungKotakBagan(jumlahTim) {
    const struktur = hitungStrukturBagan(jumlahTim);
    const semuaBabak = [];
    let pusatBabakSebelumnya = [];

    struktur.forEach(function (babak, indeksBabak) {
        const kotakBabak = [];

        for (let i = 0; i < babak.pertandinganBiasa; i++) {
            let pusatY = 0;
            let baris = ['Pemenang', 'Pemenang'];

            if (indeksBabak === 0) {
                pusatY = TINGGI_KOTAK / 2 + i * JARAK_PUSAT_KOTAK;
                baris = [ambilNamaTim(2 * i + 1), ambilNamaTim(2 * i + 2)];
            } else {
                pusatY = (pusatBabakSebelumnya[2 * i] + pusatBabakSebelumnya[2 * i + 1]) / 2;
            }

            kotakBabak.push({ tipe: 'biasa', baris: baris, pusatY: pusatY });
        }

        if (babak.adaPenantang) {
            let pusatY = 0;
            let barisPertama = 'Pemenang';

            if (indeksBabak === 0) {
                pusatY = TINGGI_KOTAK / 2 + babak.pertandinganBiasa * JARAK_PUSAT_KOTAK;
                barisPertama = ambilNamaTim(babak.jumlahTim);
            } else {
                pusatY = pusatBabakSebelumnya[babak.jumlahTim - 1];
            }

            kotakBabak.push({
                tipe: 'penantang',
                baris: [barisPertama, 'Tim kalah'],
                pusatY: pusatY,
                // Panah "kalah" hanya digambar jika babak ini punya 1 pertandingan biasa.
                kalahDari: babak.pertandinganBiasa === 1 ? 0 : null
            });
        }

        // Tujuan tiap kotak di babak berikutnya.
        const jumlahLolos = kotakBabak.length;
        const jumlahBiasaBerikutnya = Math.floor(jumlahLolos / 2);

        kotakBabak.forEach(function (kotak, indeks) {
            const terakhirDanGanjil = jumlahLolos % 2 === 1 && indeks === jumlahLolos - 1;
            kotak.tujuan = terakhirDanGanjil ? jumlahBiasaBerikutnya : Math.floor(indeks / 2);
        });

        semuaBabak.push(kotakBabak);
        pusatBabakSebelumnya = kotakBabak.map(function (kotak) {
            return kotak.pusatY;
        });
    });

    return semuaBabak;
}

function buatHtmlKotak(kotak, tinggiKolom) {
    const kelasKotak = kotak.tipe === 'penantang' ? 'm penantang' : 'm';
    const atributKalah = kotak.kalahDari !== null && kotak.kalahDari !== undefined
        ? ' data-kalah-dari="' + kotak.kalahDari + '"'
        : '';
    const barisHtml = kotak.baris.map(function (teks) {
        return '<div>' + teks + '</div>';
    }).join('');

    return `
        <div class="sl" style="top: ${kotak.pusatY - TINGGI_KOTAK / 2}px">
            <div class="${kelasKotak}" data-tujuan="${kotak.tujuan}"${atributKalah}>${barisHtml}</div>
        </div>
    `;
}

function gambarBagan() {
    const semuaBabak = hitungKotakBagan(jumlahTimBagan);
    const totalBabak = semuaBabak.length;
    const jumlahPertandinganBabak1 = semuaBabak[0].length;
    const tinggiKolom = (jumlahPertandinganBabak1 - 1) * JARAK_PUSAT_KOTAK + TINGGI_KOTAK;
    let adaPenantang = false;
    let htmlBagan = '';

    semuaBabak.forEach(function (kotakBabak, indeksBabak) {
        const htmlKotak = kotakBabak.map(function (kotak) {
            if (kotak.tipe === 'penantang') {
                adaPenantang = true;
            }
            return buatHtmlKotak(kotak, tinggiKolom);
        }).join('');

        htmlBagan += `
            <div class="col">
                <h4>${buatNamaBabak(indeksBabak, totalBabak)}</h4>
                <div class="cb" style="height: ${tinggiKolom}px">
                    ${htmlKotak}
                </div>
            </div>
        `;
    });

    // Kotak Juara sejajar dengan kotak Final.
    const pusatFinal = semuaBabak[totalBabak - 1][0].pusatY;
    htmlBagan += `
        <div class="col">
            <h4>Juara</h4>
            <div class="cb" style="height: ${tinggiKolom}px">
                <div class="sl" style="top: ${pusatFinal - 15}px">
                    <div class="m" style="height: 30px">
                        <div>🏆 Juara</div>
                    </div>
                </div>
            </div>
        </div>
    `;

    let keterangan = 'Semua pertandingan 2 tim, tanpa BYE.';
    if (adaPenantang) {
        keterangan += ' Jika jumlah tim di suatu babak ganjil, tim yang tidak punya lawan bermain di pertandingan penantang (garis kuning) melawan salah satu tim yang kalah di babak itu (diundi).';
    }
    document.getElementById('keterangan-bagan').textContent = keterangan;

    const wadahBagan = document.getElementById('wadah-bagan');
    wadahBagan.innerHTML = htmlBagan;
    gambarGarisBagan(wadahBagan);
}

// Garis penghubung antar kotak pertandingan (satu jalur SVG dengan sudut siku).
function gambarGarisBagan(wadahBagan) {
    const semuaKolom = wadahBagan.querySelectorAll('.col');
    const posisiWadah = wadahBagan.getBoundingClientRect();
    const namespaceSvg = 'http://www.w3.org/2000/svg';
    let jalurGaris = '';
    let jalurKalah = '';
    let kepalaPanah = '';

    function ambilTitikKotak(kotak) {
        const posisi = kotak.getBoundingClientRect();
        return {
            kiri: posisi.left - posisiWadah.left,
            kanan: posisi.right - posisiWadah.left,
            atas: posisi.top - posisiWadah.top,
            bawah: posisi.bottom - posisiWadah.top,
            tengahX: (posisi.left + posisi.right) / 2 - posisiWadah.left,
            tengahY: posisi.top - posisiWadah.top + posisi.height / 2
        };
    }

    for (let k = 0; k < semuaKolom.length - 1; k++) {
        const kotakBabakIni = semuaKolom[k].querySelectorAll('.m');
        const kotakBabakBerikutnya = semuaKolom[k + 1].querySelectorAll('.m');

        kotakBabakIni.forEach(function (kotak) {
            const asal = ambilTitikKotak(kotak);
            const tujuan = ambilTitikKotak(kotakBabakBerikutnya[Number(kotak.dataset.tujuan)]);

            const xAwal = asal.kanan - 1;
            const xAkhir = tujuan.kiri + 1;
            const xTengah = (xAwal + xAkhir) / 2;

            jalurGaris += 'M' + xAwal + ' ' + asal.tengahY;
            jalurGaris += 'H' + xTengah;
            jalurGaris += 'V' + tujuan.tengahY;
            jalurGaris += 'H' + xAkhir;

            // Panah putus-putus: tim yang kalah menuju pertandingan penantang.
            if (kotak.dataset.kalahDari !== undefined) {
                const kotakAsalKalah = kotakBabakIni[Number(kotak.dataset.kalahDari)];
                const titikAsalKalah = ambilTitikKotak(kotakAsalKalah);
                const x = titikAsalKalah.tengahX;
                const yAkhir = asal.atas - 2;

                jalurKalah += 'M' + x + ' ' + (titikAsalKalah.bawah + 2) + 'V' + (yAkhir - 4);
                kepalaPanah += 'M' + (x - 4) + ' ' + (yAkhir - 6) + 'L' + x + ' ' + yAkhir + 'L' + (x + 4) + ' ' + (yAkhir - 6);
            }
        });
    }

    const svg = document.createElementNS(namespaceSvg, 'svg');
    svg.setAttribute('width', posisiWadah.width);
    svg.setAttribute('height', posisiWadah.height);

    const garis = document.createElementNS(namespaceSvg, 'path');
    garis.setAttribute('d', jalurGaris);
    garis.setAttribute('fill', 'none');
    garis.setAttribute('stroke', 'aliceblue');
    garis.setAttribute('stroke-width', '2.5');
    garis.setAttribute('stroke-linecap', 'round');
    garis.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(garis);

    if (jalurKalah) {
        const garisKalah = document.createElementNS(namespaceSvg, 'path');
        garisKalah.setAttribute('d', jalurKalah);
        garisKalah.setAttribute('fill', 'none');
        garisKalah.setAttribute('stroke', '#EF9F27');
        garisKalah.setAttribute('stroke-width', '2');
        garisKalah.setAttribute('stroke-dasharray', '5 4');
        garisKalah.setAttribute('stroke-linecap', 'round');
        garisKalah.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(garisKalah);

        const kepala = document.createElementNS(namespaceSvg, 'path');
        kepala.setAttribute('d', kepalaPanah);
        kepala.setAttribute('fill', 'none');
        kepala.setAttribute('stroke', '#EF9F27');
        kepala.setAttribute('stroke-width', '2');
        kepala.setAttribute('stroke-linecap', 'round');
        kepala.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(kepala);
    }

    wadahBagan.appendChild(svg);
}

function siapkanHalamanBagan() {
    gambarBagan();

    const slider = document.getElementById('slider-jumlah-tim');
    slider.oninput = function () {
        jumlahTimBagan = Number(slider.value);
        document.getElementById('label-jumlah-tim').textContent = jumlahTimBagan;
        gambarBagan();
    };
}


// ============================================================
// 6. MENJALANKAN HALAMAN
// ============================================================

// Setiap file HTML punya atribut data-halaman di tag <body>.
// Nilainya menentukan fungsi mana yang dijalankan.
const ISI_HALAMAN = {
    beranda: isiPosterBeranda,
    daftar: isiTombolDaftar,
    jadwal: isiJadwal,
    list: isiListTim,
    bagan: siapkanHalamanBagan,
    sejarah: isiHalamanSejarah
};

function jalankanHalaman(namaHalaman) {
    const isiHalaman = ISI_HALAMAN[namaHalaman];

    if (isiHalaman) {
        isiHalaman();
    }
}

jalankanHalaman(document.body.dataset.halaman);
