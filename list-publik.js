// ============================================================
// HALAMAN LIST TIM PUBLIK (list.html)
// Menampilkan tim pendaftar dari /api/daftar-tim. Nomor kapten bisa
// diketuk untuk langsung membuka chat WhatsApp, karena kapten saling
// menghubungi sendiri untuk membuat room pertandingan.
// ============================================================

import { buatTautanWhatsapp } from './daftar-tim.js';
import { amankanTeks } from './bagan-tampilan.js';

const JEDA_PERBARUI_MS = 60000;
let penghitungWaktu = null;

function buatHtmlNomor(nomor) {
    const tautan = buatTautanWhatsapp(nomor);

    if (tautan === null) {
        return amankanTeks(nomor);
    }

    return '<a class="nomor-kapten" href="' + tautan + '" target="_blank" rel="noopener">' + amankanTeks(nomor) + '</a>';
}

function tampilkanDaftarTim(data) {
    const barisTim = data.daftarTim.map(function (tim, indeks) {
        const nomorKapten = [tim.noKapten1, tim.noKapten2]
            .filter(Boolean)
            .map(buatHtmlNomor)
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

    document.getElementById('info-list').textContent =
        'VANGUARD Season ' + data.season + ' · ' + data.daftarTim.length + ' tim terdaftar';
    document.getElementById('daftar-tim').innerHTML =
        barisTim || '<div class="empty">Belum ada tim terdaftar</div>';
}

async function muatDaftarTim() {
    if (!document.getElementById('daftar-tim')) {
        return;
    }

    try {
        const respons = await fetch('/api/daftar-tim', { cache: 'no-store' });

        if (!respons.ok) {
            throw new Error('Respons server ' + respons.status);
        }

        tampilkanDaftarTim(await respons.json());
    } catch (galat) {
        document.getElementById('info-list').textContent = 'Daftar tim belum bisa dimuat. Coba muat ulang halaman.';
    }
}

export function mulaiListTim() {
    muatDaftarTim();

    clearInterval(penghitungWaktu);
    penghitungWaktu = setInterval(function () {
        if (!document.getElementById('daftar-tim')) {
            clearInterval(penghitungWaktu);
            return;
        }
        if (document.visibilityState === 'visible') {
            muatDaftarTim();
        }
    }, JEDA_PERBARUI_MS);
}
