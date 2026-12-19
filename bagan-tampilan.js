// ============================================================
// TAMPILAN BAGAN
// Menggambar bagan lengkap dengan nama tim, pemenang, dan garis
// penghubung. Dipakai oleh halaman publik (bagan.html) dan halaman
// panitia (panitia.html).
// ============================================================

import { ambilNamaTim } from './bagan-inti.js';

const TINGGI_KOTAK = 56;
const JARAK_PUSAT_KOTAK = 68;

export function amankanTeks(teks) {
    return String(teks).replace(/[&<>"]/g, function (karakter) {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;'
        }[karakter];
    });
}

// Menghitung posisi vertikal (titik tengah) tiap kotak.
function hitungPosisiKotak(bagan) {
    const posisiSemuaBabak = [];
    let posisiBabakSebelumnya = [];

    bagan.babak.forEach(function (babak, indeksBabak) {
        const posisiBabak = babak.kotak.map(function (kotak, urutan) {
            if (indeksBabak === 0) {
                return TINGGI_KOTAK / 2 + urutan * JARAK_PUSAT_KOTAK;
            }
            if (kotak.tipe === 'penantang') {
                return posisiBabakSebelumnya[babak.jumlahTim - 1];
            }
            return (posisiBabakSebelumnya[2 * urutan] + posisiBabakSebelumnya[2 * urutan + 1]) / 2;
        });

        posisiSemuaBabak.push(posisiBabak);
        posisiBabakSebelumnya = posisiBabak;
    });

    return posisiSemuaBabak;
}

function buatHtmlBaris(state, kotak, nomorSlot, mode) {
    const timId = kotak.slot[nomorSlot];
    const atribut = [
        'data-babak="' + kotak.babak + '"',
        'data-urutan="' + kotak.urutan + '"'
    ];
    let kelas = '';
    let teks = '';

    if (timId !== null) {
        teks = amankanTeks(ambilNamaTim(state, timId));
        atribut.push('data-tim="' + timId + '"');

        if (kotak.pemenang !== null) {
            kelas = kotak.pemenang === timId ? 'menang' : 'kalah';
        }
    } else if (kotak.tipe === 'penantang' && nomorSlot === 1) {
        kelas = 'tbd';
        teks = mode === 'panitia' ? 'Pilih tim kalah' : 'Tim kalah';
        atribut.push('data-pilih-lawan="1"');
    } else {
        kelas = 'tbd';
        teks = 'Pemenang';
    }

    return '<div class="' + kelas + '" ' + atribut.join(' ') + '>' + teks + '</div>';
}

function buatHtmlKotak(state, kotak, pusatY, mode) {
    const kelasKotak = kotak.tipe === 'penantang' ? 'm penantang' : 'm';
    const barisHtml = buatHtmlBaris(state, kotak, 0, mode) + buatHtmlBaris(state, kotak, 1, mode);

    return `
        <div class="sl" style="top: ${pusatY - TINGGI_KOTAK / 2}px">
            <div class="${kelasKotak}" data-tujuan="${kotak.tujuan}">${barisHtml}</div>
        </div>
    `;
}

// Menggambar bagan ke dalam wadah.
// mode: 'publik' (hanya lihat) atau 'panitia' (bisa diketuk).
export function gambarBagan(wadahBagan, state, bagan, mode) {
    const posisi = hitungPosisiKotak(bagan);
    const jumlahKotakBabak1 = bagan.babak[0].kotak.length;
    const tinggiKolom = (jumlahKotakBabak1 - 1) * JARAK_PUSAT_KOTAK + TINGGI_KOTAK;
    let htmlBagan = '';

    bagan.babak.forEach(function (babak, indeksBabak) {
        const htmlKotak = babak.kotak.map(function (kotak, urutan) {
            return buatHtmlKotak(state, kotak, posisi[indeksBabak][urutan], mode);
        }).join('');

        htmlBagan += `
            <div class="col">
                <h4>${babak.nama}</h4>
                <div class="cb" style="height: ${tinggiKolom}px">
                    ${htmlKotak}
                </div>
            </div>
        `;
    });

    // Kotak Juara sejajar dengan kotak Final.
    const pusatFinal = posisi[posisi.length - 1][0];
    const teksJuara = bagan.juara1 !== null
        ? '🏆 ' + amankanTeks(ambilNamaTim(state, bagan.juara1))
        : '🏆 Juara';

    htmlBagan += `
        <div class="col">
            <h4>Juara</h4>
            <div class="cb" style="height: ${tinggiKolom}px">
                <div class="sl" style="top: ${pusatFinal - 15}px">
                    <div class="m" style="height: 30px">
                        <div class="${bagan.juara1 !== null ? 'menang' : ''}">${teksJuara}</div>
                    </div>
                </div>
            </div>
        </div>
    `;

    wadahBagan.innerHTML = htmlBagan;
    gambarGarisBagan(wadahBagan, bagan);
}

// Garis penghubung antar kotak pertandingan (satu jalur SVG).
function gambarGarisBagan(wadahBagan, bagan) {
    const semuaKolom = wadahBagan.querySelectorAll('.col');
    const posisiWadah = wadahBagan.getBoundingClientRect();
    const namespaceSvg = 'http://www.w3.org/2000/svg';
    let jalurGaris = '';
    let jalurKalah = '';
    let kepalaPanah = '';

    function ambilTitikKotak(kotak) {
        const posisiKotak = kotak.getBoundingClientRect();
        return {
            kiri: posisiKotak.left - posisiWadah.left,
            kanan: posisiKotak.right - posisiWadah.left,
            atas: posisiKotak.top - posisiWadah.top,
            bawah: posisiKotak.bottom - posisiWadah.top,
            tengahX: (posisiKotak.left + posisiKotak.right) / 2 - posisiWadah.left,
            tengahY: posisiKotak.top - posisiWadah.top + posisiKotak.height / 2
        };
    }

    for (let k = 0; k < semuaKolom.length - 1; k++) {
        const kotakBabakIni = semuaKolom[k].querySelectorAll('.m');
        const kotakBabakBerikutnya = semuaKolom[k + 1].querySelectorAll('.m');
        const dataBabak = bagan.babak[k];

        kotakBabakIni.forEach(function (kotak, urutan) {
            const asal = ambilTitikKotak(kotak);
            const indeksTujuan = dataBabak ? dataBabak.kotak[urutan].tujuan : 0;
            const tujuan = ambilTitikKotak(kotakBabakBerikutnya[indeksTujuan]);

            const xAwal = asal.kanan - 1;
            const xAkhir = tujuan.kiri + 1;
            const xTengah = (xAwal + xAkhir) / 2;

            jalurGaris += 'M' + xAwal + ' ' + asal.tengahY;
            jalurGaris += 'H' + xTengah;
            jalurGaris += 'V' + tujuan.tengahY;
            jalurGaris += 'H' + xAkhir;

            // Panah putus-putus: hanya jika babak punya tepat 1 pertandingan biasa.
            const adaPanahKalah = dataBabak
                && dataBabak.kotak[urutan].tipe === 'penantang'
                && dataBabak.jumlahBiasa === 1;

            if (adaPanahKalah) {
                const titikAsalKalah = ambilTitikKotak(kotakBabakIni[0]);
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

    function tambahJalur(data, warna, lebar, putusPutus) {
        if (!data) {
            return;
        }

        const jalur = document.createElementNS(namespaceSvg, 'path');
        jalur.setAttribute('d', data);
        jalur.setAttribute('fill', 'none');
        jalur.setAttribute('stroke', warna);
        jalur.setAttribute('stroke-width', lebar);
        jalur.setAttribute('stroke-linecap', 'round');
        jalur.setAttribute('stroke-linejoin', 'round');

        if (putusPutus) {
            jalur.setAttribute('stroke-dasharray', '5 4');
        }

        svg.appendChild(jalur);
    }

    tambahJalur(jalurGaris, 'aliceblue', '2.5', false);
    tambahJalur(jalurKalah, '#EF9F27', '2', true);
    tambahJalur(kepalaPanah, '#EF9F27', '2', false);

    wadahBagan.appendChild(svg);
}
