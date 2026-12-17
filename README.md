# Editorial Dark Portfolio & Modular Static CMS

Template portofolio statis (HTML + Tailwind CDN + Vanilla JS) dengan **CMS Editor (`admin.html`)**, pemutar musik persisten lintas-halaman, dan konfigurasi penuh melalui satu file JSON (`data/content.json`), tanpa perlu proses build atau backend.

## Cara Pakai Untuk Siapa Saja (Clone & Customize)

1. **Clone / Download repository ini**
   ```bash
   git clone https://github.com/bimadewa7/Portofolio.git
   cd Portofolio
   ```

2. **Jalankan server lokal** (pilih salah satu):
   ```bash
   python -m http.server 8000
   ```
   atau menggunakan ekstensi **Live Server** di VS Code.

3. **Buka CMS Editor (`admin.html`)**
   - Lokal: `http://localhost:8000/admin.html`
   - Online (atau langsung dari link `CMS Editor` di footer web)
   - Klik **"Pakai Template Kosong (Starter)"** di sidebar kiri bawah jika ingin memulai dari data placeholder yang bersih.

4. **Atur seluruh konten & tampilan di CMS**
   - **Profil Utama:** Nama, monogram logo & favicon, peran, status, IPK, lokasi, bio, dan path avatar.
   - **Pendidikan & Statistik:** Angka statistik, institusi, dan daftar mata kuliah.
   - **Keahlian & Skills:** 4 domain keahlian, progress bar teknis, sertifikasi, dan bahasa.
   - **Prestasi & Pengalaman:** Timeline pencapaian & banner ketersediaan magang/kerja.
   - **Galeri Foto:** Tumpukan album swipeable (loop) + roll film 35mm otomatis (berhenti saat ditekan). Mendukung upload gambar lokal (auto-compress WebP/JPEG) dan auto-convert link share Google Drive.
   - **Informasi Kontak:** Telepon, email (otomatis terhubung ke FormSubmit.co), dan lokasi.
   - **Pemutar Musik:** Hybrid player mendukung file MP3 lokal, URL audio langsung, maupun link YouTube (nonstop lintas halaman).
   - **Tampilan & Situs:** Theme Preset (Split-LP Duotone Crimson+Violet, Crimson, Violet, Noir), warna aksen, catatan footer, watermark kaligrafi, toggle efek komik Scott Pilgrim (button pop, stage wipe, halftone), dan toggle widget musik.

5. **Simpan ke Website Anda**
   - Perubahan di `admin.html` otomatis tersimpan sebagai **Draft Preview** di browser (`localStorage`), sehingga Anda bisa klik **"Buka Website Preview"** untuk melihat hasilnya langsung.
   - Jika sudah sesuai, klik **"Unduh Data (content.json)"** di kanan atas CMS, lalu timpa file `data/content.json` di folder proyek Anda.
   - Ganti foto di folder `images/` dan audio di folder `sounds/` jika diperlukan.

6. **Deploy**
   - Push ke GitHub dan hubungkan ke **Vercel**, **Netlify**, atau **GitHub Pages** (tidak perlu build command atau output directory khusus).
