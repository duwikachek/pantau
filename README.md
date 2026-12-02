# FamSafe - Aplikasi Keamanan Keluarga (Frontend Android)

Aplikasi pemantauan keamanan anak (*Child Monitoring & Sentinel Telemetry*) berbasis **React + TypeScript + Tailwind CSS** yang dipaketkan langsung untuk **Android (Capacitor)**, dikembangkan mengacu pada spesifikasi **[design.md](file:///c:/ai/Project/keamanan-keluarga/design.md/DESIGN.md)** dan **[prd.md.md](file:///c:/ai/Project/keamanan-keluarga/prd.md.md)**.

---

## 📱 Arsitektur Aplikasi (Dual Persona)

Sesuai **PRD Bagian 1 & 5**, aplikasi ini mengintegrasikan dua peran utama dalam satu ekosistem terpadu:

1. **Aplikasi Orang Tua (Parent Sentinel)**
   - **Dashboard Lokasi Real-Time**: Peta taktikal gelap (*Dark Tactical Radar Map*) dengan geofence sekolah (*Emerald*) dan rumah (*Crimson*), indikator status baterai, akurasi GPS satelit, dan tombol *Cari Sekarang (On-Demand GPS)*.
   - **Kontrol Cepat Telemetri**:
     - *Dengar Sekitar*: Sesi audio darurat dengan visualizer frekuensi dan batas waktu 2 menit (*PRD FR-6*).
     - *Minta Izin Layar (Live Screen)*: Permintaan berbagi layar WebRTC dengan prompt persetujuan di HP anak (*PRD FR-4*).
     - *Bunyikan Alarm*: Sirine darurat di HP anak.
     - *Kunci HP Sementara*: Pembatasan akses gawai saat belajar/tidur.
   - **Riwayat Rute & Timeline Perhentian**: Bento grid metrik (Total Jarak 8.4 km, Waktu di Luar, Titik Perhentian) dan simulasi rute GPS interaktif.
   - **Screen Time & Batas Aplikasi**: Banner persetujuan tambahan waktu layar (contoh: Google Classroom +30 menit), kuota harian per aplikasi, toggle kunci instan, dan aturan jam belajar/tidur.
   - **Peringatan AI Anti-Cyberbullying**: On-Device AI detector v4.2 Local ML dengan panduan diskusi orang tua untuk kata kasar dan kontak asing mencurigakan.
   - **Pairing & Manajemen Perangkat**: Kode numerik 6-digit dengan countdown 10 menit, scanner QR tactical dark, dan matriks izin (*Permission Checklist*).

2. **Aplikasi Anak (Child Sentinel)**
   - **Transparansi Penuh (Bukan Diam-diam)**: Notifikasi permanen Android bahwa perangkat dipantau oleh orang tua (*PRD FR-1.7*).
   - **Halaman "Apa yang Sedang Dipantau"**: Keterbukaan data lokasi, kuota waktu layar, dan AI anti-bullying (*PRD FR-8.1*).
   - **Tombol SOS Darurat ("Saya Merasa Tidak Aman")**: Tombol besar taktil untuk menyiarkan sinyal bahaya, koordinat lokasi, dan sirine langsung ke orang tua (*PRD FR-8.3*).
   - **Pengajuan Tambahan Waktu**: Form permintaan waktu layar yang langsung muncul di HP orang tua.
   - **Log Transparansi Pemantauan**: Catatan aktivitas kapan orang tua mengecek lokasi atau meminta akses.

---

## 🛠️ Cara Menjalankan Aplikasi

### 1. Menjalankan di Mode Web / Mobile Preview
```bash
# Jalankan Vite Dev Server
npm run dev
```
Buka browser pada `http://localhost:5173`. Anda dapat menggunakan tombol toggle di bar bagian atas untuk berganti antara **HP Orang Tua** dan **HP Anak**.

### 2. Membangun untuk Produksi Web
```bash
npm run build
```

### 3. Membuka di Android Studio & Membangun APK
```bash
# Sinkronkan aset web ke Android
npx cap sync android

# Buka proyek native di Android Studio
npx cap open android
```
Dari Android Studio:
- Pilih menu **Build > Build Bundle(s) / APK(s) > Build APK(s)** untuk menghasilkan file `.apk`.
- Atau jalankan langsung di emulator Android / HP fisik via USB Debugging.

---

## 📁 Struktur Direktori Proyek

```
keamanan-keluarga/
├── android/                         # Proyek Native Android (Capacitor)
│   ├── app/src/main/AndroidManifest.xml
│   └── ...
├── src/
│   ├── components/
│   │   ├── Header.tsx               # Header aplikasi dengan pemilih profil anak
│   │   ├── BottomNav.tsx            # Navigasi 4 tab aplikasi orang tua
│   │   ├── DeviceModeBanner.tsx     # Switcher mode simulasi HP Orang Tua vs HP Anak
│   │   ├── TacticalRadarMap.tsx     # Peta SVG radar taktikal dark mode & geofence
│   │   ├── RouteHistorySheet.tsx    # Bottom sheet riwayat rute & timeline stop
│   │   ├── LiveScreenModal.tsx      # Simulasi live screen WebRTC & MediaProjection
│   │   ├── ListenAudioModal.tsx     # Simulasi dengar suara sekitar & visualizer
│   │   └── Toast.tsx                # Notifikasi interaktif
│   ├── context/
│   │   └── AppContext.tsx           # State management & telemetri terpadu
│   ├── views/
│   │   ├── parent/
│   │   │   ├── LocationView.tsx     # Layar Lokasi & Telemetri
│   │   │   ├── ScreenTimeView.tsx   # Layar Screen Time & Batas Aplikasi
│   │   │   ├── AiAlertsView.tsx     # Layar Peringatan AI Anti-Cyberbullying
│   │   │   └── PairingView.tsx      # Layar Pairing Kode 6 Digit & QR
│   │   └── child/
│   │       ├── ChildSentinelView.tsx       # Tampilan Transparansi HP Anak
│   │       ├── ChildSosModal.tsx           # Modal SOS Darurat Anak
│   │       └── ChildRequestTimeModal.tsx   # Modal Permintaan Waktu Tambahan
│   ├── types/
│   │   └── index.ts                 # TypeScript type definitions
│   ├── App.tsx                      # Root App component
│   ├── main.tsx                     # Entry point
│   └── index.css                    # Tailwind CSS v4 styling & theme tokens
├── capacitor.config.json            # Konfigurasi Capacitor Android
├── tailwind.config.js               # Tailwind design system configuration
├── package.json                     # Node dependencies & scripts
└── prd.md.md                        # Dokumen PRD
```

