# Scraper video

Gunakan Node.js 24 dan FFprobe. Jalankan `npm ci`, lalu `node run.mjs 1` untuk mengambil satu halaman. Jalankan `node download.mjs "URL_VIDEO"` untuk mengunduh satu video dan memeriksa file MP4.

`results.jsonl` memuat 63 entri. Parameter URL selain `viewkey` dihapus dari salinan publik untuk melindungi alamat IP dan token sementara. URL bertanda tangan perlu diambil ulang sebelum digunakan. `direct.txt` memuat tautan proxy yang diuji untuk satu video. Ketersediaannya dapat berubah.

## Pencarian dan DownloadAll

Gunakan Node.js 24.2 atau lebih baru. Jalankan `npm ci` sekali. FFprobe hanya diperlukan untuk menyimpan dan memeriksa video.

```sh
node search.mjs xnxx "cooking" 1
node search.mjs pornhub "cooking" 1
node --test
```

Nomor halaman dimulai dari 1 dan boleh dihilangkan. Hasil JSON berisi situs, ID, judul, URL, dan gambar mini jika tersedia. Untuk memakai hasil pertama dari pencarian di shell Bash, jalankan perintah berikut.

```sh
node search.mjs xnxx "cooking" > search-results.json
url=$(node -p "require('./search-results.json')[0].url")
node downloadall.mjs "$url"
node download.mjs "$url"
```

Dua perintah terakhir mengirim URL video ke DownloadAll secara terpisah. Gunakan `downloadall.mjs` untuk memperoleh tautan saja. Gunakan `download.mjs` untuk menyimpan MP4 dan metadata JSON di direktori kerja. Tautan proxy dapat kedaluwarsa. Jalankan hanya untuk konten yang boleh Anda unduh.
