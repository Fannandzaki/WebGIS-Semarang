/**
 * Generator config.js dari file .env untuk aplikasi front-end WebGIS Semarang.
 * Tanpa dependensi eksternal — cukup jalankan:
 *   node generate-config.js
 */
const fs = require("fs");
const path = require("path");

const rootDir = __dirname;
const envPath = path.join(rootDir, ".env");
const outPath = path.join(rootDir, "config.js");

function parseEnv(content) {
  const result = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

if (!fs.existsSync(envPath)) {
  console.error(
    "[generate-config] File .env tidak ditemukan.\n" +
      "Salin .env.example menjadi .env lalu isi Channel ID dan Read API Key ThingSpeak Anda."
  );
  process.exit(1);
}

const env = parseEnv(fs.readFileSync(envPath, "utf8"));

const requiredKeys = [
  "THINGSPEAK_CH1_ID",
  "THINGSPEAK_CH1_READ_API_KEY",
  "THINGSPEAK_CH2_ID",
  "THINGSPEAK_CH2_READ_API_KEY",
  "THINGSPEAK_CH3_ID",
  "THINGSPEAK_CH3_READ_API_KEY",
  "THINGSPEAK_CH4_ID",
  "THINGSPEAK_CH4_READ_API_KEY",
];

const missing = requiredKeys.filter((k) => !env[k]);
if (missing.length > 0) {
  console.warn(
    `[generate-config] Peringatan: variabel berikut belum diisi di .env: ${missing.join(", ")}`
  );
}

const configObject = {
  CHANNELS: {
    ch1: {
      id: env.THINGSPEAK_CH1_ID || "",
      readKey: env.THINGSPEAK_CH1_READ_API_KEY || "",
    },
    ch2: {
      id: env.THINGSPEAK_CH2_ID || "",
      readKey: env.THINGSPEAK_CH2_READ_API_KEY || "",
    },
    ch3: {
      id: env.THINGSPEAK_CH3_ID || "",
      readKey: env.THINGSPEAK_CH3_READ_API_KEY || "",
    },
    ch4: {
      id: env.THINGSPEAK_CH4_ID || "",
      readKey: env.THINGSPEAK_CH4_READ_API_KEY || "",
    },
  },
};

const output =
  "// File ini dibuat otomatis dari .env oleh generate-config.js.\n" +
  "// Jangan commit file ini ke Git (sudah diabaikan oleh .gitignore).\n" +
  `window.APP_CONFIG = ${JSON.stringify(configObject, null, 2)};\n`;

fs.writeFileSync(outPath, output, "utf8");
console.log("[generate-config] config.js berhasil dibuat dari .env");
