# Scraper video

Gunakan Node.js 24 dan FFprobe. Jalankan `npm ci`, lalu `node run.mjs 1` untuk mengambil satu halaman. Jalankan `node download.mjs "URL_VIDEO"` untuk mengunduh satu video dan memeriksa file MP4.

`results.jsonl` memuat 63 entri. Parameter URL selain `viewkey` dihapus dari salinan publik untuk melindungi alamat IP dan token sementara. URL bertanda tangan perlu diambil ulang sebelum digunakan. `direct.txt` memuat tautan proxy yang diuji untuk satu video. Ketersediaannya dapat berubah.
