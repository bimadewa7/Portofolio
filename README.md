# Editorial Dark Portfolio & Modular Static CMS

Template portofolio statis (HTML + Tailwind CDN + Vanilla JS) dengan **CMS Editor (`admin.html`)**, pemutar musik persisten lintas-halaman, dan konfigurasi penuh melalui satu file JSON (`data/content.json`) — tanpa perlu proses build atau backend.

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
   - **Galeri Foto:** Daftar foto bento grid + lightbox.
   - **Informasi Kontak:** Telepon, email (otomatis terhubung ke FormSubmit.co), dan lokasi.
   - **Pemutar Musik:** Daftar MP3 untuk widget pemutar musik.
   - **Tampilan & Situs:** Warna aksen tema (`--accent-moody`), catatan copyright footer, watermark kaligrafi (teks, stempel merah, opasitas, aktif/nonaktif), dan toggle widget musik.

5. **Simpan ke Website Anda**
   - Perubahan di `admin.html` otomatis tersimpan sebagai **Draft Preview** di browser (`localStorage`), sehingga Anda bisa klik **"Buka Website Preview"** untuk melihat hasilnya langsung.
   - Jika sudah sesuai, klik **"Unduh Data (content.json)"** di kanan atas CMS, lalu timpa file `data/content.json` di folder proyek Anda.
   - Ganti foto di folder `images/` dan audio di folder `sounds/` jika diperlukan.

6. **Deploy**
   - Push ke GitHub dan hubungkan ke **Vercel**, **Netlify**, atau **GitHub Pages** (tidak perlu build command atau output directory khusus).
