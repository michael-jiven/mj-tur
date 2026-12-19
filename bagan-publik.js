// ============================================================
// HALAMAN BAGAN PUBLIK (bagan.html)
// Memuat data dari /api/bagan, menggambar bagan, lalu menyegarkan
// diri tiap 60 detik selama halaman terbuka dan turnamen belum selesai.
// ============================================================

import { ambilNamaTim, hitungBagan } from './bagan-inti.js';
import { amankanTeks, gambarBagan } from './bagan-tampilan.js';

const JEDA_PERBARUI_MS = 60000;
let penghitungWaktu = null;
let dataTerakhir = null;
let pendengarSudahDipasang = false;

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

export function mulaiBaganPublik() {
    dataTerakhir = null;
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
