/**
 * Mengolah CSV mentah Our World in Data menjadi js/data.js.
 * Jalankan dari folder proyek:  node scripts/olah-data.js
 */
const fs = require("fs");
const path = require("path");

const akar = path.join(__dirname, "..");
const TAHUN_AWAL = 2000;
const TAHUN_AKHIR = 2024; // tahun terakhir yang datanya tersedia untuk semua negara ASEAN

const NEGARA = {
  IDN: "Indonesia", BRN: "Brunei Darussalam", KHM: "Kamboja", LAO: "Laos",
  MYS: "Malaysia", MMR: "Myanmar", PHL: "Filipina", SGP: "Singapura",
  THA: "Thailand", TLS: "Timor-Leste", VNM: "Vietnam",
};

// nama kolom di CSV -> nama pendek di dashboard
const KOLOM = {
  coal_generation__twh: "batubara",
  gas_generation__twh: "gas",
  oil_generation__twh: "minyak",
  nuclear_generation__twh: "nuklir",
  hydro_generation__twh: "air",
  other_renewables_generation__twh: "panasbumi",
  bioenergy_stacked_generation__twh: "bioenergi",
  solar_generation__twh: "surya",
  wind_generation__twh: "angin",
};

const baris = fs
  .readFileSync(path.join(akar, "data", "sumber-owid-listrik.csv"), "utf8")
  .trim().split(/\r?\n/).map((b) => b.split(","));
const kepala = baris.shift();

const hasil = {};
for (const kode of Object.keys(NEGARA)) hasil[kode] = { nama: NEGARA[kode], data: {} };

for (const b of baris) {
  const kode = b[kepala.indexOf("code")];
  const tahun = Number(b[kepala.indexOf("year")]);
  if (!NEGARA[kode] || tahun < TAHUN_AWAL || tahun > TAHUN_AKHIR) continue;

  const isi = {};
  for (const [asal, nama] of Object.entries(KOLOM)) {
    // Sel kosong berarti sumber itu tidak dilaporkan di negara tersebut -> 0
    isi[nama] = Number(b[kepala.indexOf(asal)] || 0);
  }
  const total = Object.values(isi).reduce((a, n) => a + n, 0);
  if (total > 0) hasil[kode].data[tahun] = isi;
}

fs.writeFileSync(
  path.join(akar, "js", "data.js"),
  "// Dibuat otomatis oleh scripts/olah-data.js - satuan: TWh (terawatt-jam)\n" +
  "// Sumber: Ember (2026) & Energy Institute (2026), diolah oleh Our World in Data (CC BY 4.0)\n" +
  "const DATA_LISTRIK = " + JSON.stringify(hasil) + ";\n"
);

for (const [kode, n] of Object.entries(hasil)) {
  const th = Object.keys(n.data).map(Number);
  console.log(kode, "tahun:", th.length, th[0] + "-" + th.at(-1));
}
