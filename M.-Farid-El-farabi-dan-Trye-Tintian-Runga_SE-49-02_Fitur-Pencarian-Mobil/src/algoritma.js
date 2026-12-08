// ==========================================================
// ALGORITMA (ditulis sendiri, tanpa sort()/indexOf()/find())
// ==========================================================

// ---------- 1. Merge Sort (rekursif) ----------
// Dipakai untuk mengurutkan data berdasarkan name sebelum Binary Search.
function mergeSort(data) {
  if (data.length <= 1) return data;          // basis: 0 atau 1 data sudah urut
  const tengah = Math.floor(data.length / 2);
  const kiri = mergeSort(data.slice(0, tengah));   // urutkan separuh kiri
  const kanan = mergeSort(data.slice(tengah));     // urutkan separuh kanan
  return gabung(kiri, kanan);                      // gabungkan dua hasil
}

function gabung(kiri, kanan) {
  const hasil = [];
  let i = 0, j = 0;
  while (i < kiri.length && j < kanan.length) {
    if (kiri[i].key <= kanan[j].key) { 
      hasil.push(kiri[i]); 
      i++; 
    }else { 
      hasil.push(kanan[j]); 
      j++; }
  }

  while (i < kiri.length) {
    hasil.push(kiri[i]); 
    i++; 
  }

  while (j < kanan.length) { 
    hasil.push(kanan[j]); 
    j++; 
  }
  return hasil;
}

// ---------- 2. Linear Search (ITERATIF) ----------
// Cek satu per satu dari awal sampai ketemu. Data tidak perlu urut.
const LinearSearch = {
  nama: "Linear Search (iteratif)",
  cari(data, target) {
    let langkah = 0;
    for (let i = 0; i < data.length; i++) {         // memeriksa data satu persatu dari awal
      langkah++;                                   // hitung 1 perbandingan

      if (data[i].key === target) return { 
        indeks: i, 
        langkah: langkah 
      };
    }
    return { 
      indeks: -1, 
      langkah: langkah 
    };       // tidak ketemu
  }
};

// ---------- 3. Binary Search (REKURSIF) ----------
// Data HARUS sudah urut. Tiap langkah membuang separuh data.
function binaryRekursif(data, target, kiri, kanan, hitung) {
  if (kiri > kanan) 
    return -1;                     // basis: area pencarian habis
  const tengah = Math.floor((kiri + kanan) / 2);
  hitung.langkah++;                                // hitung 1 perbandingan

  if (data[tengah].key === target) {
    return tengah;  // basis: ketemu
  }

  if (target < data[tengah].key) {
    return binaryRekursif(data, target, kiri, tengah - 1, hitung);   // cari di kiri
  }
  return binaryRekursif(data, target, tengah + 1, kanan, hitung);    // cari di kanan
}

const BinarySearch = {
  nama: "Binary Search (rekursif)",
  cari(data, target) {
    const hitung = { 
      langkah: 0 
    };
    const indeks = binaryRekursif(data, target, 0, data.length - 1, hitung);
    return { 
      indeks: indeks, 
      langkah: hitung.langkah };
  }
};

// ---------- 4. Strategy Pattern ----------
// Kedua algoritma punya "kontrak" yang sama: cari(data, target) -> { indeks, langkah }.
// Kode pemanggil cukup memilih objek, tanpa peduli algoritma di dalamnya.
function pilihAlgoritma(nama) {
  if (nama == "binary"){
    return BinarySearch;
  } else {
    return LinearSearch
  }
}
