// ---------- 1. Merge Sort (rekursif) ----------
function mergeSort(data) {
  if (data.length <= 1) return data;          // basis: 0 atau 1 data sudah urut
  
  const tengah = Math.floor(data.length / 2);
  const kiri = mergeSort(data.slice(0, tengah));   // urutkan separuh kiri
  const kanan = mergeSort(data.slice(tengah));     // urutkan separuh kanan
  
  return gabung(kiri, kanan);                      // gabungkan dua hasil
}

function gabung(kiri, kanan) {
  const hasil = [];
  let i = 0;
  let j = 0;
  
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
function linearSearch(data, target){
  let langkah = 0;

  for (let i=0; i<data.length; i++){
    langkah++;

    if (data[i].key === target){
      return  [i, langkah];
    }
  }
  return [-1, langkah];
}

const LinearSearch = {
  nama: "Linear Search (iteratif)",

  cari(data, target){
    return linearSearch(data, target);
  }
};

// ---------- 3. Binary Search (REKURSIF) ----------
function binarySearch(data, target, kiri, kanan, hitung) {
  if (kiri > kanan) {
    return -1;                     // basis: area pencarian habis
  }

  const tengah = Math.floor((kiri + kanan) / 2);
  hitung[0]++;;                                // hitung 1 perbandingan

  if (data[tengah].key === target) {
    return tengah;  // basis: ketemu
  }

  if (target < data[tengah].key) {
    return binarySearch(data, target, kiri, tengah - 1, hitung);   // cari di kiri
  }
  return binarySearch(data, target, tengah + 1, kanan, hitung);    // cari di kanan
}

const BinarySearch = {
  nama: "Binary Search (rekursif)",
  cari(data, target) {
    const hitung = [0];
    const indeks = binarySearch(data, target, 0, data.length - 1, hitung);
    return [indeks, hitung[0]];
  },
};

// ---------- 4. Strategy Pattern ----------
function pilihAlgoritma(nama) {
  if (nama == "binary"){
    return BinarySearch;
  } else {
    return LinearSearch;
  }
}
