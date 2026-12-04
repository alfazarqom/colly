# PROMPT.md — Colly / Giveaway Willie Salim

> **Dokumen:** Master prompt implementasi aplikasi web HTML statis.
> **Sumber UI:** `App.json` versi 2.6 pada branch `main`.
> **Sumber data:** Lima endpoint GET Google Sheets melalui OpenSheet yang tercantum pada Bagian 6.
> **Status data:** Pengguna menyatakan data Google Sheets adalah data resmi dan telah diverifikasi.
> **Tujuan dokumen:** Menjadi instruksi implementasi aplikasi. Jangan mengubah `App.json` kecuali diminta secara terpisah.

---

## 1. Peran dan tujuan

Bertindak sebagai senior frontend engineer, UI/UX designer, dan application architect. Bangun aplikasi **Giveaway Willie Salim** sebagai aplikasi web statis berdasarkan struktur layar pada `App.json` versi 2.6 dan keputusan requirement dalam dokumen ini.

Aplikasi harus dapat dijalankan sebagai static site tanpa server aplikasi khusus. Gunakan:

- HTML5 semantik.
- CSS3.
- Vanilla JavaScript (ES6+).
- Fetch API untuk membaca data GET.
- Browser `localStorage` hanya untuk data lokal yang secara eksplisit diizinkan dalam dokumen ini.

**Jangan gunakan React, JSX, Vue, Angular, Next.js, atau framework frontend lain.** Jangan menambahkan build step atau dependency yang tidak diperlukan. Jika repository sudah memiliki pola static HTML yang relevan, pertahankan dan sesuaikan secara minimal.

Tujuan aplikasi:
- Splash screen dan login nomor telepon.
- Dashboard ringkasan giveaway dan riwayat transaksi.
- Form pengajuan pencairan.
- Galeri testimoni teks.
- Galeri video.
- Profil pengguna yang dapat diedit.
- Panel notifikasi di dalam aplikasi.

Jangan menyatakan aplikasi berafiliasi, disponsori, atau memperoleh persetujuan dari Willie Salim maupun pihak lain kecuali bukti otorisasi resmi tersedia. Data yang dinyatakan resmi oleh pemilik proyek tidak dengan sendirinya membuktikan afiliasi atau endorsement pihak ketiga.

## 2. Aturan implementasi utama

1. Jadikan `App.json` v2.6 sebagai referensi struktur UI dan navigasi, tetapi ikuti keputusan final pada prompt ini jika terdapat perbedaan.
2. Jangan membuat data pemenang, transaksi, nominal, tanggal, testimoni, video, notifikasi, atau statistik sendiri.
3. Data untuk Dashboard, Transaction, Testimonials, Notifications, dan Videos harus dibaca dari endpoint GET yang ditetapkan pada Bagian 6.
4. Perlakukan data dari kelima sheet tersebut sebagai **data resmi** sesuai konfirmasi pemilik proyek. Jangan menambahkan label DEMO pada data yang berhasil dimuat dari endpoint tersebut.
5. Jangan mengganti, mengisi, atau melengkapi field API dengan nilai rekaan. Jika suatu field kosong atau tidak tersedia, sembunyikan bagian yang bergantung padanya atau tampilkan placeholder/empty state yang jujur.
6. Jangan mengubah data API di sisi klien untuk membuat klaim pembayaran atau status pemenang terlihat lebih baik. Normalisasi hanya untuk kebutuhan format dan tampilan.
7. Jangan mengklaim pengajuan pencairan berhasil karena saat ini hanya tersedia endpoint GET. Tidak ada endpoint POST/PUT untuk mengirim pengajuan.
8. Jangan meminta password, PIN, OTP, CVV, kredensial bank/e-wallet, atau biaya administrasi untuk mengklaim hadiah.
9. Jangan menyimpan nomor rekening, nomor akun e-wallet, nomor WhatsApp, PIN, OTP, password, token autentikasi, atau data finansial di `localStorage`, `sessionStorage`, URL, console, atau analytics.
10. Jangan mengarang endpoint, backend, database, sistem pembayaran, mekanisme autentikasi server, atau hak akses admin.
11. Jangan membuat upload video. Fitur upload pada `App.json` dihapus dari implementasi sesuai keputusan pengguna.
12. Jangan menambahkan halaman, fitur, atau interaksi di luar requirement kecuali benar-benar diperlukan untuk fungsi dasar dan tidak mengubah alur bisnis.

## 3. Teknologi, struktur file, dan layout

### 3.1 Teknologi

- HTML5, CSS3, Vanilla JavaScript.
- Gunakan Fetch API untuk request HTTP GET.
- Tidak menggunakan React atau framework frontend.
- Tidak memerlukan backend aplikasi untuk menampilkan data GET.
- Jangan menambahkan library eksternal jika dapat diselesaikan dengan browser API standar.
- Jika memakai icon, prioritaskan inline SVG sederhana atau karakter/icon yang tersedia tanpa dependency tambahan.

### 3.2 Struktur proyek

Periksa struktur repository terlebih dahulu. Pertahankan struktur yang sudah ada bila sesuai. Jika belum tersedia struktur yang layak, gunakan struktur sederhana seperti:

```text
/
├── index.html
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── storage.js
│   │   ├── app.js
│   │   └── components.js
│   └── images/
└── prompt.md
```

Struktur di atas adalah rekomendasi, bukan kewajiban untuk memecah file jika repository atau kebutuhan deployment lebih cocok menggunakan satu `index.html`. Pastikan hasil dapat di-host sebagai static site (termasuk GitHub Pages) dan gunakan relative paths untuk aset lokal. Jangan mengasumsikan aplikasi berjalan di domain root.

### 3.3 Layout dan responsivitas

- Mobile-first.
- Lebar aplikasi 100% dengan `max-width: 500px`, berada di tengah pada layar lebar.
- Tinggi minimum mengikuti viewport.
- Gunakan layout kolom vertikal.
- Pastikan halaman nyaman pada viewport 320px sampai desktop.
- Hindari horizontal overflow.
- Gunakan semantic HTML, label form, focus state, keyboard navigation, dan tap target yang nyaman.
- Bottom navigation berada pada shell aplikasi sesuai struktur `App.json`; pastikan konten tidak tertutup navigasi.

## 4. Arsitektur layar dan navigasi

Struktur utama:

- `SplashScreen`
- `LoginScreen`
- `AppScreen`
  - Header: Logo, NotificationButton, ProfileButton.
  - Content: satu halaman aktif.
  - BottomNav: Dashboard, Cairkan, Testimoni, Testimoni Video.
- `StandaloneScreen`: siapkan struktur reusable, tetapi jangan tampilkan atau aktifkan sampai ada kebutuhan yang ditentukan.
- `BottomSheet`: siapkan struktur reusable, tetapi jangan tampilkan atau aktifkan sampai ada kebutuhan yang ditentukan.

Halaman dalam AppScreen:
1. `DashboardPage`
2. `CairkanPage`
3. `TestimoniPage`
4. `TestiVideoPage`
5. `ProfilePage`

Aturan navigasi:
- BottomNav berpindah di antara Dashboard, Cairkan, Testimoni, dan Testimoni Video.
- ProfileButton membuka ProfilePage.
- Sediakan cara kembali dari ProfilePage ke halaman aplikasi sebelumnya atau Dashboard.
- NotificationButton membuka dan menutup NotificationPanel tanpa berpindah halaman.
- Navigasi harus bekerja pada refresh dan direct hosting; jangan bergantung pada konfigurasi server-side routing.
- Gunakan satu state navigasi yang konsisten. Jangan membuat beberapa halaman aktif sekaligus.

## 5. Detail layar dan fitur

### 5.1 SplashScreen

- Tampilkan nama aplikasi.
- Tampilkan badge/tagline dari data Dashboard jika field tersedia.
- Tampilkan ringkasan total dan informasi pencairan yang berasal dari endpoint Dashboard.
- Sediakan tombol **Masuk**.
- Jika pengguna memiliki sesi lokal yang valid menurut aturan Bagian 7, lewati LoginScreen dan arahkan ke AppScreen.
- Background image dari `App.json` hanya boleh digunakan jika aset dapat diakses dan hak penggunaannya telah dipastikan. Jika tidak, gunakan background netral. Jangan mengandalkan URL gambar eksternal yang tidak stabil.

### 5.2 LoginScreen

- Sediakan input nomor telepon dengan `type="tel"`, `inputmode="tel"`, dan label yang jelas.
- Validasi nomor telepon secara wajar tanpa mengubah angka awal.
- Tombol **Masuk** menyimpan nomor telepon untuk pengenalan sesi lokal dan mengarahkan pengguna ke AppScreen.
- Simpan nomor telepon hanya sesuai keputusan autologin pengguna. Jangan menyimpan password, OTP, token, atau data finansial.
- Jelaskan secara internal dalam kode/dokumentasi bahwa login nomor telepon lokal ini **bukan autentikasi identitas di server**. Jangan mengklaim nomor telepon telah diverifikasi.
- Jika data sesi rusak atau tidak valid, bersihkan sesi dan tampilkan LoginScreen.
- Logout harus menghapus sesi login lokal.

### 5.3 DashboardPage

Gunakan data dari endpoint `Dashboard` dan `Transaction`.

**TotalBalanceSection**
- Tampilkan total saldo, total disalurkan, sisa saldo, progress, dan nominal hadiah berdasarkan field aktual dari Dashboard.
- Tampilkan tagline/badge jika tersedia.
- Progress bar harus dihitung atau dipetakan secara konsisten dari nilai API. Batasi nilai visual antara 0–100 tanpa mengubah data sumber.
- Tombol **Tarik Dana Hadiah** membuka CairkanPage.

**WinnerAnnouncementSection**
- Pertahankan komponen pengumuman dan kuota dari desain `App.json` jika data yang dibutuhkan tersedia.
- Jangan menambah klaim kuota atau status pemenang yang tidak bersumber dari data resmi.

**WinnerInfoBannerSection**
- Tampilkan informasi nominal dan petunjuk pengajuan hanya jika field sumber tersedia.
- Tombol menuju CairkanPage.
- Jangan menyatakan pengguna tertentu telah menang tanpa status yang secara eksplisit mendukung klaim tersebut.

**DisbursementHistorySection**
- Ambil data dari endpoint `Transaction`.
- Tampilkan nama pemenang, metode, empat digit terakhir akun, nominal, status, tanggal, dan ID transaksi sesuai field yang tersedia.
- Sediakan pencarian berdasarkan nama, metode, dan ID transaksi.
- Jangan tampilkan nomor rekening atau akun lengkap.
- Pemetaan status tampilan:
  - `paid` → **Cair**
  - Status lain → tampilkan label yang sesuai berdasarkan nilai aktual; jangan otomatis mengubah status lain menjadi berhasil.
- Jika tidak ada data, tampilkan empty state.
- Jika request gagal, tampilkan error state dan tombol coba lagi.
- ReceiptModal hanya boleh tersedia bila API kelak menyediakan URL atau data bukti yang benar-benar valid. Jangan membuat bukti transfer atau modal bukti palsu.

### 5.4 CairkanPage

Buat form UI sesuai `App.json` dengan field:

- Nama lengkap sesuai rekening.
- Metode pencairan, dikelompokkan:
  - E-wallet: DANA, GoPay, OVO, ShopeePay, LinkAja.
  - Bank: BCA, BRI, Mandiri, BNI, BSI, SeaBank.
- Nomor rekening/nomor akun tujuan.
- Nomor WhatsApp.

Ketentuan input:
- Nomor rekening/akun gunakan `type="text"` dan `inputmode="numeric"`, bukan `type="number"`, agar angka nol di depan tidak hilang.
- Nomor WhatsApp gunakan input telepon dan validasi yang sesuai.
- Jangan menampilkan nilai form sensitif ke console atau URL.
- Jangan menyimpan data form ke browser storage.
- Tampilkan penjelasan tujuan pengumpulan data dan peringatan agar pengguna tidak pernah memberikan PIN, OTP, password, atau kredensial akun.
- Tombol **Ajukan Pencairan Sekarang** hanya boleh melakukan validasi sisi klien dan menampilkan informasi bahwa pengiriman belum tersedia.
- Karena belum ada endpoint POST/submit yang ditentukan, jangan mengirim data ke endpoint GET, jangan berpura-pura mengirim, dan jangan menampilkan status “berhasil diajukan”.
- Siapkan service boundary untuk integrasi submit di masa mendatang, tetapi jangan mengarang URL atau payload API.

### 5.5 TestimoniPage

- Halaman ini adalah **galeri testimoni teks dari para pemenang**.
- Jangan menampilkan form pencairan pada halaman ini.
- Ambil data dari endpoint `Testimonials`.
- Setiap card dapat menampilkan nama pemenang, lokasi, isi testimoni, dan tanggal sesuai field API.
- Jangan menambah foto atau identitas lain yang tidak tersedia di API.
- Jangan membuat, memperbaiki, atau menulis ulang isi testimoni.
- Jika response kosong, tampilkan empty state.
- Jika request gagal, tampilkan error state dan tombol coba lagi.

### 5.6 TestiVideoPage

- Halaman ini hanya berupa **galeri video**.
- Tidak ada form upload, input file, atau fitur unggah untuk pengguna maupun admin.
- Ambil data dari endpoint `Videos`.
- Pertahankan filter kategori:
  - ALL
  - REAKSI
  - MUTASI
- Gunakan nilai `category` dari API untuk filtering.
- Tampilkan field yang tersedia, seperti winner_name, location, category, video_url, thumbnail_url, duration, caption, dan created_at.
- Jangan membuat URL video, thumbnail, durasi, caption, atau metadata.
- Validasi bahwa `video_url` adalah URL HTTP/HTTPS sebelum digunakan.
- Jika video URL kosong atau tidak valid, jangan render player rusak; tampilkan fallback yang informatif.
- Gunakan elemen HTML5 `video` dengan kontrol pemutaran. Gunakan thumbnail hanya jika URL valid.
- Jika data kosong, tampilkan empty state.
- Jika request gagal, tampilkan error state dan tombol coba lagi.
- Judul “Galeri Testi Video Resmi” boleh digunakan sesuai data resmi proyek, tetapi jangan menambahkan klaim afiliasi atau endorsement pihak ketiga.

### 5.7 ProfilePage

- Tampilkan profil pengguna dengan field:
  - Nama pengguna.
  - Nomor telepon.
  - Informasi akun non-sensitif.
- Pengguna dapat mengedit nama dan informasi akun yang aman.
- Nomor telepon berasal dari sesi lokal login; jangan mengizinkan perubahan nomor tanpa alur verifikasi yang memang belum tersedia.
- Simpan nama dan informasi profil non-sensitif ke `localStorage`.
- Profil harus tetap tersedia setelah halaman dimuat ulang pada browser/perangkat yang sama.
- Jangan menyimpan nomor rekening, akun e-wallet, nomor WhatsApp untuk pencairan, password, PIN, OTP, atau token.
- Sediakan tombol simpan dan feedback berhasil/gagal untuk penyimpanan lokal.
- Sediakan tombol **Keluar** untuk menghapus sesi login lokal. Tentukan secara jelas apakah profil lokal tetap disimpan setelah logout; secara default, hapus sesi tetapi jangan menghapus profil non-sensitif kecuali pengguna memilih menghapus data profil.
- Jangan mengklaim profil tersinkronisasi ke server.

### 5.8 NotificationPanel

- NotificationButton membuka panel daftar notifikasi di dalam aplikasi.
- Ambil data dari endpoint `Notifications`.
- Field yang digunakan: `id`, `title`, `message`, `is_read`, dan `created_at`.
- Data OpenSheet dapat mengirim `is_read` sebagai string, misalnya `"TRUE"` atau `"FALSE"`. Normalisasikan dengan aman:
  - boolean `true` atau string `"true"` → sudah dibaca.
  - boolean `false` atau string `"false"` → belum dibaca.
  - nilai kosong/tidak dikenal → jangan mengasumsikan sudah dibaca; tangani sebagai status tidak diketahui atau belum dibaca secara konsisten.
- Tampilkan indikator belum dibaca dan jumlah badge jika memungkinkan.
- Pengguna dapat menandai notifikasi sebagai telah dibaca secara lokal pada sesi/perangkat tersebut.
- Karena endpoint yang tersedia hanya GET, perubahan status baca **tidak boleh dikirim atau ditulis kembali ke Google Sheets**. Simpan status baca lokal secara terpisah dengan key berdasarkan ID notifikasi.
- Jangan mengubah nilai asli response API.
- Panel dapat ditutup melalui tombol close, klik area luar bila sesuai, dan tombol Escape.
- Jika daftar kosong, tampilkan empty state. Jika request gagal, tampilkan error state dan tombol coba lagi.

### 5.9 StandaloneScreen dan BottomSheet

- Siapkan struktur reusable dasar.
- Jangan tampilkan keduanya dalam UI saat ini.
- Jangan membuat trigger atau fitur yang belum ditentukan.
- Komponen harus mudah diaktifkan jika kebutuhan baru ditetapkan.

## 6. Kontrak API GET — OpenSheet

Gunakan URL berikut secara persis. Semua request adalah **HTTP GET** dan menghasilkan JSON.

### 6.1 Dashboard

```text
https://opensheet.elk.sh/1k52TaJtThmP4y1bqyuvZDf1I-IjbWWbGPkLIb6C9qjs/Dashboard
```

Digunakan oleh SplashScreen dan DashboardPage.

Field yang telah diidentifikasi dari response:
- `app_name` atau field nama aplikasi yang tersedia pada response aktual.
- `tagline` atau field tagline yang tersedia.
- `total_balance`
- `total_disbursed`
- `total_remaining`
- `progress`
- `prize_amount`
- `winner_quota`

Penting: periksa nama key aktual pada response endpoint saat implementasi. Jangan mengasumsikan alias field di atas jika response menggunakan nama kolom berbeda. Buat mapping terpusat berdasarkan key yang benar-benar dikembalikan.

### 6.2 Transaction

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

Gunakan key aktual dari API. `amount` dapat berupa string numerik; parse hanya untuk formatting dan perhitungan tampilan. Pertahankan ID dan digit akun sebagaimana diterima.

### 6.3 Testimonials

```text
https://opensheet.elk.sh/1k52TaJtThmP4y1bqyuvZDf1I-IjbWWbGPkLIb6C9qjs/Testimonials
```

Struktur record yang telah diperiksa:

```json
{
  "id": "TEST-001",
  "winner_name": "Nurul Aisyah",
  "location": "Makassar",
  "content": "Contoh isi testimoni.",
  "created_at": "2026-12-04T10:00:00+08:00"
}
```

Render sebagai galeri testimoni teks saja. Isi response adalah sumber konten; jangan mengarang konten tambahan.

### 6.4 Notifications

```text
https://opensheet.elk.sh/1k52TaJtThmP4y1bqyuvZDf1I-IjbWWbGPkLIb6C9qjs/Notifications
```

Struktur record yang telah diperiksa:

```json
{
  "id": "NOTIF-001",
  "title": "Informasi aplikasi",
  "message": "Contoh pemberitahuan.",
  "is_read": "FALSE",
  "created_at": "2026-12-05T08:00:00+08:00"
}
```

Perhatikan bahwa `is_read` dapat diterima sebagai string. Normalisasikan sesuai aturan NotificationPanel. Perubahan status baca hanya lokal; tidak ada operasi write ke Google Sheets.

### 6.5 Videos

```text
https://opensheet.elk.sh/1k52TaJtThmP4y1bqyuvZDf1I-IjbWWbGPkLIb6C9qjs/Videos
```

Struktur record yang telah diperiksa:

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

Gunakan response aktual. Contoh URL di atas hanya menjelaskan bentuk field; jangan hardcode URL contoh sebagai sumber video. Video hanya dapat diputar jika URL aktual valid dan dapat diakses.

### 6.6 Ketentuan umum integrasi

Buat satu modul/service API terpusat, misalnya `api.js`, yang:
- Menyimpan kelima URL dalam satu konfigurasi.
- Menggunakan `fetch(url, { method: "GET" })`.
- Memeriksa `response.ok`.
- Menangani timeout jika implementasi menggunakan mekanisme yang kompatibel dengan target browser.
- Memeriksa dan mem-parse JSON dengan penanganan error.
- Mendukung response berbentuk array record. Untuk Dashboard, tangani response satu record dalam array maupun object tunggal secara aman.
- Tidak menganggap response kosong sebagai error server.
- Menangani koneksi gagal, JSON invalid, dan response dengan struktur tidak sesuai.
- Tidak melakukan request berulang tanpa alasan. Gunakan cache in-memory ringan selama sesi bila sesuai.
- Menyediakan fungsi refresh/retry untuk tiap bagian.
- Tidak pernah mengirim POST/PUT/PATCH/DELETE ke OpenSheet.
- Tidak memasukkan data pribadi pengguna ke query string.
- Tidak menaruh credential atau secret di frontend.

Gunakan `Promise.allSettled` atau pendekatan setara agar kegagalan satu endpoint tidak menghalangi halaman lain yang datanya berhasil dimuat. Tampilkan loading/error state per bagian, bukan mengosongkan seluruh aplikasi akibat satu request gagal.

OpenSheet membaca data yang dipublikasikan melalui Google Sheets. Jangan menganggap endpoint ini sebagai sistem autentikasi atau database privat. Jangan menyimpan data rahasia di spreadsheet yang dipublikasikan.

## 7. Aturan localStorage dan sesi

Gunakan `localStorage` hanya untuk:
- Nomor telepon yang dipakai untuk pengenalan sesi lokal/autologin sesuai keputusan pengguna.
- Nama profil dan informasi profil non-sensitif yang dapat diedit.
- Status notifikasi yang sudah dibaca pada perangkat lokal.
- Preferensi UI non-sensitif bila memang diperlukan.

Gunakan key yang memiliki prefix aplikasi, misalnya:
- `colly_session`
- `colly_profile`
- `colly_notification_reads`

Jangan menyimpan data klaim pencairan atau informasi keuangan. Tangani JSON localStorage yang rusak dengan try/catch dan fallback yang aman. Jangan menampilkan data profil pengguna lain jika sesi pada perangkat berubah.

Nomor telepon lokal hanya untuk kenyamanan pengalaman pengguna. Tanpa backend OTP/auth, aplikasi tidak dapat membuktikan bahwa pemilik perangkat adalah pemilik nomor tersebut. Jangan menyebut mekanisme ini sebagai login aman atau verifikasi identitas.

## 8. UI, format, dan aksesibilitas

- Pertahankan karakter visual dari `App.json` dengan tampilan mobile-first yang bersih, modern, dan konsisten.
- Gunakan card untuk ringkasan, transaksi, testimoni, dan item video.
- Gunakan warna, spacing, radius, tipografi, dan shadow secara konsisten.
- Gunakan format Rupiah Indonesia, misalnya `Rp20.000.000`.
- Format tanggal dengan locale `id-ID`; pertahankan tanggal yang valid dan tangani tanggal kosong/tidak valid.
- Jangan menampilkan `NaN`, `undefined`, atau string tanggal invalid.
- Gunakan textContent atau DOM APIs yang aman untuk memasukkan teks dari API. Jangan menyisipkan konten API mentah melalui `innerHTML` tanpa sanitasi.
- Validasi URL gambar/video dan hanya izinkan protokol HTTP/HTTPS.
- Pastikan kontras warna, focus indicator, label input, alt text, dan keyboard interaction.
- Sediakan loading skeleton/spinner yang sederhana, empty state, error state, dan tombol coba lagi.
- Semua tombol dan kontrol yang terlihat harus memiliki aksi yang jelas. Jangan membuat tombol dekoratif yang tampak aktif tetapi tidak bekerja.

## 9. Keamanan dan privasi

1. Jangan simpan data finansial atau data klaim di browser storage.
2. Jangan log nomor telepon, nomor rekening, WhatsApp, atau isi form ke console.
3. Jangan gunakan data API untuk menyusun HTML melalui interpolasi string yang tidak aman.
4. Jangan meminta PIN, OTP, password, CVV, atau biaya administrasi.
5. Jangan membuat klaim “pasti menang”, countdown palsu, urgency palsu, atau status pembayaran palsu.
6. Jangan menyamarkan kegagalan request sebagai data kosong atau data berhasil.
7. Jangan menganggap CORS atau ketersediaan endpoint selalu terjamin; tangani kegagalan jaringan secara informatif.
8. Jangan menyatakan data telah tersinkronisasi jika hanya disimpan lokal.
9. Jangan membuat endpoint submit klaim atau update notifikasi yang belum disediakan.
10. Jangan menambahkan analytics atau tracking yang mengumpulkan data pribadi.

## 10. Verifikasi dan kriteria selesai

Sebelum menyatakan pekerjaan selesai:

1. Periksa seluruh repository, struktur file, konfigurasi GitHub Pages, workflow deployment, dan aset yang sudah ada.
2. Jangan mengubah `App.json` atau file lain yang tidak diperlukan.
3. Pastikan aplikasi menggunakan HTML/CSS/Vanilla JavaScript, bukan React.
4. Pastikan kelima URL GET didefinisikan persis dan dipanggil melalui service API terpusat.
5. Uji parsing Dashboard baik sebagai object maupun array berisi satu record.
6. Uji transaksi, testimonials, notifications, dan videos sebagai array.
7. Uji nilai `is_read` berupa string `"TRUE"`, `"FALSE"`, boolean, dan nilai kosong.
8. Uji status transaksi `paid` dan status lain tanpa mengubah makna status.
9. Uji filter video ALL, REAKSI, dan MUTASI.
10. Uji pencarian riwayat transaksi.
11. Uji validasi form CairkanPage dan pastikan tidak ada klaim submit berhasil.
12. Uji edit/simpan profil dan persistensi localStorage.
13. Uji autologin, logout, sesi kosong, dan localStorage dengan JSON rusak.
14. Uji panel notifikasi, status baca lokal, dan perilaku tutup panel.
15. Uji endpoint gagal satu per satu dan pastikan halaman lain tetap berfungsi.
16. Uji responsive pada lebar 320px, 390px, 500px, dan desktop.
17. Uji relative asset paths dan deployment pada subpath GitHub Pages.
18. Jalankan pemeriksaan yang tersedia di repository. Jangan mengklaim test atau build berhasil jika tidak benar-benar dijalankan.
19. Laporkan file yang berubah, fitur yang selesai, hasil pengujian, serta batasan integrasi yang masih ada.

## 11. Output yang diharapkan

Hasil implementasi harus berupa aplikasi **HTML statis** dengan:
- SplashScreen dan LoginScreen.
- Autologin lokal sesuai batasan keamanan.
- Dashboard dinamis dari endpoint Dashboard dan Transaction.
- CairkanPage dengan form UI tanpa submit palsu.
- TestimoniPage berupa galeri testimoni teks.
- TestiVideoPage berupa galeri video tanpa upload.
- ProfilePage yang dapat diedit dan disimpan lokal.
- NotificationPanel dengan status baca lokal.
- Struktur reusable StandaloneScreen dan BottomSheet yang belum ditampilkan.
- Responsive layout maksimum 500px.
- Loading, empty, error, retry, dan success feedback yang sesuai.
- Integrasi GET OpenSheet yang terpusat dan aman.
- Tidak ada data API yang dibuat-buat atau di-hardcode sebagai pengganti data resmi.

**Instruksi terakhir untuk AI implementer:** baca `App.json` dan seluruh repository sebelum coding. Gunakan prompt ini sebagai requirement implementasi final. Jangan mengubah `App.json`. Jangan mengubah atau menambah backend. Jangan mengarang endpoint write. Implementasikan secara minimal, pertahankan konfigurasi deployment yang ada, dan verifikasi hasilnya sebelum melaporkan selesai.
