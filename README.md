# GameEdu — DOLAN (ASALink Arena · Versi Mobile Siswa)

Aplikasi **Progressive Web App (PWA)** versi mobile siswa untuk platform game edukasi **ASALink Arena** dengan branding **DOLAN** (*Digital Olah Logika Ajar Nusantara* — *"Main sambil mikir"*).

Dikembangkan oleh Program Studi **Pendidikan Teknologi Informasi, Universitas Nurul Huda**.

---

## Anggota Kelompok

| Peran | Nama Mahasiswa | NIM |
| :--- | :--- | :--- |
| **Ketua Kelompok** | *(Isi Nama Ketua Kelompok)* | *(Isi NIM)* |
| Anggota 1 | *(Isi Nama Anggota 1)* | *(Isi NIM)* |
| Anggota 2 | *(Isi Nama Anggota 2)* | *(Isi NIM)* |
| Anggota 3 | *(Isi Nama Anggota 3)* | *(Isi NIM)* |

> **Catatan Pengumpulan:** 1 kelompok (4 mahasiswa) = 1 repository GitHub (`GameEdu`, visibility **public**), kolaborasi melalui *branch* dan *pull request*.

---

## Fitur Utama

1. **Splash Screen DOLAN** — Layar biru `#2F5FE8` dengan logo blok 4-warna berbintang, tagline *"Main sambil mikir"*, progress bar pemuatan, dan transisi otomatis ke Beranda.
2. **Beranda Siswa** — Profil singkat (`RA · XI IPA 2`), kartu sesi kelas aktif (*Speed Clash · Matematika · Bab 3*), pintasan masuk kode room, 3 kartu statistik mingguan (Poin, Peringkat, Akurasi), dan daftar Latihan Mandiri.
3. **Masuk Arena (`ASALink Arena`)** — Input kode room 6 digit berspasi (`482 913` untuk Speed Clash, `731 504` untuk Rebut Sawah), input nama panggilan, pemindai QR kamera (`BarcodeDetector` + `jsQR` fallback + simulasi demo), dan validasi kode.
4. **Mode Speed Clash** — Layar soal *real-time* dengan timer mundur, 4 tombol jawaban warna-warni 2x2 (`A` `#A5B4FC`, `B` `#FDBA74`, `C` `#5EEAD4`, `D` `#F9A8D4`), skor berbasis kecepatan, layar hasil & pembahasan langkah demi langkah, serta ringkasan peringkat akhir.
5. **Mode Territory Grid / "Rebut Sawah" (Tim)** —
   - **Layar Kapten:** Papan grid 5×5 interaktif untuk Tim Komering (`A`), Tim Ogan (`B`), Tim Musi (`C`), dan Tim Lematang (`D`), petak tersedia bertanda tunas bersebelahan, serta petak tengah emas **Lumbung 500**.
   - **Layar Diskusi Tim:** Soal Bab 2 Fungsi dengan timer, pemungutan suara anggota tim (*"3 suara"*), penanda *"Saran"*, tombol kirim khusus Kapten, dan Papan Hasil Panen Sementara.
6. **Halaman Pendukung & Offline PWA** — Latihan mandiri per bab, Peringkat kelas 32 siswa (`XI IPA 2`), Profil & reset data demo, Notifikasi, indikator status offline, serta tombol pemasangan PWA (`vite-plugin-pwa`).

---

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite
- **Routing:** React Router (`react-router-dom`)
- **Styling:** Tailwind CSS v4 + Motion (`motion/react`) + Lucide Icons
- **PWA:** `vite-plugin-pwa` (Web App Manifest, Workbox Service Worker, ikon 192×192 / 512×512 / maskable / Apple Touch Icon)
- **QR Scanner:** Native `BarcodeDetector` + `jsQR`

---

## Cara Instalasi, Menjalankan, dan Build

### Prasyarat
- Node.js versi 18 atau lebih baru
- npm

### Langkah-langkah

```bash
# 1. Install seluruh dependensi
npm install

# 2. Jalankan server pengembangan (port 3000)
npm run dev

# 3. Verifikasi tipe TypeScript
npm run lint

# 4. Build aplikasi produksi & Service Worker PWA
npm run build

# 5. Pratinjau hasil build produksi
npm run preview
```

---

## Struktur Folder

```text
├── public/
│   ├── apple-touch-icon.png
│   ├── icon.svg
│   ├── pwa-192x192.png
│   ├── pwa-512x512.png
│   └── pwa-maskable-512x512.png
├── src/
│   ├── components/       # Komponen UI reusable (QuestionCard, AnswerButton, Timer, GridBoard, BottomNav, StatCard, dll)
│   ├── data/             # Data mock JSON (soal Matematika Bab 3, Fungsi Bab 2, Biologi Bab 2, siswa, tim, leaderboard)
│   ├── hooks/            # Custom hooks (usePWAInstall, useOnlineStatus, useStudentState)
│   ├── pages/            # Halaman aplikasi (Splash, Beranda, MasukArena, SpeedClash, RebutSawah, Latihan, Peringkat, Profil, Notifikasi)
│   ├── services/         # Service layer (gameService.ts) dengan persistensi localStorage, siap diintegrasikan ke API/WebSocket
│   ├── types/            # Definisi TypeScript
│   ├── App.tsx           # Konfigurasi routing
│   ├── index.css         # Konfigurasi Tailwind CSS & tipografi
│   └── main.tsx          # Entry point + registrasi Service Worker PWA
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Kode Room Demo

- **`482 913`** — *Speed Clash* (Matematika Bab 3 · Barisan dan Deret, 10 soal)
- **`731 504`** — *Rebut Sawah* (Matematika Bab 2 · Fungsi & Komposisi, mode tim 5×5)
