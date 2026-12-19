
function mergeSort(data) {
  if (data.length <= 1) return data;          
  
  const tengah = Math.floor(data.length / 2);
  const kiri = mergeSort(data.slice(0, tengah));   
  const kanan = mergeSort(data.slice(tengah));     
  
  return gabung(kiri, kanan);                     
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


function linearSearch(data, target) {
  let langkah = 0;
  let i = 0;

  while (i < data.length) {
    langkah++;

    if (data[i].key === target) {
      return [i, langkah];
    }
    i = i + 1;
  }
  return [-1, langkah];
}

const LinearSearch = {
  nama: "Linear Search (iteratif)",

  cari(data, target){
    return linearSearch(data, target);
  }
};


function binarySearch(data, target, kiri, kanan, hitung) {
  if (kiri > kanan) {
    return -1;                     
  }

  const tengah = Math.floor((kiri + kanan) / 2);
  hitung[0]++;;                                

  if (data[tengah].key === target) {
    return tengah;  
  }

  if (target < data[tengah].key) {
    return binarySearch(data, target, kiri, tengah - 1, hitung);   
  } else {
    return binarySearch(data, target, tengah + 1, kanan, hitung);    
  }
}

const BinarySearch = {
  nama: "Binary Search (rekursif)",
  cari(data, target) {
    const hitung = [0];
    const indeks = binarySearch(data, target, 0, data.length - 1, hitung);
    return [indeks, hitung[0]];
  },
};

function pilihAlgoritma(nama) {
  if (nama == "binary"){
    return BinarySearch;
  } else {
    return LinearSearch;
  }
}
