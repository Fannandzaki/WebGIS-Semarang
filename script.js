// =========================================================================
// 1. NAVIGASI RESPONSIF (Berlaku di index.html, maps.html, dan about.html)
// =========================================================================
const navMenuToggle = document.getElementById("nav-menu-toggle");
const navLinks = document.getElementById("nav-links");

if (navMenuToggle && navLinks) {
  navMenuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navMenuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

// =========================================================================
// 2. SLIDE-OVER DRAWER STATISTIK & FILTER ZONA (Khusus maps.html)
// =========================================================================
const mapWorkspace = document.getElementById("map-workspace");
const openDrawerBtn = document.getElementById("toggle-statistics");
const closeDrawerBtn = document.getElementById("close-drawer-btn");

function syncMapSize() {
  if (typeof map !== "undefined" && map && typeof map.invalidateSize === "function") {
    setTimeout(() => map.invalidateSize(), 310);
  }
}

function setDrawerOpen(open) {
  if (!mapWorkspace) return;
  mapWorkspace.classList.toggle("drawer-open", open);
  if (openDrawerBtn) openDrawerBtn.setAttribute("aria-expanded", String(open));
  syncMapSize();
}

if (openDrawerBtn && mapWorkspace) {
  openDrawerBtn.addEventListener("click", () => {
    const isOpen = mapWorkspace.classList.contains("drawer-open");
    setDrawerOpen(!isOpen);
  });
}

if (closeDrawerBtn) {
  closeDrawerBtn.addEventListener("click", () => setDrawerOpen(false));
}

// Tutup drawer dengan tombol Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && mapWorkspace && mapWorkspace.classList.contains("drawer-open")) {
    setDrawerOpen(false);
  }
});

// Filter zona stasiun di panel statistik
const zoneButtons = document.querySelectorAll(".zone-btn");
if (zoneButtons.length > 0) {
  zoneButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      zoneButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.getAttribute("data-filter");
      document.querySelectorAll(".station-wrapper").forEach((el) => {
        if (filter === "all" || el.getAttribute("data-zone") === filter) {
          el.style.display = "block";
        } else {
          el.style.display = "none";
        }
      });
    });
  });
}

// =========================================================================
// 3. KONFIGURASI 4 CHANNEL THINGSPEAK (DIBACA DARI config.js / .env)
// =========================================================================
const APP_CHANNELS = (window.APP_CONFIG && window.APP_CONFIG.CHANNELS) || {};

const CHANNELS = {
  ch1: APP_CHANNELS.ch1 || { id: "", readKey: "" }, // Wokwi_Ch1_Pesisir (Titik 1 & 2)
  ch2: APP_CHANNELS.ch2 || { id: "", readKey: "" }, // Wokwi_Ch2_Heritage (Titik 3 & 4)
  ch3: APP_CHANNELS.ch3 || { id: "", readKey: "" }, // Wokwi_Ch3_Kota (Titik 5 & 6)
  ch4: APP_CHANNELS.ch4 || { id: "", readKey: "" }, // Wokwi_Ch4_Atas (Titik 7, 8 & 9)
};

function hasValidConfig() {
  return ["ch1", "ch2", "ch3", "ch4"].every(
    (key) => CHANNELS[key] && CHANNELS[key].id && CHANNELS[key].readKey
  );
}

function buildUrl(ch) {
  return `https://api.thingspeak.com/channels/${ch.id}/feeds/last.json?timezone=Asia%2FJakarta&api_key=${ch.readKey}`;
}

function hydrateThingSpeakUI() {
  // Tampilkan ID channel secara dinamis dari config.js
  document.querySelectorAll("[data-channel-label]").forEach((el) => {
    const chKey = el.getAttribute("data-channel-label");
    const ch = CHANNELS[chKey];
    el.textContent = ch && ch.id ? `ID: ${ch.id}` : "ID: belum diatur";
  });

  // Injeksi URL iframe chart ThingSpeak dari config.js
  document.querySelectorAll("iframe[data-channel][data-chart]").forEach((iframe) => {
    const chKey = iframe.getAttribute("data-channel");
    const chartNum = iframe.getAttribute("data-chart");
    const color = iframe.getAttribute("data-color") || "%230F766E";
    const ch = CHANNELS[chKey];
    if (ch && ch.id && ch.readKey) {
      iframe.src = `https://thingspeak.com/channels/${ch.id}/charts/${chartNum}?api_key=${ch.readKey}&bgcolor=%23ffffff&color=${color}&dynamic=true&results=30&type=line&update=20`;
    }
  });
}

function formatVal(val, suffix = "", decimals = 1) {
  const num = parseFloat(val);
  return isNaN(num) ? "--" : `${num.toFixed(decimals)}${suffix}`;
}

function setMetric(id, val, suffix = "", decimals = 1) {
  const el = document.getElementById(id);
  if (el) el.innerText = formatVal(val, suffix, decimals);
}

function updateStation(num, suhu, hum, extraVal = null, extraSuffix = "", lat = null, lon = null) {
  // Update di maps.html
  setMetric(`suhu-titik${num}`, suhu, " °C");
  setMetric(`kelembaban-titik${num}`, hum, " %");
  if (extraVal !== null) {
    setMetric(`extra-titik${num}`, extraVal, extraSuffix);
  }

  // Update preview live di index.html
  setMetric(`home-suhu-${num}`, suhu, " °C");
  setMetric(`home-hum-${num}`, hum, " %");

  // Update koordinat GPS jika data dari ThingSpeak valid (area Semarang)
  const latNum = parseFloat(lat);
  const lonNum = parseFloat(lon);
  if (!isNaN(latNum) && !isNaN(lonNum) && latNum < -6.5 && latNum > -7.5 && lonNum > 110.0 && lonNum < 111.0) {
    const coordEl = document.getElementById(`coordinate${num}`);
    if (coordEl) coordEl.innerText = `${latNum.toFixed(5)} | ${lonNum.toFixed(5)}`;

    const latEl = document.getElementById(`lat${num}`);
    const lonEl = document.getElementById(`long${num}`);
    const mapLink = document.getElementById(`go-to-maps${num}`);
    if (latEl) latEl.innerText = latNum.toFixed(5);
    if (lonEl) lonEl.innerText = lonNum.toFixed(5);
    if (mapLink) mapLink.href = `https://www.google.com/maps?q=${latNum},${lonNum}`;
  }
}

function setLiveIndicator(isError, text) {
  const statusEl = document.getElementById("last-update");
  const navStatusEl = document.getElementById("nav-last-update");
  document.querySelectorAll(".live-dot").forEach((dot) => {
    dot.classList.toggle("error", isError);
  });
  if (statusEl && text) statusEl.innerText = text;
  if (navStatusEl && text) navStatusEl.innerText = isError ? "Offline" : "Live";
}

async function fetchAllChannels() {
  // Hanya fetch jika halaman memiliki elemen sensor (index.html atau maps.html)
  if (!document.getElementById("suhu-titik1") && !document.getElementById("home-suhu-1")) {
    return;
  }

  const warningEl = document.getElementById("config-warning");
  if (!hasValidConfig()) {
    if (warningEl) warningEl.classList.add("visible");
    setLiveIndicator(
      true,
      "Konfigurasi ThingSpeak belum ditemukan. Jalankan: node generate-config.js"
    );
    return;
  } else if (warningEl) {
    warningEl.classList.remove("visible");
  }

  try {
    const [d1, d2, d3, d4] = await Promise.all([
      fetch(buildUrl(CHANNELS.ch1)).then((r) => r.json()),
      fetch(buildUrl(CHANNELS.ch2)).then((r) => r.json()),
      fetch(buildUrl(CHANNELS.ch3)).then((r) => r.json()),
      fetch(buildUrl(CHANNELS.ch4)).then((r) => r.json()),
    ]);

    // Channel 1: Pesisir (Titik 1 & 2)
    updateStation(1, d1.field1, d1.field2, d1.field3, " cm", d1.field7, d1.field8);
    updateStation(2, d1.field4, d1.field5, d1.field6, " m/s");

    // Channel 2: Heritage & Industri (Titik 3 & 4)
    updateStation(3, d2.field1, d2.field2, d2.field3, " AQI", d2.field7, d2.field8);
    updateStation(4, d2.field4, d2.field5, d2.field6, " ppm");

    // Channel 3: Pusat Kota (Titik 5 & 6)
    updateStation(5, d3.field1, d3.field2, d3.field3, " ppm", d3.field7, d3.field8);
    updateStation(6, d3.field4, d3.field5, d3.field6, " lux");

    // Channel 4: Semarang Atas (Titik 7, 8 & 9)
    updateStation(7, d4.field1, d4.field2, d4.field3, " hPa");
    updateStation(8, d4.field4, d4.field5, d4.field6, " %");
    updateStation(9, d4.field7, d4.field8);

    const now = new Date().toLocaleTimeString("id-ID");
    setLiveIndicator(false, `Update terakhir: ${now} WIB`);
  } catch (err) {
    console.error("Gagal mengambil data ThingSpeak:", err);
    setLiveIndicator(true, "Gagal memuat data ThingSpeak (periksa koneksi internet)");
  }
}

// Inisialisasi UI ThingSpeak dari config.js
hydrateThingSpeakUI();

// Tombol refresh manual
const refreshBtn = document.getElementById("refresh-data-btn");
if (refreshBtn) {
  refreshBtn.addEventListener("click", fetchAllChannels);
}

// Jalankan pertama kali & auto-refresh tiap 20 detik
fetchAllChannels();
setInterval(fetchAllChannels, 20000);
