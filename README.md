# WebGIS Monitoring Iklim Mikro Kota Semarang

Aplikasi **WebGIS & IoT Monitoring** untuk memantau suhu udara, kelembaban relatif, dan parameter lingkungan pada **9 titik pemantauan** di Kota Semarang (dari wilayah Pesisir hingga Semarang Atas) yang terintegrasi dengan **4 Channel ThingSpeak** dan peta interaktif berbasis **qgis2web / Leaflet**.

## Struktur Proyek

```text
webgis_semarang/
├── index.html          # Beranda: ringkasan arsitektur sensor, 9 titik live, wilayah studi
├── maps.html           # Peta interaktif full-viewport + slide-over drawer statistik real-time
├── about.html          # Profil tim pengembang & informasi mata kuliah
├── style.css           # Sistem desain Modern Geospatial Dashboard
├── script.js           # Pengambilan data ThingSpeak, render chart dinamis, kontrol drawer
├── generate-config.js  # Script generator config.js dari file .env
├── .env.example        # Template variabel lingkungan ThingSpeak
├── .gitignore          # Mengabaikan .env, config.js, dan node_modules/
├── data/               # Layer GeoJSON hasil ekspor qgis2web
├── js/ & css/          # Library Leaflet, FontAwesome, dan plugin qgis2web
├── legend/             # Ikon legenda layer peta
└── images/             # Foto dokumentasi 9 titik stasiun
```

## Persiapan & Konfigurasi (`.env`)

Proyek ini menyimpan seluruh **Channel ID** dan **Read API Key ThingSpeak** di dalam file `.env` agar tidak ter-commit ke GitHub.

1. **Clone repository ini**, lalu masuk ke folder proyek:
   ```bash
   cd webgis_semarang
   ```

2. **Salin `.env.example` menjadi `.env`:**
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item .env.example .env
     ```
   - **Linux / macOS / Git Bash:**
     ```bash
     cp .env.example .env
     ```

3. **Isi file `.env`** dengan Channel ID dan Read API Key ThingSpeak milik Anda:
   ```env
   THINGSPEAK_CH1_ID=YOUR_CH1_ID_HERE
   THINGSPEAK_CH1_READ_API_KEY=YOUR_CH1_READ_API_KEY_HERE

   THINGSPEAK_CH2_ID=YOUR_CH2_ID_HERE
   THINGSPEAK_CH2_READ_API_KEY=YOUR_CH2_READ_API_KEY_HERE

   THINGSPEAK_CH3_ID=YOUR_CH3_ID_HERE
   THINGSPEAK_CH3_READ_API_KEY=YOUR_CH3_READ_API_KEY_HERE

   THINGSPEAK_CH4_ID=YOUR_CH4_ID_HERE
   THINGSPEAK_CH4_READ_API_KEY=YOUR_CH4_READ_API_KEY_HERE
   ```

4. **Generate `config.js` dari `.env`:**
   Pastikan [Node.js](https://nodejs.org/) sudah terpasang, lalu jalankan:
   ```bash
   node generate-config.js
   ```
   Perintah ini akan membuat file `config.js` (otomatis diabaikan oleh `.gitignore`) yang dibaca oleh browser melalui `window.APP_CONFIG`.

   > **Catatan:** Setiap kali Anda mengubah nilai di `.env`, jalankan ulang `node generate-config.js` lalu muat ulang browser.

## Menjalankan Proyek Secara Lokal

Setelah `config.js` dibuat, Anda dapat menjalankan aplikasi menggunakan salah satu cara berikut:

- **Live Server (VS Code):** Klik kanan `index.html` → **Open with Live Server**.
- **Python HTTP Server:**
  ```bash
  python -m http.server 8000
  ```
  Lalu buka `http://localhost:8000`.
- **Node.js (`npx serve`):**
  ```bash
  npx serve .
  ```

## Pemetaan 4 Channel ThingSpeak

| Channel | Zona | Titik Pemantauan | Mapping Field |
| --- | --- | --- | --- |
| `ch1` | Pesisir | Titik 1 (Tanjung Emas), Titik 2 (Pantai Marina) | `f1–f2` Suhu/Hum 1, `f3` Rob, `f4–f5` Suhu/Hum 2, `f6` Angin, `f7–f8` Lat/Lon |
| `ch2` | Heritage & Industri | Titik 3 (Kota Lama), Titik 4 (Terboyo) | `f1–f2` Suhu/Hum 3, `f3` MQ-135, `f4–f5` Suhu/Hum 4, `f6` Gas, `f7–f8` Lat/Lon |
| `ch3` | Pusat Kota | Titik 5 (Simpang Lima), Titik 6 (Lawang Sewu) | `f1–f2` Suhu/Hum 5, `f3` CO, `f4–f5` Suhu/Hum 6, `f6` Lux, `f7–f8` Lat/Lon |
| `ch4` | Semarang Atas | Titik 7 (UNDIP), Titik 8 (Goa Kreo), Titik 9 (Banyumanik) | `f1–f2` Suhu/Hum 7, `f3` BMP280, `f4–f5` Suhu/Hum 8, `f6` Tanah, `f7–f8` Suhu/Hum 9 |
