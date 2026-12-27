# Dashboard Bauran Listrik Indonesia dan ASEAN

Dashboard web satu halaman yang menampilkan sumber pembangkitan listrik di 11 negara ASEAN pada tahun 2000-2024. Dibuat dengan HTML, CSS, JavaScript, dan Chart.js.

**Link aplikasi:** _(isi dengan URL Vercel setelah deployment)_

![Tampilan dashboard di desktop](screenshot/desktop.png)

## Tujuan

Dashboard ini dibuat untuk menjawab tiga pertanyaan:

1. Bagaimana produksi listrik dari tiap sumber energi berubah sejak tahun 2000?
2. Dari sumber apa saja listrik suatu negara dihasilkan pada tahun tertentu?
3. Bagaimana porsi energi terbarukan Indonesia dibandingkan negara ASEAN lain?

## Dataset

| | |
|---|---|
| Nama | Electricity generation by source |
| Sumber | [Our World in Data](https://ourworldindata.org/grapher/electricity-prod-source-stacked), berdasarkan data Ember (2026) dan Energy Institute, Statistical Review of World Energy (2026) |
| Lisensi | CC BY 4.0 |
| Satuan | TWh (terawatt-jam), setara satu miliar kWh |
| Kolom | Negara, kode negara, tahun, dan produksi listrik dari batu bara, gas, minyak, nuklir, air, surya, angin, bioenergi, serta energi terbarukan lainnya |
| Data yang dipakai | 11 negara ASEAN, tahun 2000-2024 |

Catatan pengolahan data:

- File asli disimpan di `data/sumber-owid-listrik.csv`. Skrip `scripts/olah-data.js` menyaringnya menjadi `js/data.js`.
- Tahun 2025 tidak dipakai karena data beberapa negara, termasuk Indonesia, belum lengkap.
- Data Timor-Leste baru tersedia mulai tahun 2003.
- Sel kosong dihitung sebagai 0. Ini hanya terjadi di Kamboja (angin, nuklir, gas) dan Singapura (angin, air).
- Kolom "energi terbarukan lainnya" ditampilkan sebagai "Panas bumi". Menurut sumber data, kolom ini berisi panas bumi, gelombang, dan pasang surut.

## Penjelasan visualisasi

Pilihan **Negara** dan **Tahun** di bagian atas mengubah semua angka dan chart sekaligus. Setiap chart juga memiliki tabel data yang dapat dibuka.

### 1. Line chart: tren produksi listrik menurut sumber

Menampilkan perubahan produksi listrik (TWh) dari batu bara, gas alam, minyak, dan energi terbarukan pada 2000-2024. Garis tegak menandai tahun yang dipilih.

Temuan untuk Indonesia: produksi listrik dari batu bara naik dari 34,0 TWh (2000) menjadi 228,4 TWh (2024), jauh di atas sumber lainnya.

### 2. Pie chart: komposisi sumber listrik

Menampilkan porsi setiap sumber energi terhadap total produksi listrik negara dan tahun yang dipilih. Persentase ditulis di legenda.

Temuan untuk Indonesia tahun 2024: batu bara 61,5%, gas alam 18,5%, air 7,3%, bioenergi, surya, dan angin 6,2%, panas bumi 4,5%, serta minyak 1,9%.

### 3. Bar chart: porsi energi terbarukan negara ASEAN

Membandingkan porsi energi terbarukan dalam produksi listrik antarnegara, diurutkan dari yang tertinggi. Negara yang dipilih diberi warna hijau.

Temuan tahun 2024: Laos tertinggi dengan 76,7%, sedangkan Indonesia berada di urutan 7 dari 11 negara dengan 18,1%.

## Struktur proyek

```
index.html              halaman dashboard
css/style.css           tampilan dan tata letak responsif
js/app.js               pembuatan chart, filter, dan tabel
js/data.js              data hasil olahan (dibuat otomatis)
js/vendor/chart.umd.js  Chart.js 4.4.9 (lisensi MIT)
data/                   dataset asli
scripts/olah-data.js    skrip pengolah dataset
screenshot/             tampilan dashboard
```

## Menjalankan secara lokal

Buka `index.html` di browser. Tidak ada yang perlu diinstal.

Untuk mengolah ulang dataset (memerlukan Node.js):

```
node scripts/olah-data.js
```

## Tampilan smartphone

<img src="screenshot/smartphone.png" alt="Tampilan dashboard di smartphone" width="320">
