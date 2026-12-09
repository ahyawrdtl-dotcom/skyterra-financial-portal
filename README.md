# SkyTerra Financial & Cash Flow Portal

Web portal manajemen arus kas, laporan keuangan, dan inventarisasi sparepart alat survei untuk PT SkyTerra Nusantara.

---

## Fitur Utama

- **Dashboard Overview (Bench Overview)**  
  Ringkasan arus kas real-time, grafik tren pemasukan/pengeluaran, dan metrik saldo keuangan perusahaan.

- **Manajemen Arus Kas (Cash Flow)**  
  Pencatatan transaksi kas harian (pemasukan & pengeluaran) baik secara satuan (*single input*) maupun unggah massal (*bulk upload* file Excel/CSV).

- **Inventarisasi Sparepart**  
  Pengelolaan stok suku cadang alat survei dan pemetaan geospasial, pencatatan stok masuk/keluar, serta notifikasi stok menipis.

- **Kalkulasi Pajak & Selisih Saldo**  
  Perhitungan otomatis estimasi beban pajak (PPh/PPN) dan analisis selisih pencatatan saldo kas.

- **Role-Based Access Control (RBAC)**  
  Pembatasan hak akses berbasis peran (Super Admin, Manajer Divisi, dan Viewer) dengan isolasi data antar-divisi.

- **Ekspor Laporan PDF & Audit Log**  
  Unduh laporan keuangan siap cetak (bulanan, kuartalan, tahunan) berformat PDF dan pelacakan riwayat aktivitas perubahan data.

---

## Login & Hak Akses

Semua halaman `/dashboard` dilindungi login. Sesi disimpan di cookie `httpOnly` yang ditandatangani HMAC (berlaku 8 jam).

Akun demo (data simulasi di `src/lib/auth.ts`):

| Peran | Email | Kata sandi |
|---|---|---|
| Super Admin | admin@skyterra.co.id | Admin#2026 |
| Manajer Divisi | manajer@skyterra.co.id | Manajer#2026 |
| Viewer | viewer@skyterra.co.id | Viewer#2026 |

Aturan akses per halaman diatur di `src/lib/roles.ts`.

Halaman **Profil Saya** (`/dashboard/profile`, atau klik nama di header) menampilkan data akun, sisa waktu sesi, dan form ubah kata sandi. Untuk saat ini kata sandi baru disimpan di memori server dan kembali ke bawaan saat server di-restart. Isi `AUTH_SECRET` di `.env.local` sebelum menjalankan di production.

### Upload Transaksi (Arus Kas)

Halaman Arus Kas kosong sampai ada data yang di-upload atau ditambahkan manual. **Bulk Upload** menerima `.xlsx`/`.csv` (maks. 2 MB, 500 baris) dengan kolom `Tanggal | Keterangan | Divisi | Kategori | Jenis | Jumlah`; template bisa diunduh dari dialog upload. File divalidasi di server per baris (tanggal, divisi, kategori vs jenis, jumlah) dan ditampilkan pratinjaunya sebelum diimpor; baris error dilewati. Manajer Divisi hanya bisa mengimpor dan melihat data divisinya, Viewer hanya melihat. Data disimpan di tabel `Transaction` PostgreSQL (atau memori server bila `DATABASE_URL` kosong).

### Inventaris Sparepart

Tabel sparepart (nama, kategori, stok, min. stok, harga satuan) dengan CRUD lengkap: tambah barang, edit data barang, hapus, serta pencatatan **stok masuk / keluar** beserta riwayatnya. Barang dengan stok di bawah batas minimum ditandai merah, muncul paling atas, dan dirangkum di banner peringatan. Validasi dilakukan di server (nama tidak boleh dobel, angka bulat ≥ 0, stok keluar tidak boleh melebihi sisa). Super Admin & Manajer Divisi bisa mengubah, Viewer hanya melihat. Data disimpan di tabel `Sparepart` & `StockMovement` PostgreSQL (atau memori server bila `DATABASE_URL` kosong).

---

## Tech Stack

- **Frontend:** Next.js (React), Tailwind CSS
- **Icons & Charts:** Lucide Icons, Recharts
- **Backend:** Next.js API Routes / Server Actions
- **Database:** PostgreSQL 16 + Prisma ORM

---

## Memulai (Getting Started)

### Prasyarat

- [Node.js](https://nodejs.org/) 18 ke atas
- **PostgreSQL 16** — pilih salah satu:
  - [Docker Desktop](https://www.docker.com/products/docker-desktop/) (paling mudah, database dibuat otomatis lewat `docker-compose.yml`), atau
  - PostgreSQL yang diinstal langsung ([installer Windows](https://www.postgresql.org/download/windows/)), atau
  - Database cloud gratis (Neon / Supabase)

### Instalasi

1. **Clone & install dependensi**
   ```bash
   git clone https://github.com/wirdatulahya/financial-report-skyterra.git
   cd financial-report-skyterra
   npm install
   ```

2. **Buat file `.env`** dari contoh (Prisma hanya membaca `.env`, **bukan** `.env.local`):
   ```bash
   cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
   ```
   Isi `AUTH_SECRET` dengan string acak. `DATABASE_URL` bawaan sudah cocok dengan container Docker.

3. **Siapkan database** (membuat container + semua tabel):
   ```bash
   npm run db:setup
   ```
   Tanpa Docker: buat database kosong `skyterra_db` di PostgreSQL-mu, sesuaikan `DATABASE_URL`, lalu jalankan `npm run db:migrate`.

4. **Jalankan aplikasi**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000). Akun demo otomatis dibuat di tabel `User` saat login pertama.

> Tanpa `DATABASE_URL`, aplikasi tetap jalan memakai penyimpanan memori (data hilang saat server restart). Kalau `DATABASE_URL` diisi tapi database belum berjalan, halaman akan error — jalankan `npm run db:up` dulu.

### Struktur Database

Skema ada di `prisma/schema.prisma`, migrasi di `prisma/migrations/`.

| Tabel | Isi |
| :--- | :--- |
| `User` | Akun, peran (RBAC), divisi, hash kata sandi |
| `Transaction` | Transaksi arus kas (upload & input manual) |
| `Sparepart` | Master barang inventaris |
| `StockMovement` | Riwayat stok masuk/keluar (terhapus otomatis bila barangnya dihapus) |

Untuk mengubah skema: edit `schema.prisma`, lalu `npx prisma migrate dev --name nama_perubahan`, dan commit folder migrasi yang terbentuk.

---

## Perintah yang Tersedia (Scripts)

| Perintah | Deskripsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server lokal mode pengembangan |
| `npm run build` | Membuat build aplikasi untuk produksi |
| `npm run start` | Menjalankan aplikasi hasil build produksi |
| `npm run lint` | Memeriksa format dan kesalahan kode (*linting*) |
| `npm run db:setup` | Menyalakan container PostgreSQL lalu membuat semua tabel |
| `npm run db:up` / `db:down` | Menyalakan / mematikan container PostgreSQL (data tetap tersimpan) |
| `npm run db:migrate` | Menerapkan migrasi ke database di `DATABASE_URL` |
| `npm run db:studio` | Membuka Prisma Studio untuk melihat & mengedit isi tabel |
