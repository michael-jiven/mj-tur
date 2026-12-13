MJ TUR - cara pasang di Cloudflare Pages
1. Masuk dash.cloudflare.com > Workers & Pages > Create > Pages > Upload assets.
2. Beri nama project, lalu unggah SELURUH isi folder ini (index.html, style.css, folder img).
3. Setelah jadi, buka Custom domains > Set up a domain > isi mj-tur.my.id.

Isi folder:
- index.html : struktur halaman + JavaScript (data dan fungsi ada di dalamnya)
- style.css  : seluruh gaya tampilan
- img/       : ikon, background, banner, poster arsip, dan poster vanguard

Menambah poster VANGUARD:
1. Unggah gambar ke img/vanguard/ (contoh s11.jpg).
2. Di index.html cari const POSTER_VANGUARD_SEJARAH lalu tambahkan/aktifkan barisnya.
3. Ganti SEASON_VANGUARD_AKTIF untuk menentukan poster yang tampil di beranda.
Unggah ulang ke Cloudflare Pages setelah perubahan.
