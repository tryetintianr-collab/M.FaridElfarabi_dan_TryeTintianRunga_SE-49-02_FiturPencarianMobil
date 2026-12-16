// ==========================================================
// APLIKASI: menyiapkan data, menjalankan pencarian, benchmark
// ==========================================================
const $ = id => document.getElementById(id);
const UKURAN = [100, 1000, 5000, 10000, 50000, 100000];
const TIDAK_ADA = "~tidak ada~";     // target yang pasti tidak ada (untuk worst case)

let dataAcak = [];                   // data tanpa urutan  -> untuk Linear Search
let dataUrut = [];                   // data urut by name  -> untuk Binary Search

// Pengacak sederhana dengan seed tetap, supaya hasil uji bisa diulang
function buatRng(seed) {
  return function () {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

// Mengambil n data dari dataset asli:
// n <= jumlah data asli -> sampling (ambil acak tanpa duplikat)
// n >  jumlah data asli -> pakai semua data lalu duplikasi acak (bootstrap)
function ambilData(n) {
  const rng = buatRng(42);

  const asli = DATA_MOBIL.map(function (baris) {
    return {
      name: baris[0],
      key: String(baris[0]).toLowerCase(),
      fuel: baris[1],
      transmission: baris[2]
    };
  });

  for (let i = asli.length - 1; i > 0; i--) {          // acak urutan (Fisher-Yates)
    const j = Math.floor(rng() * (i + 1));
    const tmp = asli[i];
    asli[i] = asli[j];
    asli[j] = tmp;
  }

  if (n <= asli.length) return asli.slice(0, n);

  const hasil = asli.slice();

  while (hasil.length < n) {
    hasil.push(asli[Math.floor(rng() * asli.length)]);
  }

  return hasil;
}

// Ukuran yang diuji mengikuti pilihan di bagian 1
function ukuranDipilih() {
  return $("n").value === "all" ? UKURAN : [Number($("n").value)];
}

function siapkanData() {
  // "Semua n": pencarian di bagian 2 memakai data terbesar
  const daftar = ukuranDipilih();
  const n = daftar[daftar.length - 1];
  dataAcak = ambilData(n);
  const mulai = performance.now();
  dataUrut = mergeSort(dataAcak);                      // sorting dihitung terpisah
  const waktuSort = performance.now() - mulai;

  $("dinfo").textContent =
    "Dataset CarDekho: " + DATA_MOBIL.length.toLocaleString("id") +
    " baris asli → dipakai n = " + n.toLocaleString("id") +
    (n > DATA_MOBIL.length
      ? " (sebagian hasil duplikasi/bootstrap)"
      : " (sampling)") +
    ". Waktu Merge Sort: " + waktuSort.toFixed(2) + " ms.";
}

// ---------- Fitur cari mobil ----------
function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;"
  }[c]));
}

function cariMobil() {
  const namaAlgoritma = $("algo").value;

  const algoritma = pilihAlgoritma(namaAlgoritma);

  const data = namaAlgoritma === "binary" ? dataUrut : dataAcak;
  const target = $("q").value.trim().toLowerCase();

  const mulai = performance.now();
  const hasil = algoritma.cari(data, target);
  const waktu = performance.now() - mulai;

  const mobil = hasil.indeks >= 0 ? data[hasil.indeks] : null;

  $("res").innerHTML =
    '<div class="stats">' +
      '<div class="stat"><b class="' + (mobil ? "ok" : "bad") + '">' +
        (mobil ? "Ditemukan" : "Tidak ada") +
      '</b><span>Status</span></div>' +

      '<div class="stat"><b>' +
        hasil.langkah.toLocaleString("id") +
      '</b><span>Jumlah perbandingan</span></div>' +

      '<div class="stat"><b>' +
        (waktu * 1000).toFixed(1) +
        ' µs</b><span>Waktu pencarian</span></div>' +

      '<div class="stat"><b>' +
        (mobil ? hasil.indeks : "-") +
      '</b><span>Indeks</span></div>' +
    '</div>' +

    (mobil
      ? '<p><b>' + esc(mobil.name) + '</b><br>' +
        '<span class="note">Bahan bakar: ' +
        esc(mobil.fuel) +
        ' · Transmisi: ' +
        esc(mobil.transmission) +
        '</span></p>'

      : '<p class="note">Nama harus sama persis (huruf besar/kecil diabaikan).</p>');
}

// ---------- Benchmark ----------
const tunggu = () => new Promise(resolve => setTimeout(resolve, 0));  // beri jeda agar tampilan tidak membeku

// Rata-rata waktu 1 pencarian (dalam mikrodetik). Hanya proses cari() yang diukur.
function rataRataWaktu(algoritma, data, daftarTarget, ulangan) {
  const mulai = performance.now();

  for (let i = 0; i < ulangan; i++) {
    algoritma.cari(data, daftarTarget[i % daftarTarget.length]);
  }

  return (performance.now() - mulai) / ulangan * 1000;
}

function buatSkenario(acak, urut) {
  const rng = buatRng(7);
  const targetAcak = [];

  for (let i = 0; i < 20; i++) {
    targetAcak.push(acak[Math.floor(rng() * acak.length)].key);
  }

  return {
    linear: {
      best: [acak[0].key],
      avg: targetAcak,
      worst: [TIDAK_ADA]
    },

    binary: {
      best: [urut[Math.floor((urut.length - 1) / 2)].key],
      avg: targetAcak,
      worst: [TIDAK_ADA]
    }
  };
}

async function jalankanBenchmark() {
  $("bench").disabled = true;
  $("load").disabled = true;
  $("algo").disabled = true;
  $("n").disabled = true;

  const hasil = {};

  for (const n of ukuranDipilih()) {
    $("prog").textContent =
      "Mengukur n = " + n.toLocaleString("id") + " …";

    await tunggu();

    const acak = ambilData(n);
    const t0 = performance.now();
    const urut = mergeSort(acak);
    const waktuSort = performance.now() - t0;

    hasil[n] = {
      sort: waktuSort,
      linear: {},
      binary: {}
    };

    const skenario = buatSkenario(acak, urut);

    for (const nama of ["linear", "binary"]) {

      const algoritma = pilihAlgoritma(nama);

      const data = nama === "linear" ? acak : urut;

      const ulangan = nama === "linear"
        ? Math.max(20, Math.floor(4e6 / n))
        : 20000;

      for (const jenis of ["best", "avg", "worst"]) {
        rataRataWaktu(
          algoritma,
          data,
          skenario[nama][jenis],
          200
        );

        hasil[n][nama][jenis] = rataRataWaktu(
          algoritma,
          data,
          skenario[nama][jenis],
          ulangan
        );
      }
    }
    await tunggu();
  }
  $("prog").textContent = "Selesai.";

  $("bench").disabled = false;
  $("load").disabled = false;
  $("algo").disabled = false;
  $("n").disabled = false;

  hasilTerakhir = hasil;
  gambarGrafik(hasil);
  isiTabel(hasil);
  isiAnalisis(hasil);
}

// ---------- Grafik, tabel, analisis (hanya untuk tampilan) ----------
const SERI = [
  ["Linear best", "linear", "best", "--a", "6 4"],
  ["Linear average", "linear", "avg", "--a", "2 3"],
  ["Linear worst", "linear", "worst", "--a", ""],
  ["Binary best", "binary", "best", "--b", "6 4"],
  ["Binary average", "binary", "avg", "--b", "2 3"],
  ["Binary worst", "binary", "worst", "--b", ""]
];

let hasilTerakhir = null;   // simpan hasil benchmark supaya grafik bisa digambar ulang

function gambarGrafik(hasil) {
  // ambil 3 garis (best, average, worst) sesuai algoritma yang dipilih di bagian 2
  const algoDipilih = $("algo").value;
  const seri = SERI.filter(s => s[1] === algoDipilih);

  const W = 760, H = 340, L = 58, R = 14, T = 14, B = 44;

  const pw = W - L - R;
  const ph = H - T - B;

  const ukuran = Object.keys(hasil).map(Number);   // hanya n yang diukur
  const satu = ukuran.length === 1;
  const nilai = [];

  ukuran.forEach(n => {
    seri.forEach(s => {
      nilai.push(Math.max(hasil[n][s[1]][s[2]], 0.001));
    });
  });

  const lo = Math.floor(Math.log10(Math.min(...nilai)));
  const hi = Math.ceil(Math.log10(Math.max(...nilai)));

  const lx = Math.log10(ukuran[0]);
  const hx = Math.log10(ukuran[ukuran.length - 1]);

  const X = n =>
    satu
      ? L + pw / 2                                   // satu n: taruh di tengah
      : L + (Math.log10(n) - lx) / (hx - lx) * pw;

  const Y = v =>
    T + ph -
    (Math.log10(Math.max(v, 0.001)) - lo) /
    ((hi - lo) || 1) * ph;

  let g = "";

  for (let e = lo; e <= hi; e++) {
    const y = Y(Math.pow(10, e));

    g +=
      '<line x1="' + L +
      '" x2="' + (W - R) +
      '" y1="' + y +
      '" y2="' + y +
      '" stroke="var(--line)"/>' +

      '<text x="' + (L - 6) +
      '" y="' + (y + 4) +
      '" text-anchor="end">' +
      Math.pow(10, e) +
      '</text>';
  }

  ukuran.forEach(n => {
    g +=
      '<text x="' + X(n) +
      '" y="' + (H - B + 16) +
      '" text-anchor="middle">' +
      n.toLocaleString("id") +
      '</text>';
  });

  g +=
    '<text x="' + (L + pw / 2) +
    '" y="' + (H - 6) +
    '" text-anchor="middle">Ukuran data n (skala log)</text>' +

    '<text transform="translate(14,' + (T + ph / 2) +
    ') rotate(-90)" text-anchor="middle">' +
    'Waktu per pencarian, µs (skala log)</text>';

  seri.forEach(s => {
    // satu n: gambar garis pendek mendatar supaya best/average/worst bisa dibedakan
    const titik = satu
      ? [-60, 60].map(d =>
          (X(ukuran[0]) + d) + "," + Y(hasil[ukuran[0]][s[1]][s[2]])
        ).join(" ")
      : ukuran.map(n =>
          X(n) + "," + Y(hasil[n][s[1]][s[2]])
        ).join(" ");

    g +=
      '<polyline fill="none" stroke="var(' + s[3] +
      ')" stroke-width="2.5" stroke-dasharray="' +
      s[4] + '" points="' + titik + '"/>';

    ukuran.forEach(n => {
      g +=
        '<circle cx="' + X(n) +
        '" cy="' + Y(hasil[n][s[1]][s[2]]) +
        '" r="3" fill="var(' + s[3] + ')"/>';
    });
  });

  $("chart").innerHTML = g;

  $("legend").innerHTML = seri.map(s =>
    '<span><i style="border-color:var(' + s[3] +
    ');border-top-style:' +
    (s[4] === ""
      ? "solid"
      : s[4] === "6 4"
        ? "dashed"
        : "dotted") +
    '"></i>' + s[0] + '</span>'
  ).join("");
};

// Membuat tabel hasil benchmark (tetap menampilkan Linear dan Binary, semua kasus)
function isiTabel(hasil) {
  const format = v =>
    v < 10
      ? v.toFixed(3)
      : v < 1000
        ? v.toFixed(1)
        : Math.round(v).toLocaleString("id");

  let h =
    '<table><tr><th>n</th>' +
    SERI.map(s => '<th>' + s[0] + ' (µs)</th>').join("") +
    '<th>Merge Sort (ms)</th></tr>';

  Object.keys(hasil).map(Number).forEach(n => {
    h +=
      '<tr><td>' + n.toLocaleString("id") + '</td>' +

      SERI.map(s =>
        '<td>' + format(hasil[n][s[1]][s[2]]) + '</td>'
      ).join("") +

      '<td>' + hasil[n].sort.toFixed(2) + '</td></tr>';
  });

  $("tbl").innerHTML = h + '</table>';
}

// Membuat analisis hasil benchmark
function isiAnalisis(hasil) {
  const ukuran = Object.keys(hasil).map(Number);
  const awal = ukuran[0];
  const akhir = ukuran[ukuran.length - 1];

  const linearWorst = hasil[akhir].linear.worst;
  const binaryWorst = hasil[akhir].binary.worst;

  const naikN = akhir / awal;

  const naikLinear =
    linearWorst / hasil[awal].linear.worst;

  const naikBinary =
    binaryWorst / hasil[awal].binary.worst;

  const selisih = linearWorst - binaryWorst;

  const titikImpas = selisih > 0
    ? Math.ceil(hasil[akhir].sort * 1000 / selisih)
    : null;

  $("analysis").innerHTML =
    '<ul>' +

    (ukuran.length === 1
      ? '<li>Hanya satu ukuran yang diuji. Pilih <b>Semua n</b> untuk melihat pertumbuhan waktu terhadap n.</li>'
      : '<li>Saat n naik ' +
    naikN.toLocaleString("id") +
    '×, waktu Linear worst naik sekitar <b>' +
    naikLinear.toFixed(0) +
    '×</b> (mendekati linear, sesuai O(n)), sedangkan Binary worst naik <b>' +
    naikBinary.toFixed(1) +
    '×</b> (sesuai O(log n)).</li>') +

    '<li>Pada n = ' +
    akhir.toLocaleString("id") +
    ', worst case Linear ≈ <b>' +
    linearWorst.toFixed(1) +
    ' µs</b> vs Binary ≈ <b>' +
    binaryWorst.toFixed(3) +
    ' µs</b> (selisih sekitar ' +
    (binaryWorst > 0
      ? (linearWorst / binaryWorst).toFixed(0)
      : "-") +
    '×).</li>' +

    '<li>Biaya sorting di depan ≈ <b>' +
    hasil[akhir].sort.toFixed(1) +
    ' ms</b>. ' +

    (titikImpas !== null
      ? 'Binary Search baru lebih hemat total setelah kira-kira <b>' +
        titikImpas.toLocaleString("id") +
        ' pencarian</b> pada n ini (titik impas).'
      : 'Titik impas tidak dapat dihitung dari hasil pengukuran ini.') +

    ' Jika hanya mencari sekali, Linear Search lebih murah secara total.</li>' +

    (awal === 100
      ? '<li>Pada n kecil (100) selisih nyaris tak terasa, jadi kesederhanaan Linear Search sudah cukup.</li>'
      : '') +

    '</ul>';
}

// ---------- Hubungkan tombol ----------
$("load").onclick = siapkanData;
$("go").onclick = cariMobil;

$("q").onkeydown = e => {
  if (e.key === "Enter") cariMobil();
};

$("rand").onclick = () => {
  if (dataAcak.length === 0) return;

  $("q").value =
    dataAcak[Math.floor(Math.random() * dataAcak.length)].name;
};

$("bench").onclick = jalankanBenchmark;

function perbaruiPilihan() {
  const nama = pilihAlgoritma($("algo").value).nama;
  $("algoAktif").textContent = nama;
  $("kasusInfo").textContent =
    "Grafik menampilkan: " + nama + " – Best case, Average case, dan Worst case";
  if (hasilTerakhir) gambarGrafik(hasilTerakhir);
}

$("algo").onchange = perbaruiPilihan;
perbaruiPilihan();

siapkanData();