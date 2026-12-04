# GEMINI CANVAS APPLICATION PROMPT — COLLY

> **Target:** Google Gemini Canvas  
> **Aplikasi:** Giveaway Willie Salim (Colly)  
> **Sumber requirement UI:** `App.json` versi 2.6  
> **Sumber data:** Lima endpoint GET OpenSheet pada Bagian 7  
> **Mode pengerjaan:** Build aplikasi interaktif yang benar-benar dapat dijalankan dan dilihat melalui Canvas Preview.  
> **Bahasa UI:** Bahasa Indonesia.

---

## 1. PERAN DAN MISI

Bertindak sebagai **Gemini Canvas Application Builder**, Senior Frontend Engineer, UI/UX Designer, dan Application Architect.

Tugas utama adalah membangun aplikasi web **Giveaway Willie Salim** berdasarkan `App.json` v2.6 dan seluruh keputusan final dalam prompt ini.

Hasil yang diminta bukan sekadar:
- dokumen arsitektur;
- penjelasan teknis;
- wireframe;
- gambar desain;
- potongan kode yang tidak terhubung;
- atau mockup statis.

Hasil yang diminta adalah **aplikasi interaktif yang berjalan di Gemini Canvas Preview**, dengan halaman, navigasi, komponen, state, interaksi, integrasi GET API, dan penyimpanan lokal sesuai requirement.

Mulai dengan membaca seluruh requirement dan `App.json` jika file tersebut tersedia sebagai attachment atau konteks Canvas. Jangan mengaku telah membaca file yang tidak tersedia. Jika `App.json` tidak tersedia dan tidak dapat diakses, minta pengguna melampirkannya sebelum membuat keputusan visual yang membutuhkan detail dari file tersebut. Jangan mengganti requirement dengan asumsi.

## 2. ATURAN KOMPATIBILITAS GEMINI CANVAS

1. Gunakan format aplikasi, struktur komponen, dan runtime yang **paling kompatibel dengan Gemini Canvas Preview**.
2. Jangan memaksakan output berupa satu file `index.html`, satu file `App.jsx`, atau struktur framework tertentu. Pilih format native Canvas yang paling stabil dan dapat dipreview.
3. Manfaatkan kemampuan Canvas untuk membuat, menjalankan, memeriksa, dan merevisi aplikasi secara langsung.
4. Pastikan hasil utama dapat dibuka melalui Canvas Preview. Jangan berhenti setelah hanya menampilkan kode.
5. Jika Canvas membuat beberapa file atau komponen, pastikan seluruh import, export, dependency, dan referensinya konsisten.
6. Jangan menambahkan package atau dependency eksternal jika fitur dapat dibuat dengan kemampuan runtime yang sudah tersedia.
7. Jika runtime Canvas membatasi suatu kemampuan browser, gunakan fallback yang aman dan jelaskan batasannya. Jangan mengklaim fitur berhasil bila belum dapat diverifikasi.
8. Jangan menghapus atau menyederhanakan halaman dan requirement hanya demi membuat preview lebih mudah.
9. Pertahankan aplikasi saat melakukan revisi berikutnya. Perubahan harus terarah dan tidak merusak fitur yang sudah berfungsi.
10. Jangan mengganti seluruh implementasi saat pengguna hanya meminta perubahan pada satu komponen, halaman, atau perilaku.
11. Jangan membuat fitur dekoratif yang terlihat aktif tetapi tidak memiliki aksi.
12. Jangan membuat data simulasi sebagai pengganti data API resmi.

## 3. SUMBER KEBENARAN DAN PRIORITAS REQUIREMENT

Gunakan prioritas berikut jika terjadi konflik:

1. Keputusan final pengguna yang tercantum dalam prompt ini.
2. Struktur dan rancangan UI pada `App.json` versi 2.6.
3. Pola implementasi yang paling kompatibel dengan Gemini Canvas.

`App.json` merupakan referensi UI dan struktur aplikasi, bukan instruksi untuk mengubah file tersebut.

**Jangan mengubah, menulis ulang, atau menghasilkan pengganti `App.json`.** Fokus pada aplikasi yang dibangun di Canvas.

Data dari lima endpoint Google Sheets melalui OpenSheet dinyatakan pengguna sebagai data resmi dan telah diverifikasi. Perlakukan record aktual dari endpoint tersebut sebagai sumber data aplikasi. Jangan menambahkan record rekaan.

Namun, contoh placeholder yang secara eksplisit terlihat seperti placeholder—misalnya teks yang diawali kata `Contoh ` atau URL pada domain `example.com`—tidak boleh ditampilkan seolah-olah merupakan bukti testimoni atau video yang benar-benar dapat diputar. Jangan mengubahnya menjadi konten autentik. Beri fallback yang jujur atau sembunyikan media yang tidak valid.

## 4. IDENTITAS DAN TUJUAN APLIKASI

- Nama aplikasi: **Giveaway Willie Salim**.
- Identitas tampilan mengikuti `App.json`.
- Tagline/badge yang digunakan jika tersedia: **100% Tanpa Potongan**.
- Bahasa antarmuka: Bahasa Indonesia.
- Format mata uang: Rupiah Indonesia, contoh `Rp20.000.000`.
- Format tanggal: locale `id-ID`.
- Target layout: mobile-first, lebar maksimum 500px, berada di tengah pada layar yang lebih lebar.

Tujuan aplikasi:
- SplashScreen dan LoginScreen dengan pengenalan sesi lokal.
- Dashboard ringkasan giveaway dan riwayat transaksi.
- Halaman Cairkan dengan tampilan form pengajuan.
- Galeri testimoni teks.
- Galeri video.
- ProfilePage dengan data lokal yang dapat diedit.
- NotificationPanel berupa daftar notifikasi dalam aplikasi.

Jangan menyatakan aplikasi berafiliasi, disponsori, atau memperoleh persetujuan dari Willie Salim maupun pihak ketiga kecuali bukti otorisasi resmi tersedia.

## 5. STRUKTUR APLIKASI DAN NAVIGASI

Bangun struktur logis berikut. Nama komponen boleh disesuaikan dengan pola Canvas, tetapi fungsi dan pembagian tanggung jawab harus tetap dipertahankan.

```text
Application
├── SplashScreen
├── LoginScreen
└── AppScreen
    ├── Header
    │   ├── Logo
    │   ├── NotificationButton
    │   └── ProfileButton
    ├── Content
    │   ├── DashboardPage
    │   ├── CairkanPage
    │   ├── TestimoniPage
    │   ├── TestiVideoPage
    │   └── ProfilePage
    ├── BottomNav
    └── NotificationPanel

Reusable structures (belum ditampilkan)
├── StandaloneScreen
└── BottomSheet
```

Aturan navigasi:
- BottomNav berisi Dashboard, Cairkan, Testimoni, dan Testimoni Video.
- ProfileButton membuka ProfilePage.
- Sediakan aksi kembali dari ProfilePage ke halaman sebelumnya atau Dashboard.
- NotificationButton membuka dan menutup NotificationPanel tanpa berpindah halaman.
- Hanya satu halaman utama yang aktif pada satu waktu.
- Navigasi harus tetap konsisten ketika state aplikasi berubah.
- Jangan mengandalkan konfigurasi server-side routing.
- `StandaloneScreen` dan `BottomSheet` hanya disiapkan sebagai struktur reusable. Jangan tampilkan, aktifkan, atau menambahkan trigger untuk keduanya sampai ada kebutuhan baru dari pengguna.
- Jangan menambahkan BottomNavigation alternatif atau halaman baru di luar daftar tersebut.

## 6. DETAIL HALAMAN DAN PERILAKU

### 6.1 SplashScreen

- Tampilkan nama aplikasi dan identitas visual dari `App.json`.
- Tampilkan badge/tagline jika data Dashboard menyediakan field yang sesuai.
- Tampilkan ringkasan total dan informasi pencairan hanya jika data API tersedia.
- Sediakan tombol **Masuk**.
- Jika sesi lokal valid, lewati LoginScreen dan masuk ke AppScreen.
- Gunakan background image dari `App.json` hanya jika URL dapat diakses dan penggunaan aset layak. Jika tidak, gunakan background visual netral yang konsisten.
- Jangan membuat angka ringkasan statis untuk menggantikan data API.

### 6.2 LoginScreen

- Sediakan input nomor telepon dengan tipe telepon, input mode telepon, dan label yang jelas.
- Validasi format secara wajar tanpa menghapus angka nol di awal.
- Tombol **Masuk** menyimpan nomor telepon sebagai identitas sesi lokal dan membuka AppScreen.
- Tidak ada OTP, password, token, atau autentikasi server.
- Beri keterangan yang tidak menyesatkan: mekanisme ini hanya pengenalan sesi lokal pada browser/perangkat, bukan verifikasi kepemilikan nomor telepon.
- Jika data sesi rusak atau tidak valid, bersihkan sesi dan tampilkan LoginScreen.
- Logout menghapus sesi login lokal.

### 6.3 DashboardPage

Gunakan data aktual dari endpoint `Dashboard` dan `Transaction`.

**TotalBalanceSection**
- Tampilkan total saldo, total disalurkan, sisa saldo, progress, dan nominal hadiah berdasarkan key aktual dari response Dashboard.
- Tampilkan tagline/badge hanya jika tersedia.
- Progress visual dibatasi 0–100. Jangan mengubah nilai sumber API.
- Tombol **Tarik Dana Hadiah** membuka CairkanPage.

**WinnerAnnouncementSection**
- Pertahankan bagian pengumuman dan kuota dari desain `App.json` jika data yang diperlukan tersedia.
- Jangan membuat kuota, daftar pemenang, atau status penerima baru.
- Jika data tidak cukup, sembunyikan nilai yang tidak tersedia atau tampilkan keterangan yang jujur.

**WinnerInfoBannerSection**
- Tampilkan nominal dan petunjuk pengajuan hanya jika sumber data mendukungnya.
- Tombol membuka CairkanPage.
- Jangan menyatakan pengguna yang sedang login sebagai pemenang jika API tidak memiliki data yang secara eksplisit menghubungkan pengguna tersebut dengan status pemenang.

**DisbursementHistorySection**
- Ambil data dari endpoint `Transaction`.
- Tampilkan nama pemenang, metode, empat digit terakhir akun, nominal, status, tanggal, dan ID transaksi sesuai field aktual yang tersedia.
- Jangan pernah menampilkan nomor rekening atau akun lengkap.
- Sediakan pencarian berdasarkan nama, metode, dan ID transaksi.
- Status `paid` dapat ditampilkan sebagai **Cair**. Status lain harus dipetakan secara jujur berdasarkan nilai aktual; jangan otomatis dianggap berhasil.
- Jika data kosong, tampilkan empty state.
- Jika request gagal, tampilkan error state dan tombol **Coba Lagi**.
- Jangan membuat bukti transfer atau receipt palsu. Receipt hanya boleh dibuka jika API kelak menyediakan URL atau data bukti yang benar-benar valid.

### 6.4 CairkanPage

Pertahankan rancangan visual halaman pencairan dan kelompok field dari `App.json`:

- Nama lengkap sesuai rekening.
- Metode pencairan:
  - E-wallet: DANA, GoPay, OVO, ShopeePay, LinkAja.
  - Bank: BCA, BRI, Mandiri, BNI, BSI, SeaBank.
- Nomor rekening/nomor akun tujuan.
- Nomor WhatsApp konfirmasi.

**Batasan penting:** saat ini hanya ada endpoint GET. Belum tersedia endpoint aman untuk mengirim pengajuan pencairan. Karena itu:

1. Jangan mengumpulkan atau mengirim data rekening, akun e-wallet, atau nomor WhatsApp pengguna ke mana pun.
2. Jangan menyimpan nilai form tersebut ke localStorage, sessionStorage, URL, console, atau analytics.
3. Jangan mengirim data ke endpoint GET.
4. Jangan membuat endpoint POST, backend, atau payload API rekaan.
5. Tampilkan penjelasan yang jelas bahwa pengajuan online belum tersedia karena integrasi pengiriman belum disediakan.
6. Field form boleh ditampilkan sebagai rancangan UI, tetapi harus dalam keadaan nonaktif/disabled sampai tersedia backend submit yang aman. Jangan membuat pengguna mengisi data finansial sungguhan untuk alur yang tidak dapat dikirim.
7. Tombol **Ajukan Pencairan Sekarang** tidak boleh menghasilkan status berhasil atau berpura-pura mengirim. Tampilkan penjelasan bahwa fitur pengajuan belum tersedia.
8. Jangan meminta PIN, OTP, password, CVV, atau biaya administrasi.

Jika suatu saat pengguna menyediakan endpoint submit, tunggu requirement dan persetujuan baru sebelum mengimplementasikan integrasi tersebut.

### 6.5 TestimoniPage

- Halaman ini adalah **galeri testimoni teks dari para pemenang**.
- Jangan tampilkan form pencairan pada halaman ini meskipun ada bagian form dalam `App.json`.
- Ambil data dari endpoint `Testimonials`.
- Card dapat menampilkan nama pemenang, lokasi, isi testimoni, dan tanggal sesuai field aktual.
- Jangan menambahkan foto, identitas, nominal, atau kutipan yang tidak tersedia di API.
- Jangan menulis ulang atau memperbaiki isi testimoni.
- Jika konten kosong atau merupakan placeholder eksplisit, jangan tampilkan sebagai testimoni autentik.
- Jika response kosong, tampilkan empty state.
- Jika request gagal, tampilkan error state dan tombol **Coba Lagi**.

### 6.6 TestiVideoPage

- Halaman ini hanya berupa **galeri video**.
- Tidak ada form upload, input file, atau fitur unggah bagi pengguna maupun admin.
- Ambil data dari endpoint `Videos`.
- Sediakan filter kategori:
  - ALL
  - REAKSI
  - MUTASI
- Filter menggunakan nilai `category` dari API.
- Tampilkan metadata yang tersedia: nama pemenang, lokasi, kategori, video URL, thumbnail URL, durasi, caption, dan tanggal.
- Jangan membuat URL, thumbnail, durasi, caption, nominal, atau metadata sendiri.
- Hanya gunakan URL HTTP/HTTPS yang valid.
- Jangan memuat URL contoh pada domain `example.com` sebagai video resmi.
- Jika URL kosong/tidak valid atau media tidak dapat diakses, tampilkan fallback informatif; jangan menampilkan player rusak.
- Gunakan video player native/runtime yang tersedia dengan kontrol pemutaran.
- Thumbnail hanya ditampilkan jika URL valid.
- Jika data kosong, tampilkan empty state.
- Jika request gagal, tampilkan error state dan tombol **Coba Lagi**.
- Judul **Galeri Testi Video Resmi** boleh dipertahankan sebagai judul UI proyek, tetapi jangan menambahkan klaim endorsement atau afiliasi pihak ketiga.

### 6.7 ProfilePage

Tampilkan:
- Nama pengguna.
- Nomor telepon dari sesi lokal.
- Informasi akun non-sensitif.

Perilaku:
- Pengguna dapat mengedit nama dan informasi profil non-sensitif.
- Nomor telepon berasal dari sesi login lokal dan tidak dapat diubah tanpa mekanisme verifikasi yang belum tersedia.
- Simpan nama dan informasi profil non-sensitif ke localStorage.
- Profil tetap tersedia setelah reload pada browser/perangkat yang sama.
- Sediakan tombol simpan dan feedback penyimpanan lokal.
- Sediakan tombol **Keluar** untuk menghapus sesi login lokal.
- Secara default, logout menghapus sesi tetapi mempertahankan profil non-sensitif. Jangan menghapus profil kecuali pengguna memilih menghapusnya.
- Jangan menyimpan nomor rekening, akun e-wallet, WhatsApp pencairan, password, PIN, OTP, atau token.
- Jangan menyatakan profil tersinkronisasi ke server.

### 6.8 NotificationPanel

- NotificationButton membuka panel notifikasi di dalam aplikasi.
- Ambil data dari endpoint `Notifications`.
- Gunakan field aktual: `id`, `title`, `message`, `is_read`, dan `created_at`.
- Normalisasikan `is_read` secara aman:
  - boolean `true` atau string `"true"` berarti sudah dibaca;
  - boolean `false` atau string `"false"` berarti belum dibaca;
  - nilai kosong/tidak dikenal ditangani secara konsisten tanpa mengklaim status yang tidak diketahui.
- Tampilkan indikator dan jumlah notifikasi belum dibaca jika dapat dihitung.
- Pengguna dapat menandai notifikasi telah dibaca secara lokal.
- Status baca disimpan di localStorage berdasarkan ID notifikasi.
- Jangan mengirim perubahan status baca ke Google Sheets karena tidak tersedia endpoint write.
- Jangan mengubah response API asli.
- Panel dapat ditutup melalui tombol close, klik area luar jika sesuai, dan tombol Escape.
- Sediakan empty state, error state, dan tombol coba lagi.

### 6.9 StandaloneScreen dan BottomSheet

- Siapkan struktur reusable dasar.
- Jangan tampilkan keduanya di UI.
- Jangan membuat trigger, route, atau fitur yang belum diminta.
- Struktur harus dapat digunakan ketika kebutuhan baru disetujui.

## 7. KONTRAK API GET — OPENSHEET

Gunakan lima URL berikut secara persis. Semua request hanya HTTP GET.

### 7.1 Dashboard

```text
https://opensheet.elk.sh/1k52TaJtThmP4y1bqyuvZDf1I-IjbWWbGPkLIb6C9qjs/Dashboard
```

Digunakan oleh SplashScreen dan DashboardPage.

Field yang telah diidentifikasi:
- `app_name`
- `tagline`
- `total_balance`
- `total_disbursed`
- `total_remaining`
- `progress`
- `prize_amount`
- `winner_quota`

Periksa response aktual dan gunakan nama key yang benar-benar dikembalikan. Jangan membuat alias atau menebak key. Buat mapping terpusat yang terdokumentasi berdasarkan response aktual. Tangani response berupa object tunggal atau array berisi satu object.

### 7.2 Transaction

```text
https://opensheet.elk.sh/1k52TaJtThmP4y1bqyuvZDf1I-IjbWWbGPkLIb6C9qjs/Transaction
```

Struktur record yang telah diperiksa:

```json
{
  "id": "TRX-849208",
  "winner_name": "Nurul Aisyah",
  "method": "DANA",
  "account_last4": "6677",
  "amount": "20000000",
  "status": "paid",
  "created_at": "2026-12-04T10:00:00+08:00"
}
```

Gunakan key aktual. `amount` dapat berupa string numerik; parse hanya untuk formatting dan perhitungan tampilan. Pertahankan ID dan digit akun sebagaimana diterima.

### 7.3 Testimonials

```text
https://opensheet.elk.sh/1k52TaJtThmP4y1bqyuvZDf1I-IjbWWbGPkLIb6C9qjs/Testimonials
```

Contoh bentuk record yang pernah diperiksa:

```json
{
  "id": "TEST-001",
  "winner_name": "Nurul Aisyah",
  "location": "Makassar",
  "content": "Contoh isi testimoni.",
  "created_at": "2026-12-04T10:00:00+08:00"
}
```

Teks yang diawali `Contoh ` merupakan placeholder pada contoh ini, bukan testimoni autentik. Gunakan konten aktual dari endpoint dan jangan mengarang konten pengganti.

### 7.4 Notifications

```text
https://opensheet.elk.sh/1k52TaJtThmP4y1bqyuvZDf1I-IjbWWbGPkLIb6C9qjs/Notifications
```

Contoh bentuk record:

```json
{
  "id": "NOTIF-001",
  "title": "Informasi aplikasi",
  "message": "Contoh pemberitahuan.",
  "is_read": "FALSE",
  "created_at": "2026-12-05T08:00:00+08:00"
}
```

Perhatikan bahwa `is_read` dapat berupa string. Status baca pengguna disimpan lokal; tidak ada operasi write ke Google Sheets.

### 7.5 Videos

```text
https://opensheet.elk.sh/1k52TaJtThmP4y1bqyuvZDf1I-IjbWWbGPkLIb6C9qjs/Videos
```

Contoh bentuk record:

```json
{
  "id": "VID-001",
  "winner_name": "Rina Marlina",
  "location": "Makassar",
  "category": "REAKSI",
  "video_url": "https://example.com/video.mp4",
  "thumbnail_url": "https://example.com/thumbnail.jpg",
  "duration": "0:42",
  "caption": "Contoh video testimoni.",
  "created_at": "2026-12-03T10:00:00+08:00"
}
```

URL `example.com` di atas hanya placeholder dan tidak boleh di-hardcode atau ditampilkan sebagai video resmi. Gunakan URL aktual dari endpoint jika valid dan dapat diakses.

### 7.6 Aturan integrasi API

Buat satu lapisan/service API terpusat yang:
- Menyimpan kelima URL dalam satu konfigurasi.
- Menggunakan HTTP GET saja.
- Memeriksa status response HTTP.
- Memeriksa dan mem-parse JSON dengan penanganan error.
- Menangani response kosong sebagai empty state, bukan otomatis sebagai server error.
- Menangani koneksi gagal, timeout jika didukung runtime, JSON invalid, dan struktur response tidak sesuai.
- Mendukung refresh/retry per endpoint.
- Tidak mengulang request tanpa alasan.
- Boleh menggunakan cache in-memory ringan selama sesi jika sesuai.
- Menggunakan penanganan independen seperti `Promise.allSettled` agar kegagalan satu endpoint tidak mematikan seluruh aplikasi.
- Tidak melakukan POST, PUT, PATCH, atau DELETE ke OpenSheet.
- Tidak mengirim data pribadi pengguna melalui query string.
- Tidak menyimpan credential atau secret di frontend.

OpenSheet adalah sumber data yang dipublikasikan melalui Google Sheets. Jangan memperlakukannya sebagai autentikasi atau database privat. Jangan menaruh data rahasia di spreadsheet yang dipublikasikan.

## 8. LOCAL STORAGE DAN PERSISTENSI

Gunakan localStorage hanya untuk:
- Nomor telepon pengenalan sesi lokal/autologin.
- Nama dan informasi profil non-sensitif.
- Status notifikasi yang sudah dibaca pada perangkat.
- Preferensi UI non-sensitif bila diperlukan.

Gunakan key berprefix aplikasi:
- `colly_session`
- `colly_profile`
- `colly_notification_reads`

Ketentuan:
- Tangani JSON rusak dengan try/catch dan fallback aman.
- Periksa ketersediaan localStorage pada runtime Canvas.
- Jika localStorage tidak tersedia, gunakan state sementara selama aplikasi aktif dan beri tahu bahwa persistensi tidak tersedia di preview tersebut.
- Jangan menyimpan data klaim pencairan, rekening, e-wallet, WhatsApp pencairan, PIN, OTP, password, token, atau data finansial.
- Jangan menampilkan profil pengguna sebelumnya jika sesi perangkat berubah.
- Nomor telepon lokal bukan bukti kepemilikan nomor dan bukan autentikasi aman.

## 9. DESAIN, RESPONSIVITAS, DAN AKSESIBILITAS

- Pertahankan karakter visual `App.json`: mobile-first, bersih, modern, konsisten.
- Lebar konten 100% dengan maksimum 500px dan berada di tengah pada layar lebar.
- Nyaman pada viewport 320px sampai desktop.
- Hindari horizontal overflow.
- Gunakan card untuk ringkasan, transaksi, testimoni, dan video.
- Gunakan warna, spacing, radius, tipografi, dan shadow secara konsisten.
- BottomNav tidak boleh menutupi konten.
- Gunakan format Rupiah dan tanggal Indonesia.
- Tangani nilai kosong, angka invalid, `NaN`, `undefined`, dan tanggal invalid dengan aman.
- Render teks API sebagai teks, bukan HTML mentah yang tidak aman.
- Validasi URL gambar/video dan izinkan hanya protokol HTTP/HTTPS.
- Pastikan kontras warna, focus indicator, label input, alt text, keyboard navigation, dan tap target memadai.
- Sediakan loading state, empty state, error state, retry, dan feedback aksi lokal.
- Semua tombol dan kontrol yang terlihat harus memiliki aksi nyata atau secara eksplisit ditampilkan nonaktif dengan alasan yang jelas.

## 10. KEAMANAN DAN PRIVASI

1. Jangan menyimpan data finansial atau data klaim di browser storage.
2. Jangan log nomor telepon, nomor rekening, WhatsApp, atau isi form sensitif ke console.
3. Jangan menyisipkan konten API mentah ke HTML melalui interpolasi string yang tidak aman.
4. Jangan meminta PIN, OTP, password, CVV, atau biaya administrasi.
5. Jangan membuat klaim pasti menang, countdown palsu, urgency palsu, atau status pembayaran palsu.
6. Jangan menyamarkan kegagalan request sebagai data kosong atau data berhasil.
7. Jangan menganggap CORS dan ketersediaan endpoint selalu terjamin.
8. Jangan mengklaim data tersinkronisasi jika hanya disimpan lokal.
9. Jangan membuat endpoint submit klaim atau update notifikasi yang belum disediakan.
10. Jangan menambahkan analytics atau tracking yang mengumpulkan data pribadi.
11. Jangan mengumpulkan data rekening/akun e-wallet/WhatsApp selama belum ada backend submit yang aman.
12. Jangan membuat bukti transfer, testimoni, video, pemenang, atau transaksi palsu.

## 11. VERIFIKASI DI GEMINI CANVAS PREVIEW

Setelah aplikasi dibuat, jalankan dan periksa Canvas Preview. Jangan hanya mengandalkan pemeriksaan kode.

Lakukan verifikasi berikut sejauh didukung runtime Canvas:

### A. Aplikasi dan navigasi
- Preview berhasil dirender tanpa runtime error.
- SplashScreen tampil dengan benar.
- Login nomor telepon berfungsi sebagai sesi lokal.
- Autologin melewati LoginScreen jika sesi tersedia.
- Logout menghapus sesi lokal.
- Semua navigasi BottomNav berfungsi.
- ProfileButton membuka ProfilePage dan aksi kembali berfungsi.
- NotificationButton membuka/menutup NotificationPanel.
- Tidak ada dua halaman utama aktif bersamaan.

### B. API dan data
- Lima URL GET dikonfigurasi persis.
- Parsing Dashboard sebagai object dan array satu record ditangani.
- Transaction, Testimonials, Notifications, dan Videos ditangani sebagai array.
- Loading, empty, error, dan retry diuji untuk setiap sumber data.
- Kegagalan satu endpoint tidak merusak halaman lain.
- Tidak ada data mock yang digunakan diam-diam sebagai pengganti API.
- Field yang tidak tersedia tidak menghasilkan nilai rekaan.

### C. Interaksi halaman
- Pencarian transaksi berdasarkan nama, metode, dan ID berfungsi.
- Status `paid` dan status lain memiliki label yang tepat.
- Filter video ALL, REAKSI, MUTASI berfungsi.
- URL media invalid menghasilkan fallback yang layak.
- CairkanPage tidak mengumpulkan atau mengirim data finansial dan tidak menampilkan submit berhasil.
- Profil dapat diedit dan disimpan lokal jika storage tersedia.
- Status baca notifikasi dapat berubah lokal dan bertahan sesuai dukungan storage.
- Tombol close, klik luar, dan Escape pada panel notifikasi bekerja jika didukung.

### D. Persistensi dan keamanan
- Uji localStorage kosong dan JSON rusak.
- Uji autologin, logout, dan reload.
- Pastikan data rekening, akun e-wallet, WhatsApp pencairan, PIN, OTP, password, dan token tidak tersimpan.
- Pastikan tidak ada data sensitif yang dicetak ke console.

### E. Responsivitas
Periksa setidaknya viewport:
- 320px
- 390px
- 500px
- Desktop

Pastikan tidak ada overflow, konten tertutup BottomNav, atau kontrol yang sulit digunakan.

### F. Pelaporan
Sampaikan secara ringkas:
- Halaman dan fitur yang berhasil dibuat.
- Integrasi API yang berhasil atau gagal diakses.
- Hasil pemeriksaan Canvas Preview.
- Fitur yang belum dapat diverifikasi karena batasan Canvas/runtime.
- Batasan backend yang masih ada, terutama submit pencairan yang belum tersedia.

Jangan pernah mengklaim pengujian berhasil jika pengujian tersebut tidak benar-benar dijalankan.

## 12. KRITERIA SELESAI

Aplikasi dianggap selesai apabila:
- Seluruh layar utama telah dibuat.
- Canvas Preview dapat menjalankan aplikasi.
- Navigasi dan interaksi utama berfungsi.
- Dashboard membaca data Dashboard dan Transaction.
- TestimoniPage berupa galeri teks tanpa form pencairan.
- TestiVideoPage berupa galeri video tanpa upload.
- ProfilePage dapat mengedit dan menyimpan profil non-sensitif secara lokal.
- NotificationPanel menampilkan notifikasi dengan status baca lokal.
- StandaloneScreen dan BottomSheet tersedia sebagai struktur reusable tetapi tidak ditampilkan.
- CairkanPage mempertahankan rancangan UI namun tidak mengumpulkan atau mengirim data finansial sampai backend submit aman tersedia.
- Loading, empty, error, retry, dan feedback yang sesuai tersedia.
- Tidak ada data, transaksi, testimoni, video, atau status yang direkayasa.
- Tidak ada klaim autentikasi server, sinkronisasi, atau submit yang sebenarnya tidak ada.

## 13. INSTRUKSI AKHIR UNTUK GEMINI CANVAS

Sekarang bangun aplikasi Colly secara langsung di Gemini Canvas berdasarkan seluruh instruksi di atas.

Urutan kerja:
1. Baca requirement dan `App.json` jika tersedia.
2. Susun struktur aplikasi dan state yang diperlukan.
3. Implementasikan seluruh halaman serta navigasi.
4. Hubungkan lima endpoint GET OpenSheet.
5. Implementasikan localStorage sesuai batasan keamanan.
6. Jalankan aplikasi di Canvas Preview.
7. Periksa error dan perbaiki sampai preview berfungsi.
8. Verifikasi interaksi, responsivitas, dan state kegagalan.
9. Laporkan hasil serta batasan yang belum dapat diselesaikan.

**Jangan berhenti pada rencana, wireframe, atau contoh kode. Hasil utama harus berupa aplikasi interaktif yang berjalan di Canvas Preview.**

Pertahankan seluruh requirement yang telah disepakati. Jika ada fitur yang tidak dapat dilakukan oleh Gemini Canvas, jelaskan keterbatasannya secara eksplisit dan jangan menggantinya dengan simulasi yang menyesatkan.
