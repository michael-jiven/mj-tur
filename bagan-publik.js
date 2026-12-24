// ============================================================
// HALAMAN BAGAN PUBLIK (bagan.html)
// Memuat data dari /api/bagan, menggambar bagan, lalu menyegarkan
// diri tiap 60 detik selama halaman terbuka dan turnamen belum selesai.
// ============================================================

import { ambilNamaTim, hitungBagan } from './bagan-inti.js';
import { buatTautanWhatsapp } from './daftar-tim.js';
import { amankanTeks, gambarBagan } from './bagan-tampilan.js';

const JEDA_PERBARUI_MS = 60000;
let penghitungWaktu = null;
let dataTerakhir = null;
let dataTerakhirState = null;
let pendengarSudahDipasang = false;
let daftarTimTersimpan = null;
let waktuDaftarTimTersimpan = 0;

function formatJam(waktu) {
    return new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta'
    }).format(new Date(waktu)).replace(':', '.');
}

function tampilkanInfo(state, bagan) {
    const info = document.getElementById('info-bagan');
    const status = bagan.selesai ? 'Selesai' : 'Sedang berjalan';

    info.textContent = 'VANGUARD Season ' + state.season
        + ' · ' + state.jumlahTim + ' tim · ' + status
        + ' · Diperbarui ' + formatJam(state.diperbarui) + ' WIB';
}

function tampilkanRingkasanJuara(state, bagan) {
    const wadah = document.getElementById('ringkasan-juara');

    if (!bagan.selesai) {
        wadah.innerHTML = '';
        return;
    }

    let baris = `
        <div class="li"><b>🥇 Juara 1</b><span>${amankanTeks(ambilNamaTim(state, bagan.juara1))}</span></div>
        <div class="li"><b>🥈 Juara 2</b><span>${amankanTeks(ambilNamaTim(state, bagan.juara2))}</span></div>
    `;

    if (state.juara3 !== null) {
        baris += `
            <div class="li"><b>🥉 Juara 3</b><span>${amankanTeks(ambilNamaTim(state, state.juara3))}</span></div>
        `;
    }

    wadah.innerHTML = baris;
}

function tampilkanData(state) {
    dataTerakhirState = state;

    const wadahBagan = document.getElementById('wadah-bagan');
    const bagan = hitungBagan(state);

    tampilkanInfo(state, bagan);
    tampilkanRingkasanJuara(state, bagan);
    gambarBagan(wadahBagan, state, bagan, 'publik');

    return bagan;
}

async function muatBagan() {
    const info = document.getElementById('info-bagan');

    if (!info) {
        return;
    }

    try {
        const respons = await fetch('/api/bagan', { cache: 'no-store' });

        if (!respons.ok) {
            throw new Error('Respons server ' + respons.status);
        }

        const data = await respons.json();
        const bagan = tampilkanData(data.state);

        dataTerakhir = Date.now();

        if (bagan.selesai) {
            hentikanPembaruan();
        } else if (penghitungWaktu === null) {
            jalankanPembaruan();
        }
    } catch (galat) {
        if (dataTerakhir === null) {
            info.textContent = 'Bagan belum bisa dimuat. Coba muat ulang halaman sebentar lagi.';
        }
    }
}

function hentikanPembaruan() {
    if (penghitungWaktu !== null) {
        clearInterval(penghitungWaktu);
        penghitungWaktu = null;
    }
}

function jalankanPembaruan() {
    hentikanPembaruan();

    penghitungWaktu = setInterval(function () {
        if (!document.getElementById('wadah-bagan')) {
            hentikanPembaruan();
            return;
        }
        // Hemat kuota: tidak memuat ulang saat tab tidak terlihat.
        if (document.visibilityState === 'visible') {
            muatBagan();
        }
    }, JEDA_PERBARUI_MS);
}

// ------------------------------------------------------------
// KONTAK KAPTEN
// Kapten saling menghubungi sendiri untuk membuat room, jadi
// mengetuk nama tim di bagan menampilkan nomor kapten tim itu.
// Daftar tim diambil saat dibutuhkan saja (hemat kuota server).
// ------------------------------------------------------------

async function ambilDaftarTim() {
    const sekarang = Date.now();

    if (daftarTimTersimpan !== null && sekarang - waktuDaftarTimTersimpan < JEDA_PERBARUI_MS) {
        return daftarTimTersimpan;
    }

    const respons = await fetch('/api/daftar-tim', { cache: 'no-store' });

    if (!respons.ok) {
        throw new Error('Respons server ' + respons.status);
    }

    const data = await respons.json();
    daftarTimTersimpan = data.daftarTim;
    waktuDaftarTimTersimpan = sekarang;
    return daftarTimTersimpan;
}

function cariTimDariNama(daftarTim, nama) {
    const namaDicari = nama.trim().toLowerCase();

    return daftarTim.find(function (tim) {
        return tim.nama.trim().toLowerCase() === namaDicari;
    });
}

function buatHtmlKontak(tim) {
    const nomorKapten = [tim.noKapten1, tim.noKapten2].filter(Boolean);

    if (nomorKapten.length === 0) {
        return '<p>Nomor kapten belum diisi panitia.</p>';
    }

    return nomorKapten.map(function (nomor, indeks) {
        const tautan = buatTautanWhatsapp(nomor);
        const tombol = tautan === null
            ? ''
            : '<a class="btn" href="' + tautan + '" target="_blank" rel="noopener">Chat kapten ' + (indeks + 1) + '</a>';

        return '<p>Kapten ' + (indeks + 1) + ': <b>' + amankanTeks(nomor) + '</b></p>' + tombol;
    }).join('');
}

function bukaKotakKontak(judul, isiHtml) {
    const lapisan = document.createElement('div');
    lapisan.className = 'dlg';
    lapisan.innerHTML = `
        <div class="dlg-kotak">
            <h3>${judul}</h3>
            ${isiHtml}
            <div class="dlg-tombol">
                <button type="button" class="btn" data-aksi="tutup">Tutup</button>
            </div>
        </div>
    `;

    lapisan.addEventListener('click', function (peristiwa) {
        if (peristiwa.target === lapisan || peristiwa.target.closest('[data-aksi="tutup"]')) {
            lapisan.remove();
        }
    });

    document.body.appendChild(lapisan);
}

async function tampilkanKontakTim(baris) {
    const timId = Number(baris.dataset.tim);

    if (!timId || !dataTerakhirState) {
        return;
    }

    const namaTim = ambilNamaTim(dataTerakhirState, timId);
    const judul = amankanTeks(namaTim);

    try {
        const tim = cariTimDariNama(await ambilDaftarTim(), namaTim);

        bukaKotakKontak(
            judul,
            tim ? buatHtmlKontak(tim) : '<p>Nomor kapten tim ini belum ditemukan. Cek halaman List Tim.</p><a class="btn" href="list.html">Buka List Tim</a>'
        );
    } catch (galat) {
        bukaKotakKontak(judul, '<p>Kontak belum bisa dimuat. Coba lagi sebentar.</p>');
    }
}

function pasangPenangkapKlikTim() {
    const wadahBagan = document.getElementById('wadah-bagan');

    if (!wadahBagan || wadahBagan.dataset.kontakDipasang) {
        return;
    }

    wadahBagan.dataset.kontakDipasang = '1';
    wadahBagan.classList.add('interaktif');
    wadahBagan.addEventListener('click', function (peristiwa) {
        const baris = peristiwa.target.closest('.m > div[data-tim]');

        if (baris) {
            tampilkanKontakTim(baris);
        }
    });
}

export function mulaiBaganPublik() {
    dataTerakhir = null;
    daftarTimTersimpan = null;
    pasangPenangkapKlikTim();
    muatBagan();
    jalankanPembaruan();

    if (pendengarSudahDipasang) {
        return;
    }
    pendengarSudahDipasang = true;

    document.addEventListener('visibilitychange', function () {
        const sudahLama = dataTerakhir === null || Date.now() - dataTerakhir > JEDA_PERBARUI_MS;

        if (document.visibilityState === 'visible' && document.getElementById('wadah-bagan') && sudahLama) {
            muatBagan();
        }
    });
}
