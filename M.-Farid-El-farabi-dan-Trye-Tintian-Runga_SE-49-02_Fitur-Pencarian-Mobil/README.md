# Pencarian Mobil Bekas: Linear Search vs Binary Search

Aplikasi web (HTML + JavaScript murni, tanpa library) untuk fitur pencarian mobil berdasarkan `name` pada aplikasi showroom mobil bekas online.
Dataset: [Vehicle Dataset from CarDekho](https://www.kaggle.com/datasets/nehalbirla/vehicle-dataset-from-cardekho) (file `CAR DETAILS FROM CAR DEKHO.csv`, 4.340 baris, kolom yang dipakai: `name`, `fuel`, `transmission`).

**Anggota kelompok:** M. Farid El-farabi dan Trye Tintian Runga (SE-49-02), tambahkan NIM

## Cara menjalankan
Buka `src/index.html` di browser (klik dua kali). Tidak perlu instalasi dan tidak perlu internet. Data asli sudah tertanam di `src/data.js`.

1. Pilih ukuran data (n), klik **Siapkan data**.
2. Ketik nama mobil, pilih algoritma, klik **Cari**. Hasilnya menampilkan jumlah perbandingan dan waktu.
3. Klik **Jalankan benchmark** untuk membuat grafik dan tabel running time.

## Struktur kode (sengaja dibuat sederhana)
| File | Isi |
|---|---|
| `src/algoritma.js` | Merge Sort, Linear Search (iteratif), Binary Search (rekursif), dan Strategy Pattern. **Inti tugas ada di sini.** |
| `src/app.js` | Menyiapkan data (sampling/bootstrap), fitur pencarian, benchmark, grafik |
| `src/data.js` | Data asli CarDekho: `[name, fuel, transmission]` |
| `src/index.html`, `src/style.css` | Tampilan |

Penjelasan singkat algoritma:
- **Linear Search (iteratif):** `for` dari indeks 0, bandingkan satu per satu sampai ketemu.
- **Binary Search (rekursif):** lihat elemen tengah; jika target lebih kecil cari di kiri, jika lebih besar cari di kanan; fungsi memanggil dirinya sendiri dengan area yang separuh. Berhenti saat ketemu atau area habis.
- **Merge Sort:** bagi dua, urutkan masing-masing, gabungkan. Dipakai karena `sort()` bawaan dilarang.
- **Strategy Pattern:** `LinearSearch` dan `BinarySearch` sama-sama punya `cari(data, target)` yang mengembalikan `{ indeks, langkah }`, jadi bisa ditukar lewat dropdown lewat `pilihAlgoritma()` tanpa mengubah kode pemanggil.

## Metodologi pengujian
- **Ukuran data:** n = 100, 1.000, 5.000, 10.000, 50.000, 100.000. Untuk n ≤ 4.340 diambil sampling acak dari data asli; untuk n > 4.340 seluruh data asli dipakai lalu ditambah duplikasi acak (bootstrap).
- **Pengukuran:** `performance.now()` hanya membungkus pemanggilan `cari()`. Hasilnya rata-rata dari banyak pengulangan (setelah pemanasan). Waktu sorting dicatat terpisah.
- **Skenario:**
  - **Best:** target di indeks pertama (Linear) atau elemen tengah (Binary), yaitu ketemu pada perbandingan pertama.
  - **Average:** 20 target acak yang ada di data.
  - **Worst:** target yang tidak ada di data, sehingga Linear memeriksa semua data dan Binary menyempit sampai habis.

## Kelas kompleksitas
| Algoritma | Best | Average | Worst | Syarat |
|---|---|---|---|---|
| Linear Search | Ω(1) | O(n) | O(n) | Tidak ada |
| Binary Search | Ω(1) | O(log n) | O(log n) | Data terurut |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | - |

## Hasil
(Tempel screenshot dari folder `screenshots/`.)

![Grafik running time](screenshots/grafik.png)

## Analisis perbandingan
(Isi dengan angka hasil ukur kelompok. Bahas: pertumbuhan waktu Linear vs Binary saat n naik; selisih pada n kecil vs besar; pengaruh biaya sorting dan titik impas; kesesuaian hasil dengan kelas kompleksitas.)

## Mini ADR: Kapan memakai Linear vs Binary Search?
- **Konteks:** admin showroom mencari unit berdasarkan `name` dari ribuan mobil bekas.
- **Keputusan:**
  - **Linear Search** cukup bila data kecil, sering berubah, atau pencarian hanya dilakukan sekali/sedikit kali (tidak ada biaya sorting).
  - **Binary Search** lebih unggul bila data besar dan dicari berulang kali: sorting O(n log n) dibayar sekali, lalu tiap pencarian O(log n).
- **Konsekuensi:** Binary Search butuh data selalu terurut. Jika sering tambah/hapus data, biaya menjaga urutan harus diperhitungkan.
- **Titik impas:** ditampilkan otomatis oleh aplikasi setelah benchmark.
