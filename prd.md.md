# PRD: Aplikasi Keamanan Keluarga (Pemantauan Perangkat Anak)

| | |
|---|---|
| **Versi** | 0.1 (Draft) |
| **Tanggal** | 11 November 2026 |
| **Status** | Untuk review |
| **Nama kerja** | FamSafe (placeholder) |

---

## 1. Ringkasan Produk

Aplikasi keamanan keluarga yang terdiri dari dua aplikasi:

- **Aplikasi Orang Tua (Parent App)**: dashboard untuk memantau dan mengelola perangkat anak.
- **Aplikasi Anak (Child App)**: terpasang di HP anak, mengumpulkan data sesuai izin dan menampilkan secara jelas kepada anak apa yang sedang dipantau.

Nilai utama: membantu orang tua melindungi anak dari risiko online (konten berbahaya, cyberbullying, penipuan, predator) dan risiko offline (lokasi), sambil membangun kebiasaan digital yang sehat.

## 2. Latar Belakang & Masalah

- Orang tua sulit mengetahui apa yang anak lihat, dengan siapa mereka berinteraksi, dan di mana mereka berada setelah sekolah.
- Anak terpapar cyberbullying, grooming, penipuan online, konten tidak pantas, dan kecanduan gawai.
- Solusi yang ada sering terlalu rumit, terlalu mahal, atau bersifat diam-diam sehingga merusak kepercayaan keluarga dan melanggar kebijakan toko aplikasi.

## 3. Tujuan & Metrik Keberhasilan

| Tujuan | Metrik | Target (6 bulan pasca-launch) |
|---|---|---|
| Pairing mudah | Waktu dari instal hingga perangkat anak terhubung | < 3 menit, tingkat sukses > 85% |
| Nilai harian | DAU/MAU Parent App | > 35% |
| Keandalan lokasi | Update lokasi sukses dalam interval yang dijanjikan | > 95% |
| Keandalan alert | Latensi alert keamanan (kejadian → push ke orang tua) | p95 < 30 detik |
| Kepercayaan | Rating toko aplikasi | ≥ 4,3 |
| Retensi | Retensi D30 pengguna orang tua | > 30% |
| Kepatuhan | Pelanggaran kebijakan toko aplikasi | 0 |

**Non-tujuan (v1):** pemantauan tersembunyi/stealth, pemantauan pasangan/dewasa, penyimpanan konten pribadi anak di server, pemblokiran konten tingkat jaringan (VPN filter) di MVP.

## 4. Persona

1. **Ibu Rina (38), orang tua pekerja**: anak SD kelas 5, ingin tahu anak sudah sampai sekolah/rumah dan tidak terlalu lama bermain game.
2. **Pak Andi (44), anak remaja 15 tahun**: khawatir cyberbullying dan kenalan online yang mencurigakan, tapi tidak ingin merusak hubungan dengan anak.
3. **Dimas (11) / Salsa (15), anak**: ingin tahu apa saja yang dilihat orang tua, ingin privasi yang wajar sesuai usia, butuh tombol darurat saat merasa tidak aman.

## 5. Prinsip Desain Produk

1. **Transparan, bukan diam-diam.** Aplikasi anak punya ikon terlihat dan notifikasi permanen "Perangkat ini dipantau oleh orang tua". Tidak ada mode sembunyi.
2. **Terbuka bagi anak.** Anak dapat melihat daftar fitur aktif dan data apa yang dibagikan.
3. **Sesuai usia.** Tingkat pengawasan berbeda untuk anak <13, 13–15, dan 16–17 tahun.
4. **Minimasi data.** Hanya kumpulkan data yang dibutuhkan; konten sensitif diproses di perangkat sebisa mungkin.
5. **Peringatan, bukan pengawasan total.** AI menandai risiko, orang tua tidak perlu membaca semua percakapan.
6. **Aman untuk dipakai di lingkungan rumah tangga rentan.** Ada kontrol agar aplikasi tidak disalahgunakan (lihat bagian 11).

## 6. Lingkup

### 6.1 Platform
| | Android | iOS |
|---|---|---|
| Parent App | Ya | Ya |
| Child App | Ya (fitur penuh) | Terbatas (lokasi, Screen Time via FamilyControls API, SOS). Mirroring dan notifikasi sosial tidak tersedia karena batasan platform |

### 6.2 Fitur MVP (v1.0)
Pairing, GPS & riwayat rute, geofence, aktivitas aplikasi & screen time, SOS, notifikasi alert keamanan dasar, 1 anak.

### 6.3 Fitur v1.x
Sinkronisasi notifikasi sosial + deteksi AI, live screen, dengar suara sekitar, multi-perangkat (hingga 5).

---

## 7. Kebutuhan Fungsional

Prioritas: **P0** = wajib MVP, **P1** = v1.x, **P2** = nanti.

### 7.1 Pairing & Manajemen Perangkat (FR-1)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-1.1 | Orang tua membuat akun (email/nomor HP + OTP) | P0 |
| FR-1.2 | Orang tua membuat kode pairing sekali pakai (6 digit, berlaku 10 menit) atau QR | P0 |
| FR-1.3 | Anak memasukkan kode di Child App, lalu layar persetujuan menampilkan fitur apa yang akan aktif | P0 |
| FR-1.4 | Alur onboarding izin berurutan dengan penjelasan alasan tiap izin dalam bahasa sederhana | P0 |
| FR-1.5 | Satu akun mengelola hingga 5 perangkat anak; tiap anak punya profil (nama, usia, avatar) | P1 |
| FR-1.6 | Orang tua dapat memutus pairing; anak juga dapat melihat tombol "Keluar dari pemantauan" yang memberi notifikasi ke orang tua | P0 |
| FR-1.7 | Child App menampilkan notifikasi permanen dan ikon yang tidak dapat disembunyikan | P0 |
| FR-1.8 | Deteksi jika aplikasi dihapus/izin dicabut, lalu kirim alert ke orang tua | P0 |

### 7.2 Pelacakan Lokasi GPS (FR-2)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-2.1 | Lokasi terkini di peta dengan tingkat akurasi, baterai, dan waktu update terakhir | P0 |
| FR-2.2 | Tombol "Cari sekarang" meminta update lokasi on-demand (push → perangkat anak merespons) | P0 |
| FR-2.3 | Riwayat rute harian (retensi default 30 hari) dengan timeline perhentian | P0 |
| FR-2.4 | Geofence (rumah, sekolah, area berisiko): notifikasi masuk/keluar | P0 |
| FR-2.5 | Mode hemat baterai adaptif (interval dinamis berdasarkan gerak/diam) | P0 |
| FR-2.6 | Notifikasi baterai rendah dan lokasi terakhir yang diketahui | P1 |
| FR-2.7 | Fitur "Kontak keamanan": kontak tepercaya (kakek/nenek, wali) menerima lokasi saat SOS | P1 |

### 7.3 Aktivitas Aplikasi & Kesehatan Digital (FR-3)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-3.1 | Laporan penggunaan aplikasi (durasi, frekuensi buka) harian/mingguan | P0 |
| FR-3.2 | Batas waktu layar per aplikasi/kategori dan jadwal (jam belajar, jam tidur) | P0 |
| FR-3.3 | Anak dapat meminta tambahan waktu; orang tua menyetujui/menolak dari notifikasi | P1 |
| FR-3.4 | Blokir/izinkan aplikasi tertentu | P1 |
| FR-3.5 | Notifikasi saat anak memasang aplikasi baru (dengan peringkat usia aplikasi) | P1 |

### 7.4 Live Screen (FR-4)

> **Batasan teknis:** Android mewajibkan persetujuan pengguna di perangkat (dialog MediaProjection) untuk setiap sesi berbagi layar. iOS membutuhkan pengguna memulai broadcast sendiri. Karena itu fitur ini dirancang sebagai **sesi berbagi layar berbasis permintaan**, bukan streaming tersembunyi terus-menerus.

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-4.1 | Orang tua mengirim permintaan "Lihat layar"; perangkat anak menampilkan prompt dan anak menyetujui | P1 |
| FR-4.2 | Selama sesi, perangkat anak menampilkan indikator jelas (banner/ikon merah) "Layar sedang dibagikan ke Ibu" | P1 |
| FR-4.3 | Streaming via WebRTC, latensi target < 2 detik; tidak ada perekaman di server | P1 |
| FR-4.4 | Sesi dibatasi durasi (default 10 menit, dapat diperpanjang) dan dicatat di log aktivitas yang dapat dilihat anak | P1 |
| FR-4.5 | Anak dapat menghentikan sesi kapan saja | P1 |
| FR-4.6 | Tampilan "status aplikasi yang sedang aktif" ringan (tanpa video) tersedia sepanjang waktu sebagai alternatif privasi | P1 |

### 7.5 Sinkronisasi Notifikasi Sosial & Anti-Cyberbullying (FR-5)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-5.1 | Membaca notifikasi dari aplikasi sosial terpilih (Facebook, Instagram, Messenger, WhatsApp, TikTok, dll.) via NotificationListenerService (Android) setelah persetujuan eksplisit | P1 |
| FR-5.2 | Klasifikasi AI **di perangkat** untuk: perundungan/pelecehan, ujaran kebencian, ajakan seksual/grooming, penipuan/phishing, konten kekerasan/self-harm | P1 |
| FR-5.3 | Orang tua menerima **alert ringkas** (kategori, aplikasi, tingkat keparahan, cuplikan pendek untuk pesan berisiko tinggi), bukan feed seluruh percakapan | P1 |
| FR-5.4 | Tingkat keterbukaan sesuai usia: <13 th → cuplikan penuh pada pesan berisiko; 13–15 th → kategori + cuplikan terbatas; 16–17 th → hanya kategori + saran percakapan kecuali risiko tinggi | P1 |
| FR-5.5 | Saran tindakan untuk orang tua ("Cara mengobrol dengan anak tentang ini", tautan ke layanan pengaduan) | P1 |
| FR-5.6 | Alert untuk kata kunci self-harm menyertakan sumber bantuan dan panduan komunikasi | P1 |
| FR-5.7 | Daftar kecualian: orang tua tidak menerima notifikasi dari kontak/aplikasi yang anak tandai sebagai konselor/psikolog (opsional, P2) | P2 |

### 7.6 Dengar Suara Sekitar / Mode Darurat (FR-6)

> **Catatan desain:** Fitur mendengarkan mikrofon dari jarak jauh tanpa sepengetahuan anak termasuk kategori perilaku yang dilarang kebijakan Google Play dan App Store untuk aplikasi pemantauan. Karena itu fitur ini dirancang **terlihat oleh anak** dan berfokus pada skenario darurat.

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-6.1 | Orang tua mengirim permintaan "Dengar sekitar"; perangkat anak menampilkan notifikasi/indikator mikrofon aktif yang jelas dan bunyi pemberitahuan singkat | P1 |
| FR-6.2 | Mode **SOS**: anak menekan tombol darurat (atau tekan tombol power 5×) → perangkat otomatis mengirim lokasi dan membuka kanal audio satu arah ke orang tua/kontak keamanan | P1 |
| FR-6.3 | Durasi sesi maksimum (default 2 menit per permintaan, SOS hingga 10 menit); perpanjangan memicu notifikasi baru ke anak | P1 |
| FR-6.4 | Audio dialirkan langsung ke perangkat orang tua dan **disimpan hanya secara lokal di perangkat orang tua** (opsional, atas pilihan orang tua), tanpa penyimpanan di server | P1 |
| FR-6.5 | Setiap sesi tercatat di log yang juga dapat dilihat anak | P1 |
| FR-6.6 | Fitur dapat dinonaktifkan oleh anak ≥16 th dengan notifikasi ke orang tua (kebijakan dapat dikonfigurasi) | P2 |

### 7.7 Alert & Notifikasi (FR-7)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-7.1 | Push notification real-time (FCM/APNs) untuk: geofence, SOS, baterai rendah, aplikasi dihapus, alert AI, permintaan waktu tambahan | P0 |
| FR-7.2 | Pengaturan tingkat keparahan dan jam tenang untuk orang tua | P1 |
| FR-7.3 | Ringkasan mingguan (email/push): screen time, tempat yang dikunjungi, kejadian risiko | P1 |

### 7.8 Transparansi untuk Anak (FR-8)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-8.1 | Halaman "Apa yang dipantau" di Child App: daftar fitur aktif dan terakhir kali digunakan | P0 |
| FR-8.2 | Log aktivitas pemantauan (permintaan lokasi, sesi layar, sesi audio) yang dapat dilihat anak | P0 |
| FR-8.3 | Tombol SOS dan "Saya merasa tidak aman" yang selalu tersedia | P0 |
| FR-8.4 | Anak dapat melaporkan penyalahgunaan (misalnya pemantauan di luar kesepakatan) dan menemukan sumber bantuan | P1 |

---

## 8. Izin Perangkat (Permission Matrix)

| Izin | Platform | Digunakan untuk | Wajib? | Catatan |
|---|---|---|---|---|
| Lokasi (foreground + background) | Android/iOS | GPS, geofence, SOS | Ya | Sertakan Prominent Disclosure sesuai kebijakan Play |
| Notifikasi Push | Keduanya | Alert real-time | Ya | |
| Notification Listener | Android | Sinkronisasi notifikasi sosial | Opsional (fitur 7.5) | Aktivasi manual oleh anak/orang tua di Setelan |
| Usage Access | Android | Statistik aplikasi | Ya (fitur 7.3) | |
| Accessibility Service | Android | Hanya bila dibutuhkan untuk blokir aplikasi; **hindari jika ada alternatif** | Opsional | Perlu deklarasi & justifikasi ke Google Play |
| Screen Capture (MediaProjection) | Android | Live screen | Per sesi | Persetujuan tiap sesi |
| Mikrofon | Keduanya | Dengar sekitar/SOS | Opsional | Aktif hanya saat sesi + indikator |
| Kontak | Android/iOS | Kontak keamanan | Opsional | Hanya untuk memilih kontak tepercaya |
| Kamera & Foto | – | – | **Tidak diminta di v1** | Dalam konsep awal izin ini dikaitkan dengan "pencermian layar", padahal tidak diperlukan; hapus untuk meminimalkan data dan risiko penolakan review |

## 9. Kebutuhan Non-Fungsional

| Area | Kebutuhan |
|---|---|
| **Performa** | Update lokasi p95 < 5 detik setelah permintaan "Cari sekarang"; latensi live screen < 2 detik pada 4G |
| **Baterai** | Konsumsi tambahan Child App < 5% per hari pada penggunaan normal |
| **Ketersediaan** | Backend uptime 99,9%; push alert dengan retry dan fallback |
| **Keamanan** | TLS 1.3; enkripsi data diam (AES-256); end-to-end encryption untuk audio/layar (WebRTC DTLS-SRTP); autentikasi MFA untuk orang tua; token perangkat berputar; penyimpanan kunci di Keystore/Keychain |
| **Privasi** | Konten percakapan dan audio tidak disimpan di server; pemrosesan AI di perangkat; retensi lokasi 30 hari (dapat dikonfigurasi, dapat dihapus) |
| **Skalabilitas** | 1 juta keluarga aktif dalam 12 bulan; event lokasi ~ 200 juta/hari |
| **Kompatibilitas** | Android 8.0+ (API 26), iOS 16+ |
| **Lokalisasi** | Bahasa Indonesia (utama), Inggris; zona waktu WIB/WITA/WIT |
| **Aksesibilitas** | WCAG 2.1 AA untuk Parent App |
| **Observabilitas** | Crash reporting, metrik latensi alert, dashboard kesehatan pairing |

## 10. Arsitektur Tingkat Tinggi

```
[Child App]  --(HTTPS/MQTT/WebSocket)-->  [API Gateway] --> [Auth Service]
   |  - Location service (FusedLocation)         |-> [Device & Pairing Service]
   |  - UsageStats collector                     |-> [Location Service + TimescaleDB/PostGIS]
   |  - NotificationListener + on-device ML      |-> [Alert & Rules Engine (geofence, AI alert)]
   |  - Screen capture / Mic (per sesi)          |-> [Notification Service (FCM/APNs)]
   |                                             |-> [Signaling Server (WebRTC) + TURN/STUN]
[Parent App] <-- push / realtime channel --------|-> [Analytics & Reporting]
```

- **Realtime:** WebSocket/MQTT untuk status perangkat; WebRTC untuk live screen dan audio (peer-to-peer dengan TURN fallback, tanpa perekaman server).
- **Penyimpanan:** PostgreSQL (akun, profil, pengaturan), TimescaleDB/PostGIS (lokasi), object storage hanya untuk aset non-sensitif.
- **AI:** Model klasifikasi teks ringan (on-device, TFLite/Core ML) untuk bahasa Indonesia dan Inggris, termasuk slang dan singkatan; evaluasi berkala untuk false positive/negative.
- **Mesin aturan:** geofence, jadwal layar, dan batas waktu dievaluasi di perangkat bila memungkinkan agar tetap berjalan saat offline.

## 11. Privasi, Keamanan & Kepatuhan

### 11.1 Mitigasi penyalahgunaan (anti-stalkerware)
- Child App tidak dapat disembunyikan atau disamarkan (tidak ada ikon palsu/nama netral).
- Notifikasi permanen di perangkat anak selama pemantauan aktif.
- Pairing hanya dengan persetujuan anak di perangkat anak; verifikasi usia orang tua dan anak (anak harus terdaftar ≤17 th; usia 18+ tidak dapat dipantau).
- Deteksi pola penyalahgunaan (satu akun memantau perangkat dewasa) dan penangguhan akun.
- Halaman bantuan bagi korban pemantauan tanpa izin.

### 11.2 Regulasi & kebijakan (perlu validasi tim hukum)
- **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)**: data anak termasuk data yang pemrosesannya memerlukan persetujuan orang tua/wali; kewajiban notifikasi kebocoran data, DPO bila relevan, hak subjek data (akses, hapus).
- **Regulasi pelindungan anak di sistem elektronik di Indonesia** (termasuk aturan turunan terbaru dari Komdigi): tinjau persyaratan terbaru sebelum rilis.
- **Kebijakan Google Play**: kebijakan *Stalkerware*/aplikasi pemantauan, Prominent Disclosure & persetujuan untuk lokasi background, deklarasi penggunaan Accessibility/Notification Listener, kebijakan Families.
- **Apple App Store**: batasan API, kebijakan Kids Category dan penggunaan FamilyControls (perlu entitlement).
- Kebijakan privasi dan syarat layanan dalam bahasa sederhana, versi terpisah ringkas untuk anak.
- Pertimbangkan GDPR/COPPA bila ekspansi lintas negara.

### 11.3 Data
| Data | Lokasi penyimpanan | Retensi |
|---|---|---|
| Lokasi | Server (terenkripsi) | 30 hari (default) |
| Statistik aplikasi | Server | 90 hari |
| Isi notifikasi sosial | Diproses di perangkat; hanya cuplikan alert yang dikirim | 30 hari untuk alert |
| Audio sesi | Aliran langsung; simpan lokal di perangkat orang tua (opsional) | Dikelola orang tua |
| Layar | Aliran langsung; tidak direkam | Tidak ada |

## 12. Alur Pengguna Utama

**A. Pairing**
1. Orang tua daftar → buat profil anak → dapat kode/QR.
2. Anak menginstal Child App → memasukkan kode → membaca layar "Apa yang akan dipantau" → menyetujui.
3. Onboarding izin satu per satu → perangkat muncul "Terhubung" di dashboard.

**B. Cari anak**
Parent App → "Cari sekarang" → push ke perangkat → lokasi baru muncul di peta ≤ 5 detik → timeline rute hari ini.

**C. Alert cyberbullying**
Notifikasi masuk di perangkat anak → klasifikasi AI di perangkat → risiko tinggi → alert ke orang tua dengan kategori + cuplikan sesuai tier usia → saran cara mengobrol dengan anak.

**D. SOS**
Anak menekan SOS → lokasi + audio langsung ke orang tua dan kontak keamanan → orang tua dapat menelepon atau menghubungi nomor darurat.

## 13. Monetisasi (Usulan)

| Paket | Isi |
|---|---|
| Gratis | 1 anak, lokasi terkini, riwayat 3 hari, geofence 2 titik |
| Premium Keluarga | Hingga 5 perangkat, riwayat 30 hari, alert AI, live screen, dengar sekitar/SOS, laporan mingguan |

Langganan bulanan/tahunan via Google Play Billing/App Store; uji coba 7 hari.

## 14. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Penolakan/penghapusan dari toko aplikasi | Tinggi | Desain transparan, deklarasi izin lengkap, tinjauan kebijakan sebelum submit |
| Penyalahgunaan sebagai stalkerware | Tinggi | Bagian 11.1; moderasi akun; kebijakan penggunaan |
| Pembatasan baterai oleh vendor Android (Xiaomi, Oppo, Vivo) | Tinggi | Panduan whitelist otomatis per vendor; foreground service; deteksi dan alert layanan dimatikan |
| Batasan iOS | Sedang | Fokus fitur iOS yang didukung; komunikasikan perbedaan fitur secara jelas |
| False positive AI | Sedang | Threshold dapat diatur, umpan balik "tidak relevan", evaluasi berkala |
| Kebocoran data anak | Tinggi | Enkripsi, minimasi data, pentest berkala, program bug bounty, rencana respons insiden |
| Dampak terhadap hubungan orang tua-anak | Sedang | Konten edukasi, fitur transparansi, rekomendasi kesepakatan keluarga ("family agreement") |
| Biaya TURN/streaming | Sedang | Peer-to-peer dahulu, batas durasi sesi |

## 15. Rencana Rilis

| Fase | Durasi (estimasi) | Isi |
|---|---|---|
| 0. Discovery & legal | 4 minggu | Riset pengguna, tinjauan hukum & kebijakan toko, prototipe UX |
| 1. MVP | 12–14 minggu | Pairing, GPS, geofence, screen time, SOS, alert dasar (Android + Parent App Android/iOS) |
| 2. Beta tertutup | 4 minggu | 100–300 keluarga, pengukuran baterai dan akurasi |
| 3. v1.1 | 10–12 minggu | Notifikasi sosial + AI, live screen, dengar sekitar |
| 4. iOS Child App | 8–10 minggu | Lokasi, Screen Time API, SOS |
| 5. v1.2 | – | Multi-anak, laporan mingguan, kontak keamanan, optimasi |

## 16. Kriteria Penerimaan (Contoh)

- **FR-2.2:** Diberikan perangkat anak online, ketika orang tua menekan "Cari sekarang", maka lokasi baru ditampilkan dalam ≤ 5 detik (p95) atau status "perangkat offline" beserta lokasi terakhir.
- **FR-4.2:** Diberikan sesi berbagi layar aktif, maka indikator "Layar sedang dibagikan" terlihat di perangkat anak sepanjang sesi.
- **FR-6.1:** Diberikan permintaan "Dengar sekitar", maka perangkat anak menampilkan indikator mikrofon dan notifikasi sebelum audio dialirkan.
- **FR-1.7:** Child App tidak dapat disembunyikan dari daftar aplikasi dan notifikasi permanen tidak dapat dihapus tanpa menonaktifkan pemantauan (yang memicu alert ke orang tua).

## 17. Pertanyaan Terbuka

1. Apakah target utama usia anak 6–12 atau juga remaja 13–17? (Memengaruhi tingkat keterbukaan alert.)
2. Apakah live screen & dengar sekitar akan dirilis di v1 atau menunggu hasil review toko aplikasi?
3. Siapa penyedia model AI klasifikasi (bangun sendiri vs. SDK pihak ketiga) dan bagaimana dataset bahasa Indonesia disiapkan?
4. Apakah ada kebutuhan integrasi dengan sekolah (misalnya jadwal belajar, notifikasi kehadiran)?
5. Model harga final dan kebutuhan pembayaran lokal (QRIS, e-wallet, pulsa)?
6. Perlu fitur pengelolaan banyak orang tua/wali per anak (ayah, ibu, kakek/nenek)?

## 18. Lampiran: Glosarium

- **Pairing:** proses menghubungkan perangkat anak ke akun orang tua.
- **Geofence:** batas area virtual yang memicu notifikasi saat dimasuki/ditinggalkan.
- **MediaProjection:** API Android untuk menangkap layar, wajib persetujuan pengguna.
- **WebRTC:** teknologi streaming real-time peer-to-peer.
- **Stalkerware:** aplikasi pemantauan tersembunyi tanpa sepengetahuan orang yang dipantau; dilarang oleh toko aplikasi.
