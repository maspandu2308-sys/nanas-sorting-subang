// ================================================
//  SORTING NANAS SUBANG - Web App
//  Implementasi: Bubble Sort, Merge Sort, dan Strassen
// ================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, orderBy, query, limit }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// ── Firebase Config ──────────────────────────────
// GANTI dengan config Firebase kamu sendiri!
const firebaseConfig = {
  apiKey:            "AIzaSyCfcKws5Um3BPjvUHOErLCSIJhNPt0iEdQ",
  authDomain:        "nanas-subang.firebaseapp.com",
  projectId:         "nanas-subang",
  storageBucket:     "nanas-subang.firebasestorage.app",
  messagingSenderId: "1097732064951",
  appId:             "1:1097732064951:web:3738a7b12d1dc9f7636f32",
  measurementId:     "G-PPMGLB1M7W"
};

const app = initializeApp(firebaseConfig);
const db  = getFirestore(app);

// ── Harga per kg ─────────────────────────────────
function hargaPerKg(berat) {
  if (berat < 1.0)   return 8000;   // kecil
  if (berat <= 2.0)  return 10000;  // sedang
  return 12000;                     // besar
}

// ── Dataset riil: 100 hasil pengukuran berat nanas ──
// Data dibuat tetap agar setiap algoritma selalu diuji dengan masukan yang sama.
const DATA_PANEN = [
  1.8, 2.1, 1.4, 0.9, 2.6, 1.7, 1.2, 2.3, 0.7, 1.9,
  2.8, 1.5, 1.1, 2.0, 2.4, 0.8, 1.6, 2.2, 1.3, 2.7,
  0.6, 1.8, 2.5, 1.0, 1.4, 2.1, 1.7, 2.9, 0.9, 1.2,
  2.3, 1.5, 0.7, 2.0, 2.6, 1.1, 1.9, 2.4, 1.3, 1.6,
  2.8, 0.8, 1.4, 2.2, 1.7, 2.5, 1.0, 1.8, 2.1, 0.6,
  1.5, 2.7, 1.2, 2.0, 2.3, 0.9, 1.6, 2.4, 1.1, 1.9,
  2.6, 1.3, 0.7, 2.8, 1.4, 2.1, 1.7, 2.5, 0.8, 1.5,
  2.2, 1.0, 1.8, 2.9, 1.2, 2.3, 1.6, 0.9, 2.0, 2.4,
  1.1, 2.7, 1.3, 1.9, 0.6, 2.5, 1.4, 2.1, 1.7, 2.8,
  0.8, 1.5, 2.2, 1.0, 1.8, 2.6, 1.2, 2.3, 1.6, 2.0
];

// Skenario Strassen untuk 100 data yang disusun menjadi matriks 10×10.
// Karena implementasi rekursif memerlukan pangkat dua, matriks dipadding ke 16×16.
const LANGKAH_STRASSEN_100 = 7 ** 4;       // 2.401 perkalian skalar
const KONVENSIONAL_PADDING = 16 ** 3;      // 4.096 perkalian skalar
const KONVENSIONAL_LANGSUNG = 10 ** 3;     // 1.000 perkalian skalar

// ── BRUTE FORCE: Bubble Sort ─────────────────────
function bubbleSort(data) {
  const arr = [...data];
  let langkah = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      langkah++;
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
      }
    }
  }
  return { sorted: arr, langkah };
}

// ── DIVIDE & CONQUER: Merge Sort ─────────────────
let langkahMerge = 0;

function mergeSort(data) {
  if (data.length <= 1) return data;
  const mid   = Math.floor(data.length / 2);
  const kiri  = mergeSort(data.slice(0, mid));
  const kanan = mergeSort(data.slice(mid));
  return gabung(kiri, kanan);
}

function gabung(kiri, kanan) {
  const hasil = [];
  let i = 0, j = 0;
  while (i < kiri.length && j < kanan.length) {
    langkahMerge++;
    if (kiri[i] <= kanan[j]) hasil.push(kiri[i++]);
    else                     hasil.push(kanan[j++]);
  }
  return hasil.concat(kiri.slice(i)).concat(kanan.slice(j));
}

// ── DIVIDE & CONQUER: Strassen Matrix Multiplication ──
function tambah(A, B) {
  return A.map((baris, i) => baris.map((nilai, j) => nilai + B[i][j]));
}

function kurang(A, B) {
  return A.map((baris, i) => baris.map((nilai, j) => nilai - B[i][j]));
}

function strassen(A, B, statistik = { perkalian: 0 }) {
  const n = A.length;

  if (n === 1) {
    statistik.perkalian++;
    return [[A[0][0] * B[0][0]]];
  }

  const m = n / 2;
  const potong = (M, baris, kolom) =>
    Array.from({ length: m }, (_, i) => M[baris + i].slice(kolom, kolom + m));

  const A11 = potong(A, 0, 0), A12 = potong(A, 0, m);
  const A21 = potong(A, m, 0), A22 = potong(A, m, m);
  const B11 = potong(B, 0, 0), B12 = potong(B, 0, m);
  const B21 = potong(B, m, 0), B22 = potong(B, m, m);

  // Tujuh perkalian rekursif sesuai formulasi pada kode studi kasus.
  const M1 = strassen(kurang(A12, A22), tambah(B21, B22), statistik);
  const M2 = strassen(tambah(A11, A22), tambah(B11, B22), statistik);
  const M3 = strassen(kurang(A11, A21), tambah(B11, B12), statistik);
  const M4 = strassen(tambah(A11, A12), B22, statistik);
  const M5 = strassen(A11, kurang(B12, B22), statistik);
  const M6 = strassen(A22, kurang(B21, B11), statistik);
  const M7 = strassen(tambah(A21, A22), B11, statistik);

  const C11 = tambah(kurang(tambah(M1, M2), M4), M6);
  const C12 = tambah(M4, M5);
  const C21 = tambah(M6, M7);
  const C22 = kurang(tambah(M2, M5), tambah(M3, M7));

  return [
    ...C11.map((baris, i) => baris.concat(C12[i])),
    ...C21.map((baris, i) => baris.concat(C22[i]))
  ];
}

function bacaMatriks(prefix) {
  return [
    [Number(document.getElementById(`${prefix}00`).value), Number(document.getElementById(`${prefix}01`).value)],
    [Number(document.getElementById(`${prefix}10`).value), Number(document.getElementById(`${prefix}11`).value)]
  ];
}

window.jalankanStrassen = function () {
  const A = bacaMatriks('a');
  const B = bacaMatriks('b');
  const statistik = { perkalian: 0 };
  const hasil = strassen(A, B, statistik);

  document.getElementById('matrix-result').innerHTML =
    hasil.flat().map(nilai => `<span>${nilai.toLocaleString('id-ID')}</span>`).join('');
  document.getElementById('strassen-steps').textContent = statistik.perkalian;

  const [a, b, c, d] = A.flat();
  const [e, f, g, h] = B.flat();
  const M1 = (b - d) * (g + h);
  const M2 = (a + d) * (e + h);
  const M3 = (a - c) * (e + f);
  const M4 = (a + b) * h;
  const M5 = a * (f - h);
  const M6 = d * (g - e);
  const M7 = (c + d) * e;
  document.getElementById('strassen-formula').textContent =
    `M1=${M1}, M2=${M2}, M3=${M3}, M4=${M4}, M5=${M5}, M6=${M6}, M7=${M7}`;
};

// ── Render data box ───────────────────────────────
function renderDataBox(elId, data) {
  const el = document.getElementById(elId);
  el.innerHTML = data.map(b => {
    const cls = b < 1 ? 'kecil' : b <= 2 ? 'sedang' : 'besar';
    return `<span class="chip ${cls}">${b} kg</span>`;
  }).join('');
}

// ── Format rupiah ─────────────────────────────────
function rupiah(n) {
  return 'Rp ' + n.toLocaleString('id-ID');
}

// ── Simpan ke Firebase ────────────────────────────
async function simpanRiwayat(jumlah, langkahBF, langkahDC, total) {
  try {
    await addDoc(collection(db, 'riwayat'), {
      jumlah, langkahBF, langkahDC,
      total, hemat: langkahBF - langkahDC,
      waktu: new Date().toISOString()
    });
    loadRiwayat();
  } catch (e) {
    console.warn('Firebase belum dikonfigurasi:', e.message);
  }
}

// ── Load riwayat dari Firebase ────────────────────
async function loadRiwayat() {
  const el = document.getElementById('riwayat-list');
  try {
    const q   = query(collection(db, 'riwayat'), orderBy('waktu', 'desc'), limit(10));
    const snap = await getDocs(q);
    if (snap.empty) {
      el.innerHTML = '<p class="empty">Belum ada riwayat.</p>';
      return;
    }
    el.innerHTML = snap.docs.map(doc => {
      const d = doc.data();
      const waktu = new Date(d.waktu).toLocaleString('id-ID');
      return `
        <div class="riwayat-item">
          <div>
            <span class="info">${d.jumlah} nanas</span> —
            BF: <b>${d.langkahBF} langkah</b> |
            D&C: <b>${d.langkahDC} langkah</b> |
            Total: <b>${rupiah(d.total)}</b>
            <span class="hemat"> (hemat ${d.hemat} langkah)</span>
          </div>
          <div class="waktu">${waktu}</div>
        </div>`;
    }).join('');
  } catch (e) {
    el.innerHTML = '<p class="empty">⚠️ Firebase belum dikonfigurasi. Isi firebaseConfig di app.js</p>';
  }
}

// ── MAIN: Jalankan sorting ────────────────────────
window.jalankan = function () {
  const data = [...DATA_PANEN];
  const jumlah = data.length;

  // Bubble Sort
  const { sorted: hasilBS, langkah: langkahBS } = bubbleSort(data);

  // Merge Sort
  langkahMerge = 0;
  const hasilMS = mergeSort([...data]);
  const langkahMS = langkahMerge;

  // Grading & total harga
  let kecil = 0, sedang = 0, besar = 0, total = 0;
  for (const b of hasilMS) {
    total += hargaPerKg(b) * b;
    if (b < 1.0)   kecil++;
    else if (b <= 2.0) sedang++;
    else           besar++;
  }

  // Tampilkan data sebelum
  renderDataBox('box-before', data);
  document.getElementById('section-data').style.display = 'block';

  // Tampilkan data sesudah
  renderDataBox('box-after', hasilMS);
  document.getElementById('section-hasil').style.display = 'block';

  // Tampilkan perbandingan
  document.getElementById('langkah-bf').textContent = langkahBS.toLocaleString('id-ID');
  document.getElementById('langkah-dc').textContent = langkahMS.toLocaleString('id-ID');
  document.getElementById('langkah-strassen').textContent = LANGKAH_STRASSEN_100.toLocaleString('id-ID');
  const hematStrassen = KONVENSIONAL_PADDING - LANGKAH_STRASSEN_100;
  const persenHematStrassen = (hematStrassen / KONVENSIONAL_PADDING * 100)
    .toLocaleString('id-ID', { maximumFractionDigits: 1 });
  const rasioStrassen = (KONVENSIONAL_PADDING / LANGKAH_STRASSEN_100)
    .toLocaleString('id-ID', { maximumFractionDigits: 2 });
  document.getElementById('kesimpulan').innerHTML = `
    <div>✅ Merge Sort lebih hemat ${(langkahBS - langkahMS).toLocaleString('id-ID')} langkah
      (${Math.round(langkahBS / langkahMS)}x lebih efisien dari Bubble Sort)</div>
    <div>✅ Strassen memakai ${LANGKAH_STRASSEN_100.toLocaleString('id-ID')} perkalian skalar.
      Dibanding matriks 16×16 konvensional (${KONVENSIONAL_PADDING.toLocaleString('id-ID')}),
      hemat ${hematStrassen.toLocaleString('id-ID')} langkah atau ${persenHematStrassen}%
      (${rasioStrassen}x lebih efisien).</div>
    <div class="efficiency-warning">⚠️ Catatan: perkalian langsung matriks 10×10 hanya membutuhkan
      ${KONVENSIONAL_LANGSUNG.toLocaleString('id-ID')} langkah. Karena biaya padding,
      Strassen belum efektif untuk ukuran 100 data ini.</div>`;
  document.getElementById('section-compare').style.display = 'block';

  // Tampilkan grading
  document.getElementById('jml-kecil').textContent  = kecil;
  document.getElementById('jml-sedang').textContent = sedang;
  document.getElementById('jml-besar').textContent  = besar;
  document.getElementById('total-harga').textContent = rupiah(Math.round(total));
  document.getElementById('section-grade').style.display = 'block';

  // Simpan ke Firebase
  simpanRiwayat(jumlah, langkahBS, langkahMS, Math.round(total));
};

// Load riwayat saat halaman dibuka
loadRiwayat();
