// ================================================
//  SORTING NANAS SUBANG - Web App
//  Implementasi: Brute Force vs Divide & Conquer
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

// ── Generate data acak ───────────────────────────
function generateNanas(jumlah) {
  return Array.from({ length: jumlah }, () =>
    Math.round(Math.random() * 27 + 3) / 10  // 0.3 – 3.0 kg, 1 desimal
  );
}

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

// ── Render data box ───────────────────────────────
function renderDataBox(elId, data) {
  const el = document.getElementById(elId);
  el.innerHTML = data.map(b => {
    const cls = b < 1 ? 'kecil' : b <= 2 ? 'sedang' : 'besar';
    return `<span class="${cls}">${b} kg</span>`;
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
  const jumlah = parseInt(document.getElementById('jumlah').value) || 20;
  const data   = generateNanas(jumlah);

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
  document.getElementById('kesimpulan').textContent =
    `✅ Merge Sort lebih hemat ${(langkahBS - langkahMS).toLocaleString('id-ID')} langkah ` +
    `(${Math.round(langkahBS / langkahMS)}x lebih efisien dari Bubble Sort)`;
  document.getElementById('section-compare').style.display = 'block';

  // Tampilkan grading
  document.getElementById('jml-kecil').textContent  = kecil  + ' buah';
  document.getElementById('jml-sedang').textContent = sedang + ' buah';
  document.getElementById('jml-besar').textContent  = besar  + ' buah';
  document.getElementById('total-harga').textContent = rupiah(Math.round(total));
  document.getElementById('section-grade').style.display = 'block';

  // Simpan ke Firebase
  simpanRiwayat(jumlah, langkahBS, langkahMS, Math.round(total));
};

// Load riwayat saat halaman dibuka
loadRiwayat();
