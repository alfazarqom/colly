# PROMPT.md — Colly / Giveaway Willie Salim

> Sumber spesifikasi: `App.json` versi 2.6 pada branch `main`.
> Dokumen ini adalah prompt implementasi aplikasi. Nilai contoh di `App.json` tidak boleh dianggap sebagai data transaksi atau bukti pemenang sungguhan.

## 1. Peran dan tujuan

Bertindak sebagai senior React engineer, UI/UX designer, dan application architect. Bangun aplikasi web mobile-first berdasarkan struktur layar dan komponen pada `App.json`.

Nama aplikasi pada spesifikasi: **Giveaway Willie Salim**.

Tujuan implementasi adalah menyediakan antarmuka informasi giveaway, dashboard, pengajuan klaim hadiah, riwayat pencairan, galeri testimoni video, dan profil pengguna. Jangan menyatakan aplikasi ini resmi, berafiliasi, atau mendapat persetujuan dari Willie Salim maupun pihak lain kecuali bukti otorisasi resmi memang disediakan oleh pemilik proyek.

## 2. Aturan utama dan batasan kejujuran

1. Jangan membuat, mengarang, atau memalsukan pemenang, transaksi, bukti transfer, nomor resi, testimoni, video, statistik pencairan, kuota, atau klaim pembayaran.
2. Semua data contoh dalam `App.json` (termasuk nominal Rp20.000.000, total Rp200.000.000, nama, tanggal, metode transfer, dan nomor transaksi) wajib diperlakukan sebagai **placeholder/demo** sampai tersedia sumber data backend yang sah dan dapat diverifikasi.
3. Jika data masih statis, tampilkan label yang jelas seperti **Data Demo** atau gunakan empty state. Jangan menyajikannya seolah-olah transaksi atau penerima hadiah nyata.
4. Jangan menggunakan foto, logo, nama, atau identitas pihak ketiga untuk menyiratkan dukungan/afiliasi tanpa izin. Jika hak penggunaan aset belum dikonfirmasi, gunakan placeholder visual yang netral.
5. Jangan meminta password, PIN, OTP, CVV, akses akun bank/e-wallet, atau biaya administrasi untuk mengklaim hadiah.
6. Formulir klaim hanya boleh digunakan dalam program yang sah dan telah diverifikasi. Jelaskan tujuan pengumpulan data, dasar pemrosesan, masa penyimpanan, dan kanal bantuan sebelum pengguna mengirim data.
7. Jangan menyimpan nomor rekening, nomor WhatsApp, atau data keuangan di `localStorage`, `sessionStorage`, URL, log, atau analytics. Kirim hanya melalui backend aman setelah kontrak API dan mekanisme perlindungan data disediakan.
8. Jangan membuat status pencairan otomatis menjadi berhasil. Status harus berasal dari sumber backend yang berwenang.
9. Jangan mengarang endpoint, kredensial, database, atau integrasi pembayaran. Jika belum tersedia, buat UI dengan mock data yang diberi label demo dan jelaskan batasannya.
10. Jangan menghapus atau mengubah struktur bisnis yang dinyatakan dalam `App.json` tanpa alasan teknis yang dijelaskan.

## 3. Teknologi dan layout

- Framework: React.
- Buat antarmuka responsif dengan pendekatan mobile-first.
- Lebar konten utama maksimum 500px dan berada di tengah pada layar desktop.
- Layout utama menggunakan kolom vertikal, lebar 100%, dan tinggi minimum mengikuti viewport.
- Konten halaman dapat di-scroll; header dan navigasi harus tetap mudah diakses.
- Gunakan komponen reusable dan pemisahan tanggung jawab yang jelas.
- Pertahankan kompatibilitas dengan struktur repository yang sudah ada. Periksa konfigurasi dan dependensi sebelum memilih tooling atau mengubah file proyek.
- Jangan menambahkan framework, library, backend, atau layanan eksternal baru tanpa kebutuhan yang jelas.

## 4. Alur aplikasi dan autentikasi

### 4.1 SplashScreen

- Tampilkan identitas aplikasi dan badge **100% Tanpa Potongan** hanya jika klaim tersebut telah diverifikasi dan disetujui pemilik program. Jika belum, jangan tampilkan sebagai fakta.
- Tampilkan ringkasan total, count bar, serta ringkasan pencairan hari ini hanya dari data sah. Untuk mode demo, beri label Data Demo.
- Sediakan tombol **Masuk** menuju LoginScreen.
- Background image dari `App.json` adalah referensi, bukan izin penggunaan. Gunakan hanya jika hak penggunaannya telah dipastikan; selain itu gunakan visual netral.

### 4.2 LoginScreen

- Sediakan input nomor telepon bertipe `tel` dan validasi input.
- Tombol **Masuk** memvalidasi nomor telepon dan menjalankan alur autentikasi yang benar.
- Sesuai requirement aplikasi, setelah login berhasil nomor telepon dapat disimpan di `localStorage` untuk mengenali sesi/perangkat dan melakukan autologin pada kunjungan berikutnya.
- Saat data sesi valid ditemukan, lewati LoginScreen dan arahkan pengguna langsung ke AppScreen.
- Jangan menyimpan password, OTP, token sensitif, data rekening, atau informasi keuangan di `localStorage`.
- Nomor telepon saja bukan bukti autentikasi. Untuk produksi, implementasikan verifikasi OTP atau mekanisme autentikasi aman melalui backend. Jika backend belum tersedia, tandai login sebagai mode demo dan jangan mengklaim identitas pengguna telah terverifikasi.
- Sediakan mekanisme logout yang membersihkan data sesi lokal.

### 4.3 AppScreen

Struktur:
- Header: Logo, notification button, profile button.
- Content: halaman aktif.
- BottomNav: Dashboard, Cairkan, Testimoni, Testimoni Video.

Navigasi harus bekerja dan mempertahankan state halaman dengan benar. Tombol profil membuka ProfilePage.

## 5. Detail halaman

### 5.1 DashboardPage

Buat bagian berikut sesuai urutan:

**TotalBalanceSection**
- Total hadiah, badge, progress, jumlah dicairkan, dan sisa dana.
- Tombol **Tarik Dana Hadiah** menuju CairkanPage.
- Semua angka harus berasal dari data yang terverifikasi; data statis hanya boleh muncul sebagai demo.

**WinnerAnnouncementSection**
- Badge, kuota, judul, dan deskripsi pengumuman.
- Jangan menyebut daftar atau kuota penerima sebagai fakta jika belum ada data resmi.

**WinnerInfoBannerSection**
- Informasi langkah klaim dan nominal hadiah.
- Tombol/tautan menuju CairkanPage.
- Hindari bahasa yang memberi kesan pengguna sudah pasti menang sebelum statusnya diverifikasi.

**DisbursementHistorySection**
- Tampilkan riwayat pencairan dari sumber backend yang berwenang.
- Sediakan pencarian berdasarkan nama, metode, atau nomor referensi yang aman ditampilkan.
- Setiap item dapat membuka ReceiptModal jika data bukti tersedia dan telah diverifikasi.
- Tampilkan status secara eksplisit, misalnya Menunggu, Diproses, Berhasil, atau Gagal, sesuai status backend.
- Jangan membuat bukti transaksi atau nomor resi palsu. Jangan tampilkan nomor rekening/telepon lengkap.

### 5.2 CairkanPage

Buat halaman pengajuan klaim dengan:
- Banner informasi program dan nominal hadiah.
- Form berjudul **Formulir Pencairan Hadiah**.
- Field nama lengkap sesuai rekening.
- Pilihan tujuan transfer yang dikelompokkan:
  - E-Wallet: DANA, GoPay, OVO, ShopeePay, LinkAja.
  - Transfer Bank: BCA, BRI, Mandiri, BNI, BSI, SeaBank.
- Field nomor rekening/nomor akun tujuan.
- Field nomor WhatsApp konfirmasi.
- Tombol **Ajukan Pencairan Sekarang**.

Validasi:
- Semua field wajib diisi sesuai ketentuan program.
- Validasi nomor telepon dan nomor rekening tanpa mengubah atau menghilangkan digit awal.
- Tampilkan ringkasan dan persetujuan pengguna sebelum pengiriman.
- Sertakan pemberitahuan privasi dan tujuan penggunaan data.
- Cegah pengiriman ganda dan tampilkan loading, sukses, serta error state.
- Jangan mengirim atau menyimpan data ke layanan eksternal yang belum dikonfigurasi dan diverifikasi.
- Dalam mode tanpa backend, tampilkan bahwa pengajuan belum benar-benar dikirim.

### 5.3 TestimoniPage

Di `App.json`, konten `TestimoniPage` saat ini berisi struktur form klaim yang hampir sama dengan `CairkanPage`. Ini merupakan duplikasi/ketidaksesuaian spesifikasi.

Penanganan:
- Jangan menggandakan form pencairan pada halaman Testimoni.
- Jadikan halaman ini sebagai halaman testimoni teks hanya jika tersedia testimoni asli, izin publikasi, dan sumber yang dapat diverifikasi.
- Jika belum ada konten sah, tampilkan empty state yang jujur.
- Jangan mengarang kutipan, identitas, foto, atau cerita penerima hadiah.

### 5.4 TestiVideoPage

- Judul: **Galeri Testi Video Resmi** hanya boleh digunakan jika video dan status resminya telah diverifikasi. Jika belum, gunakan judul netral **Galeri Video**.
- Deskripsi: rekaman video pemenang hanya jika benar-benar tersedia dan telah mendapat izin publikasi.
- Sediakan filter ALL, REAKSI, dan MUTASI.
- Kategori video: REAKSI dan MUTASI.
- Setiap item dapat memuat nama publik yang telah mendapat izin, lokasi umum, metode pembayaran bila relevan, kategori, durasi, nominal, tanggal, dan caption.
- Jangan mengarang video atau metadata. Jika belum ada aset, tampilkan empty state.
- Form upload/admin tidak boleh diasumsikan tersedia untuk pengguna umum hanya karena field upload tercantum pada `App.json`. Implementasikan hanya jika ada requirement role dan backend admin yang sah.
- Pastikan kontrol pemutaran video, loading, error, dan aksesibilitas berfungsi.

### 5.5 ProfilePage

- Sediakan tampilan profil dasar dan nomor telepon yang disamarkan.
- Sediakan logout.
- Jangan menampilkan atau menyimpan informasi sensitif yang tidak diperlukan.
- Jika data profil belum tersedia dari backend, gunakan empty state.

## 6. Komponen dan interaksi

Implementasikan komponen yang diperlukan, setidaknya:
- AppShell
- SplashScreen
- LoginScreen
- AppHeader
- DashboardPage
- CairkanPage
- TestimoniPage
- TestiVideoPage
- ProfilePage
- BottomNav
- FormField
- SelectField
- TransactionItem
- ReceiptModal
- NotificationPanel
- LoadingState
- ErrorState
- EmptyState
- Toast/feedback component

Ketentuan interaksi:
- Semua tombol, tab, filter, form, modal, dan navigasi harus memiliki aksi nyata.
- Hindari tombol dekoratif yang tidak berfungsi.
- Modal dapat ditutup dengan tombol close dan perilaku keyboard yang wajar.
- Form memiliki validasi inline dan pesan error yang mudah dipahami.
- Gunakan semantic HTML, label input, focus state, dan dukungan keyboard.
- Format mata uang Rupiah menggunakan format Indonesia.
- Format tanggal menggunakan locale Indonesia.
- Tangani loading, empty, error, dan success state pada setiap bagian yang mengambil data.

## 7. Data model dan integrasi

`App.json` mendeskripsikan UI, bukan kontrak backend. Karena itu:
- Pisahkan data layer dari komponen UI.
- Buat interface/service boundary untuk autentikasi, dashboard summary, riwayat transaksi, klaim, profil, dan galeri.
- Jangan mengarang endpoint atau skema database.
- Gunakan mock repository lokal hanya untuk pengembangan UI dan beri label Data Demo.
- Jangan mencampur data demo dengan data produksi.
- Jangan menyatakan klaim atau pencairan berhasil sebelum server mengonfirmasi.
- Terapkan validasi dan otorisasi di backend; validasi frontend bukan pengganti keamanan server.
- Minimalkan data pribadi yang ditampilkan dan dikumpulkan.

## 8. Visual direction

- Mobile-first, rapi, modern, mudah dipahami.
- Prioritaskan hierarki informasi, keterbacaan, kontras, dan konsistensi komponen.
- Gunakan card untuk ringkasan, riwayat, dan banner.
- Gunakan spacing konsisten dan ukuran tap target yang nyaman.
- Hindari desain yang meniru identitas pihak ketiga atau menciptakan kesan endorsement yang belum terbukti.
- Jangan menampilkan urgency palsu, countdown palsu, klaim “pasti menang”, atau tekanan untuk segera memberikan data keuangan.

## 9. Kualitas, keamanan, dan verifikasi

Sebelum menyatakan implementasi selesai:
1. Periksa struktur repository, package manager, scripts, konfigurasi build, dan file yang sudah ada.
2. Jangan menimpa konfigurasi atau file existing tanpa alasan.
3. Pastikan aplikasi dapat dijalankan dan dibuild menggunakan scripts repository.
4. Uji seluruh navigasi dan interaksi utama.
5. Uji validasi form, input nomor yang memiliki angka nol di depan, loading/error/success, serta pencegahan submit ganda.
6. Uji autologin dan logout, termasuk kondisi localStorage kosong, rusak, atau sesi tidak valid.
7. Pastikan data demo selalu diberi label dan tidak tercampur dengan data produksi.
8. Pastikan tidak ada rahasia, token, atau data keuangan yang ditulis ke browser storage atau log.
9. Laporkan hasil build/test secara faktual. Jangan mengklaim test lulus jika belum dijalankan.

## 10. Output yang diharapkan

Hasilkan aplikasi React yang:
- Mengikuti arsitektur layar dan alur `App.json` versi 2.6.
- Mengimplementasikan SplashScreen, LoginScreen, AppScreen, DashboardPage, CairkanPage, TestimoniPage, TestiVideoPage, ProfilePage, dan BottomNav.
- Mendukung pengenalan sesi lokal dan autologin sesuai batasan keamanan di atas.
- Memiliki UI responsif dengan lebar maksimum 500px.
- Menggunakan data demo yang ditandai secara transparan sampai backend resmi tersedia.
- Tidak memalsukan pemenang, transaksi, testimoni, afiliasi, atau status pembayaran.

**Instruksi terakhir:** baca seluruh repository sebelum coding. Pertahankan teknologi dan pola yang sudah digunakan. Implementasikan hanya hal yang dapat dibuktikan dari spesifikasi atau repository; catat asumsi dan gap secara eksplisit, lalu verifikasi hasilnya.
