// ============================================================
// HALAMAN PANITIA (panitia.html)
// Halaman ini hanya bisa dibuka setelah login lewat Cloudflare Access.
// Panitia mengatur jumlah dan nama tim, mengetuk pemenang tiap
// pertandingan, mencatat juara 3, dan mereset untuk season berikutnya.
// ============================================================

import {
    JUMLAH_TIM_MAKSIMAL,
    JUMLAH_TIM_MINIMAL,
    ambilNamaTim,
    hitungBagan,
    hitungJumlahHasil
} from './bagan-inti.js';
import { amankanTeks, gambarBagan } from './bagan-tampilan.js';

const JEDA_PERBARUI_MS = 30000;
const KATA_KONFIRMASI_RESET = 'RESET';

let kondisi = null;
let penghitungWaktu = null;
let dialogSedangTerbuka = false;
let pendengarSudahDipasang = false;


// ------------------------------------------------------------
// 1. KOMUNIKASI DENGAN SERVER
// ------------------------------------------------------------

async function panggilApi(alamat, opsi) {
    let respons;

    try {
        respons = await fetch(alamat, Object.assign({ cache: 'no-store' }, opsi));
    } catch (galat) {
        throw new Error('Tidak bisa terhubung. Jika sesi login habis, muat ulang halaman ini lalu login lagi.');
    }

    let data = {};
    try {
        data = await respons.json();
    } catch (galat) {
        throw new Error('Jawaban server tidak dikenali. Muat ulang halaman ini lalu login lagi.');
    }

    if (!respons.ok) {
        const galat = new Error(data.galat || 'Terjadi kesalahan (' + respons.status + ').');
        galat.status = respons.status;
        throw galat;
    }

    return data;
}

async function kirimAksi(isiAksi) {
    try {
        kondisi = await panggilApi('/api/panitia/aksi', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(isiAksi)
        });
        return true;
    } catch (galat) {
        if (galat.status === 401) {
            tampilkanFormLogin('Sesi login habis. Masuk lagi untuk melanjutkan.');
        } else {
            tampilkanPesan(galat.message, true);
        }
        return false;
    }
}


// ------------------------------------------------------------
// 2. PESAN DAN DIALOG
// ------------------------------------------------------------

function tampilkanPesan(teks, adalahGalat) {
    const elemen = document.getElementById('pesan-panitia');

    if (!elemen) {
        return;
    }

    elemen.textContent = teks;
    elemen.className = 'pesan-panitia tampil' + (adalahGalat ? ' galat' : '');

    clearTimeout(tampilkanPesan.penghitung);
    tampilkanPesan.penghitung = setTimeout(function () {
        elemen.className = 'pesan-panitia';
    }, 4000);
}

// Dialog sederhana (pengganti confirm/prompt).
// Mengembalikan: true (dikonfirmasi), teks isian, nilai pilihan, atau null (dibatalkan).
function bukaDialog(opsi) {
    return new Promise(function (selesai) {
        dialogSedangTerbuka = true;

        const lapisan = document.createElement('div');
        lapisan.className = 'dlg';

        let isi = '<div class="dlg-kotak">';
        isi += '<h3>' + opsi.judul + '</h3>';

        if (opsi.pesan) {
            isi += '<p>' + opsi.pesan + '</p>';
        }

        if (opsi.pilihan) {
            isi += '<div class="dlg-pilihan">';
            opsi.pilihan.forEach(function (pilihan) {
                isi += '<button type="button" class="btn dlg-pilih" data-nilai="' + pilihan.nilai + '">' + pilihan.teks + '</button>';
            });
            isi += '</div>';
        }

        if (opsi.kolomTeks) {
            isi += '<input type="text" class="dlg-teks" autocomplete="off" placeholder="' + opsi.kolomTeks + '">';
        }

        isi += '<div class="dlg-tombol">';
        isi += '<button type="button" class="btn" data-aksi="batal">Batal</button>';
        if (opsi.tombolYa) {
            isi += '<button type="button" class="btn" data-aksi="ya">' + opsi.tombolYa + '</button>';
        }
        isi += '</div></div>';

        lapisan.innerHTML = isi;
        document.body.appendChild(lapisan);

        function tutup(hasil) {
            lapisan.remove();
            dialogSedangTerbuka = false;
            selesai(hasil);
        }

        lapisan.addEventListener('click', function (peristiwa) {
            const tombol = peristiwa.target.closest('button');

            if (peristiwa.target === lapisan) {
                tutup(null);
                return;
            }
            if (!tombol) {
                return;
            }
            if (tombol.dataset.aksi === 'batal') {
                tutup(null);
            } else if (tombol.dataset.aksi === 'ya') {
                const kolom = lapisan.querySelector('.dlg-teks');
                tutup(kolom ? kolom.value : true);
            } else if (tombol.dataset.nilai !== undefined) {
                tutup(tombol.dataset.nilai);
            }
        });
    });
}


// ------------------------------------------------------------
// 3. MENAMPILKAN DATA
// ------------------------------------------------------------

function isiPilihanJumlahTim() {
    const pilihan = document.getElementById('pilih-jumlah-tim');
    let html = '';

    for (let jumlah = JUMLAH_TIM_MINIMAL; jumlah <= JUMLAH_TIM_MAKSIMAL; jumlah++) {
        html += '<option value="' + jumlah + '">' + jumlah + ' tim</option>';
    }

    pilihan.innerHTML = html;
}

function isiFormulirPengaturan() {
    const state = kondisi.state;
    const adaHasil = hitungJumlahHasil(state) > 0;

    const pilihJumlah = document.getElementById('pilih-jumlah-tim');
    pilihJumlah.value = String(state.jumlahTim);
    pilihJumlah.disabled = adaHasil;
    document.getElementById('tombol-simpan-jumlah').disabled = adaHasil;
    document.getElementById('petunjuk-jumlah-tim').textContent = adaHasil
        ? 'Jumlah tim terkunci karena sudah ada hasil pertandingan. Reset dulu untuk mengubahnya.'
        : 'Bisa diubah selama belum ada hasil pertandingan.';

    const kolomNama = document.getElementById('isi-nama-tim');
    kolomNama.value = state.namaTim.join('\n');
    kolomNama.rows = Math.min(Math.max(state.jumlahTim, 6), 14);
    perbaruiHitungNama();
}

function perbaruiHitungNama() {
    const baris = document.getElementById('isi-nama-tim').value
        .split('\n')
        .filter(function (nama) {
            return nama.trim() !== '';
        });

    document.getElementById('hitung-nama-tim').textContent =
        baris.length + ' nama terisi dari ' + kondisi.state.jumlahTim + ' tim';
}

function isiPilihanJuara3() {
    const state = kondisi.state;
    let html = '<option value="">Belum ditentukan</option>';

    for (let timId = 1; timId <= state.jumlahTim; timId++) {
        const terpilih = state.juara3 === timId ? ' selected' : '';
        html += '<option value="' + timId + '"' + terpilih + '>' + timId + '. ' + amankanTeks(ambilNamaTim(state, timId)) + '</option>';
    }

    document.getElementById('pilih-juara3').innerHTML = html;
}

function tampilkanRingkasanJuara(bagan) {
    const state = kondisi.state;
    const wadah = document.getElementById('ringkasan-juara');

    function namaAtauStrip(timId) {
        return timId === null ? '-' : amankanTeks(ambilNamaTim(state, timId));
    }

    wadah.innerHTML = `
        <div class="li"><b>🥇 Juara 1</b><span>${namaAtauStrip(bagan.juara1)}</span></div>
        <div class="li"><b>🥈 Juara 2</b><span>${namaAtauStrip(bagan.juara2)}</span></div>
        <div class="li"><b>🥉 Juara 3</b><span>${namaAtauStrip(state.juara3)}</span></div>
    `;
}

function tampilkanArsip() {
    const wadah = document.getElementById('daftar-arsip');

    if (kondisi.arsip.length === 0) {
        wadah.innerHTML = '<div class="empty">Belum ada season yang diarsipkan</div>';
        return;
    }

    function nama(teks) {
        return teks === null ? '-' : amankanTeks(teks);
    }

    wadah.innerHTML = kondisi.arsip.slice().reverse().map(function (arsip) {
        return `
            <div class="li arsip">
                <b>Season ${arsip.season}</b>
                <span>🥇 ${nama(arsip.juara1)} · 🥈 ${nama(arsip.juara2)} · 🥉 ${nama(arsip.juara3)}</span>
            </div>
        `;
    }).join('');
}

function tampilkanBagan() {
    const state = kondisi.state;
    const bagan = hitungBagan(state);

    document.getElementById('info-panitia').textContent =
        'Masuk sebagai ' + kondisi.pengguna + ' · VANGUARD Season ' + state.season + ' · ' + state.jumlahTim + ' tim';

    gambarBagan(document.getElementById('wadah-bagan'), state, bagan, 'panitia');
    tampilkanRingkasanJuara(bagan);
    document.getElementById('tombol-batalkan-reset').hidden = !kondisi.adaCadangan;
    tampilkanArsip();
}

function perbaruiSemuaTampilan() {
    isiFormulirPengaturan();
    isiPilihanJuara3();
    tampilkanBagan();
}


// ------------------------------------------------------------
// 4. TINDAKAN PANITIA
// ------------------------------------------------------------

async function jalankanAksiDanTampilkan(isiAksi, pesanBerhasil) {
    const berhasil = await kirimAksi(isiAksi);

    if (berhasil) {
        perbaruiSemuaTampilan();

        if (pesanBerhasil) {
            const teksPesan = typeof pesanBerhasil === 'function' ? pesanBerhasil() : pesanBerhasil;
            tampilkanPesan(teksPesan, false);
        }
    }
}

async function pilihLawanPenantang(babak) {
    const bagan = hitungBagan(kondisi.state);
    const kotakPenantang = bagan.babak[babak].kotak[bagan.babak[babak].kotak.length - 1];

    if (kotakPenantang.opsiLawan.length === 0) {
        tampilkanPesan('Belum ada tim yang kalah di babak ini. Tentukan pemenang pertandingan lain dulu.', true);
        return;
    }

    const nilai = await bukaDialog({
        judul: 'Pilih tim kalah sebagai lawan',
        pesan: 'Tim ' + amankanTeks(ambilNamaTim(kondisi.state, kotakPenantang.slot[0])) + ' tidak punya lawan. Pilih satu tim yang kalah di babak ini (hasil undian).',
        pilihan: kotakPenantang.opsiLawan.map(function (timId) {
            return { teks: amankanTeks(ambilNamaTim(kondisi.state, timId)), nilai: String(timId) };
        })
    });

    if (nilai !== null) {
        await jalankanAksiDanTampilkan({ aksi: 'set-lawan-penantang', babak: babak, timId: Number(nilai) }, 'Lawan penantang disimpan.');
    }
}

async function tanganiKlikBaris(baris) {
    if (baris.dataset.babak === undefined || dialogSedangTerbuka) {
        return;
    }

    const state = kondisi.state;
    const babak = Number(baris.dataset.babak);
    const urutan = Number(baris.dataset.urutan);

    if (baris.dataset.pilihLawan) {
        await pilihLawanPenantang(babak);
        return;
    }

    const timId = Number(baris.dataset.tim);
    const kotak = hitungBagan(state).babak[babak].kotak[urutan];
    const namaTim = amankanTeks(ambilNamaTim(state, timId));
    const barisKedua = baris.parentElement.children[1] === baris;

    // Baris lawan di pertandingan penantang: bisa dipilih menang atau diganti.
    if (kotak.tipe === 'penantang' && barisKedua) {
        const pilihan = await bukaDialog({
            judul: namaTim,
            pilihan: [
                kotak.pemenang === timId
                    ? { teks: 'Batalkan pemenang', nilai: 'batal' }
                    : { teks: 'Jadikan pemenang', nilai: 'menang' },
                { teks: 'Ganti tim kalah', nilai: 'ganti' }
            ]
        });

        if (pilihan === 'batal') {
            await jalankanAksiDanTampilkan({ aksi: 'batalkan-pemenang', babak: babak, urutan: urutan }, 'Pemenang dibatalkan.');
        } else if (pilihan === 'menang') {
            await jalankanAksiDanTampilkan({ aksi: 'set-pemenang', babak: babak, urutan: urutan, timId: timId }, namaTim + ' menang.');
        } else if (pilihan === 'ganti') {
            await pilihLawanPenantang(babak);
        }
        return;
    }

    if (!kotak.bisaDimainkan) {
        tampilkanPesan('Pertandingan ini belum punya dua tim.', true);
        return;
    }

    if (kotak.pemenang === timId) {
        const batal = await bukaDialog({
            judul: 'Batalkan pemenang?',
            pesan: namaTim + ' tidak lagi jadi pemenang. Hasil di babak berikutnya yang bergantung pada pertandingan ini ikut terhapus.',
            tombolYa: 'Batalkan pemenang'
        });

        if (batal) {
            await jalankanAksiDanTampilkan({ aksi: 'batalkan-pemenang', babak: babak, urutan: urutan }, 'Pemenang dibatalkan.');
        }
        return;
    }

    const adaPemenangLain = kotak.pemenang !== null;
    const setuju = await bukaDialog({
        judul: 'Jadikan ' + namaTim + ' pemenang?',
        pesan: adaPemenangLain
            ? 'Pemenang sebelumnya akan diganti. Hasil di babak berikutnya yang bergantung pada pertandingan ini ikut terhapus.'
            : '',
        tombolYa: 'Ya, menang'
    });

    if (setuju) {
        await jalankanAksiDanTampilkan({ aksi: 'set-pemenang', babak: babak, urutan: urutan, timId: timId }, namaTim + ' menang.');
    }
}

async function simpanJumlahTim() {
    const jumlahTim = Number(document.getElementById('pilih-jumlah-tim').value);
    await jalankanAksiDanTampilkan({ aksi: 'atur-jumlah-tim', jumlahTim: jumlahTim }, 'Jumlah tim disimpan.');
}

async function simpanNamaTim() {
    const daftarNama = document.getElementById('isi-nama-tim').value
        .split('\n')
        .map(function (nama) {
            return nama.trim();
        });

    while (daftarNama.length > 0 && daftarNama[daftarNama.length - 1] === '') {
        daftarNama.pop();
    }

    if (daftarNama.length > kondisi.state.jumlahTim) {
        tampilkanPesan('Nama lebih banyak dari jumlah tim. Kelebihannya tidak disimpan.', true);
    }

    await jalankanAksiDanTampilkan({ aksi: 'atur-nama-tim', namaTim: daftarNama }, 'Nama tim disimpan.');
}

async function simpanJuara3() {
    const nilai = document.getElementById('pilih-juara3').value;
    const timId = nilai === '' ? null : Number(nilai);

    await jalankanAksiDanTampilkan({ aksi: 'set-juara3', timId: timId }, 'Juara 3 disimpan.');
}

async function ubahSeason() {
    const nilai = await bukaDialog({
        judul: 'Ubah nomor season',
        pesan: 'Season sekarang: ' + kondisi.state.season + '. Pakai ini hanya untuk memperbaiki nomor yang salah.',
        kolomTeks: 'Nomor season',
        tombolYa: 'Simpan'
    });

    if (nilai === null || nilai === true) {
        return;
    }

    await jalankanAksiDanTampilkan({ aksi: 'atur-season', season: Number(nilai) }, 'Nomor season diubah.');
}

async function resetSeason() {
    const kata = await bukaDialog({
        judul: 'Reset untuk season berikutnya?',
        pesan: 'Semua nama tim, hasil pertandingan, dan juara season ' + kondisi.state.season
            + ' akan dihapus dan hasilnya disimpan ke arsip. Season berikutnya: ' + (kondisi.state.season + 1)
            + '. Ketik ' + KATA_KONFIRMASI_RESET + ' untuk melanjutkan.',
        kolomTeks: 'Ketik ' + KATA_KONFIRMASI_RESET,
        tombolYa: 'Reset'
    });

    if (kata === null || kata === true) {
        return;
    }

    if (kata.trim().toUpperCase() !== KATA_KONFIRMASI_RESET) {
        tampilkanPesan('Kata konfirmasi salah. Reset dibatalkan.', true);
        return;
    }

    await jalankanAksiDanTampilkan(
        { aksi: 'reset', konfirmasi: KATA_KONFIRMASI_RESET },
        function () {
            return 'Reset selesai. Sekarang season ' + kondisi.state.season + '.';
        }
    );
}

async function batalkanReset() {
    const setuju = await bukaDialog({
        judul: 'Batalkan reset terakhir?',
        pesan: 'Data dikembalikan seperti sebelum reset. Perubahan yang dibuat setelah reset akan hilang.',
        tombolYa: 'Batalkan reset'
    });

    if (setuju) {
        await jalankanAksiDanTampilkan({ aksi: 'batalkan-reset' }, 'Reset dibatalkan.');
    }
}


// ------------------------------------------------------------
// 5. PEMBARUAN OTOMATIS DAN MULAI
// ------------------------------------------------------------

async function muatUlangData() {
    if (dialogSedangTerbuka || !document.getElementById('wadah-bagan')) {
        return;
    }

    try {
        kondisi = await panggilApi('/api/panitia/data');
        tampilkanBagan();
        isiPilihanJuara3();
    } catch (galat) {
        if (galat.status === 401) {
            tampilkanFormLogin('Sesi login habis. Masuk lagi untuk melanjutkan.');
        } else {
            tampilkanPesan(galat.message, true);
        }
    }
}

// ------------------------------------------------------------
// LOGIN DAN LOGOUT
// ------------------------------------------------------------

function tampilkanFormLogin(pesan) {
    clearInterval(penghitungWaktu);

    document.getElementById('isi-panitia').hidden = true;
    document.getElementById('form-login').hidden = false;
    document.getElementById('info-panitia').textContent = 'Halaman ini khusus panitia.';
    document.getElementById('pesan-login').textContent = pesan || '';
}

function tampilkanIsiPanitia() {
    document.getElementById('form-login').hidden = true;
    document.getElementById('isi-panitia').hidden = false;
    document.getElementById('isi-kata-sandi').value = '';
    document.getElementById('pesan-login').textContent = '';
}

async function masukPanitia() {
    const kolom = document.getElementById('isi-kata-sandi');
    const pesanLogin = document.getElementById('pesan-login');
    const tombol = document.getElementById('tombol-masuk');

    if (kolom.value === '') {
        pesanLogin.textContent = 'Isi kata sandi dulu.';
        return;
    }

    tombol.disabled = true;
    pesanLogin.textContent = 'Memeriksa...';

    try {
        await panggilApi('/api/masuk', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ kataSandi: kolom.value })
        });
    } catch (galat) {
        pesanLogin.textContent = galat.message;
        tombol.disabled = false;
        return;
    }

    tombol.disabled = false;
    await muatDataAwal();
}

async function keluarPanitia() {
    try {
        await panggilApi('/api/keluar', { method: 'POST' });
    } catch (galat) {
        // Tetap lanjut: yang penting tampilan kembali ke layar login.
    }

    kondisi = null;
    tampilkanFormLogin('Anda sudah keluar.');
}

function pasangPenanganKlik() {
    document.getElementById('wadah-bagan').addEventListener('click', function (peristiwa) {
        const baris = peristiwa.target.closest('.m > div');

        if (baris) {
            tanganiKlikBaris(baris);
        }
    });

    document.getElementById('tombol-simpan-jumlah').addEventListener('click', simpanJumlahTim);
    document.getElementById('tombol-simpan-nama').addEventListener('click', simpanNamaTim);
    document.getElementById('tombol-simpan-juara3').addEventListener('click', simpanJuara3);
    document.getElementById('tombol-ubah-season').addEventListener('click', ubahSeason);
    document.getElementById('tombol-reset').addEventListener('click', resetSeason);
    document.getElementById('tombol-batalkan-reset').addEventListener('click', batalkanReset);
    document.getElementById('isi-nama-tim').addEventListener('input', perbaruiHitungNama);
    document.getElementById('tombol-masuk').addEventListener('click', masukPanitia);
    document.getElementById('tombol-keluar').addEventListener('click', keluarPanitia);
    document.getElementById('isi-kata-sandi').addEventListener('keydown', function (peristiwa) {
        if (peristiwa.key === 'Enter') {
            masukPanitia();
        }
    });
}

async function muatDataAwal() {
    try {
        kondisi = await panggilApi('/api/panitia/data');
    } catch (galat) {
        if (galat.status === 401) {
            tampilkanFormLogin('');
        } else {
            document.getElementById('info-panitia').textContent = galat.message;
        }
        return;
    }

    tampilkanIsiPanitia();
    perbaruiSemuaTampilan();

    clearInterval(penghitungWaktu);
    penghitungWaktu = setInterval(function () {
        if (document.visibilityState === 'visible') {
            muatUlangData();
        }
    }, JEDA_PERBARUI_MS);

    if (!pendengarSudahDipasang) {
        pendengarSudahDipasang = true;
        document.addEventListener('visibilitychange', function () {
            if (document.visibilityState === 'visible' && kondisi !== null) {
                muatUlangData();
            }
        });
    }
}

export async function mulaiPanitia() {
    isiPilihanJumlahTim();
    pasangPenanganKlik();
    await muatDataAwal();
}
