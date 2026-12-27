/**
 * Logika dashboard.
 * Alur: pengguna memilih negara/tahun -> perbarui() -> angka, chart, dan tabel dihitung ulang.
 * DATA_LISTRIK berasal dari js/data.js, bentuknya:
 *   { IDN: { nama: "Indonesia", data: { 2000: { batubara: 34, gas: 31.93, ... }, ... } }, ... }
 */

// ---------- Konstanta ----------
const WARNA = {
  batubara: "#5a45b8",
  gas: "#f47230",
  minyak: "#a3324f",
  terbarukan: "#00a888",
  air: "#257de0",
  panasbumi: "#f2a600",
  lainnya: "#008a17",
};
const WARNA_PUDAR = "#b7cfca"; // negara yang sedang tidak dipilih
const TEKS = "#16211f";
const TEKS_KEDUA = "#56625f";
const GARIS = "#e6ebe9";

const TERBARUKAN = ["air", "panasbumi", "bioenergi", "surya", "angin"];

// Garis pada line chart
const SERI_TREN = [
  { nama: "Batu bara", warna: WARNA.batubara, hitung: (d) => d.batubara },
  { nama: "Gas alam", warna: WARNA.gas, hitung: (d) => d.gas },
  { nama: "Minyak", warna: WARNA.minyak, hitung: (d) => d.minyak },
  { nama: "Terbarukan", warna: WARNA.terbarukan, hitung: (d) => jumlah(d, TERBARUKAN) },
];

// Potongan pada pie chart
const BAGIAN_PIE = [
  { nama: "Batu bara", warna: WARNA.batubara, hitung: (d) => d.batubara },
  { nama: "Gas alam", warna: WARNA.gas, hitung: (d) => d.gas },
  { nama: "Minyak", warna: WARNA.minyak, hitung: (d) => d.minyak },
  { nama: "Air", warna: WARNA.air, hitung: (d) => d.air },
  { nama: "Panas bumi", warna: WARNA.panasbumi, hitung: (d) => d.panasbumi },
  { nama: "Bioenergi, surya, angin", warna: WARNA.lainnya, hitung: (d) => d.bioenergi + d.surya + d.angin },
];

// ---------- Fungsi bantu ----------
const el = (id) => document.getElementById(id);
const angka = (n, desimal = 1) =>
  n.toLocaleString("id-ID", { minimumFractionDigits: desimal, maximumFractionDigits: desimal });
const twh = (n) => angka(n, n < 10 ? 2 : 1) + "\u00a0TWh";
const persen = (n) => angka(n, 1) + "%";

function jumlah(d, kunci) {
  return kunci.reduce((total, k) => total + d[k], 0);
}
const total = (d) => jumlah(d, Object.keys(d));
const porsi = (d, kunci) => (jumlah(d, kunci) / total(d)) * 100;

/** Membuat tabel HTML dari judul kolom dan baris data. */
function isiTabel(id, kolom, baris) {
  const tabel = document.createElement("table");
  const trKepala = tabel.createTHead().insertRow();
  for (const k of kolom) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = k;
    trKepala.append(th);
  }
  const badan = tabel.createTBody();
  for (const b of baris) {
    const tr = badan.insertRow();
    b.forEach((isi, i) => {
      const sel = document.createElement(i === 0 ? "th" : "td");
      if (i === 0) sel.scope = "row";
      sel.textContent = isi;
      tr.append(sel);
    });
  }
  el(id).replaceChildren(tabel);
}

// ---------- Plugin kecil untuk Chart.js ----------

/** Line chart: garis tegak di tahun terpilih dan nama seri di ujung garis. */
const pluginTren = {
  id: "tren",
  beforeDatasetsDraw(chart, _args, opsi) {
    const i = chart.data.labels.indexOf(opsi.tahun);
    if (i < 0) return;
    const { ctx, chartArea, scales } = chart;
    const x = scales.x.getPixelForValue(i);
    ctx.save();
    ctx.strokeStyle = "#9aa8a4";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, chartArea.top);
    ctx.lineTo(x, chartArea.bottom);
    ctx.stroke();
    ctx.restore();
  },
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    const terpakai = [];
    ctx.save();
    ctx.font = `600 12px ${Chart.defaults.font.family}`;
    ctx.fillStyle = TEKS;
    ctx.textBaseline = "middle";
    chart.data.datasets.forEach((ds, i) => {
      const elemen = chart.getDatasetMeta(i).data.at(-1);
      if (!chart.isDatasetVisible(i) || !elemen) return;
      const titik = elemen.getProps(["x", "y"], true); // true = posisi akhir, bukan posisi saat animasi
      // Lewati label yang akan bertumpuk; legenda tetap menjelaskan garisnya
      if (terpakai.some((y) => Math.abs(y - titik.y) < 15)) return;
      terpakai.push(titik.y);
      ctx.fillText(ds.label, titik.x + 9, titik.y);
    });
    ctx.restore();
  },
};

/** Bar chart: angka persen di ujung batang. */
const pluginNilaiBatang = {
  id: "nilaiBatang",
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    ctx.save();
    ctx.font = `600 12px ${Chart.defaults.font.family}`;
    ctx.fillStyle = TEKS;
    ctx.textBaseline = "middle";
    chart.getDatasetMeta(0).data.forEach((elemen, i) => {
      const batang = elemen.getProps(["x", "y"], true); // posisi akhir, bukan posisi saat animasi
      ctx.fillText(persen(chart.data.datasets[0].data[i]), batang.x + 7, batang.y);
    });
    ctx.restore();
  },
};

// ---------- Pembuatan chart ----------
Chart.defaults.font.family = '"Plus Jakarta Sans", system-ui, "Segoe UI", sans-serif';
Chart.defaults.font.size = 12;
Chart.defaults.color = TEKS_KEDUA;
Chart.defaults.maintainAspectRatio = false;
Chart.defaults.animation.duration = 500;
if (matchMedia("(prefers-reduced-motion: reduce)").matches) Chart.defaults.animation = false;

const judulSumbu = (text) => ({ display: true, text, color: TEKS_KEDUA, font: { weight: 600 } });
const legenda = { position: "bottom", labels: { color: TEKS, boxWidth: 14, boxHeight: 10, padding: 14 } };

const chartLine = new Chart(el("chart-line"), {
  type: "line",
  data: { labels: [], datasets: [] },
  options: {
    layout: { padding: { right: 82, top: 8 } },
    interaction: { mode: "index", intersect: false },
    scales: {
      x: {
        title: judulSumbu("Tahun"),
        grid: { display: false },
        ticks: { maxRotation: 0, autoSkipPadding: 16 },
      },
      y: {
        title: judulSumbu("Produksi listrik (TWh)"),
        beginAtZero: true,
        grid: { color: GARIS },
        border: { display: false },
        ticks: { maxTicksLimit: 6, callback: (v) => v.toLocaleString("id-ID") },
      },
    },
    plugins: {
      legend: legenda,
      tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${twh(c.parsed.y)}` } },
    },
  },
  plugins: [pluginTren],
});

const chartPie = new Chart(el("chart-pie"), {
  type: "pie",
  data: { labels: [], datasets: [{ data: [], backgroundColor: [], borderColor: "#ffffff", borderWidth: 2 }] },
  options: {
    plugins: {
      legend: {
        ...legenda,
        labels: {
          ...legenda.labels,
          // Tambahkan persentase pada legenda agar nilai terbaca tanpa hover
          generateLabels(chart) {
            const ds = chart.data.datasets[0];
            const semua = ds.data.reduce((a, n) => a + n, 0);
            return chart.data.labels.map((nama, i) => ({
              text: `${nama} ${persen((ds.data[i] / semua) * 100)}`,
              fillStyle: ds.backgroundColor[i],
              strokeStyle: ds.backgroundColor[i],
              fontColor: TEKS,
              hidden: !chart.getDataVisibility(i),
              index: i,
            }));
          },
        },
      },
      tooltip: {
        callbacks: {
          label(c) {
            const semua = c.dataset.data.reduce((a, n) => a + n, 0);
            return ` ${twh(c.parsed)} (${persen((c.parsed / semua) * 100)})`;
          },
        },
      },
    },
  },
});

const chartBar = new Chart(el("chart-bar"), {
  type: "bar",
  data: { labels: [], datasets: [{ data: [], backgroundColor: [], maxBarThickness: 22, borderRadius: 4 }] },
  options: {
    indexAxis: "y",
    layout: { padding: { right: 58 } },
    scales: {
      x: {
        title: judulSumbu("Porsi terbarukan (%)"),
        min: 0,
        max: 100,
        grid: { color: GARIS },
        border: { display: false },
        ticks: { callback: (v) => v + "%" },
      },
      y: {
        title: judulSumbu("Negara"),
        grid: { display: false },
        ticks: { color: TEKS, autoSkip: false },
      },
    },
    plugins: {
      legend: { display: false }, // hanya satu seri, sudah dijelaskan judul
      tooltip: { callbacks: { label: (c) => ` Terbarukan: ${persen(c.parsed.x)}` } },
    },
  },
  plugins: [pluginNilaiBatang],
});

// ---------- Pembaruan tampilan ----------
function perbaruiRingkasan(negara, tahun) {
  const d = negara.data[tahun];
  const tahunAwal = Number(Object.keys(negara.data)[0]);
  const awal = negara.data[tahunAwal];
  const banding = (teks) => (tahun === tahunAwal ? "Tahun pertama dalam data" : `Tahun ${tahunAwal}: ${teks}`);

  const daftar = [
    ["Total produksi listrik", twh(total(d)), banding(twh(total(awal)))],
    ["Porsi batu bara", persen(porsi(d, ["batubara"])), banding(persen(porsi(awal, ["batubara"])))],
    ["Porsi energi terbarukan", persen(porsi(d, TERBARUKAN)), banding(persen(porsi(awal, TERBARUKAN)))],
    ["Porsi surya dan angin", persen(porsi(d, ["surya", "angin"])), banding(persen(porsi(awal, ["surya", "angin"])))],
  ];

  el("ringkasan").replaceChildren(
    ...daftar.map((isi) => {
      const kotak = document.createElement("div");
      kotak.className = "angka";
      ["label", "nilai", "catatan"].forEach((kelas, i) => {
        const p = document.createElement("p");
        p.className = kelas;
        p.textContent = isi[i];
        kotak.append(p);
      });
      return kotak;
    })
  );
}

function perbaruiLine(negara, tahun) {
  const daftarTahun = Object.keys(negara.data).map(Number);
  const [awal, akhir] = [daftarTahun[0], daftarTahun.at(-1)];

  chartLine.data.labels = daftarTahun;
  // Object.assign mempertahankan objek lama supaya animasi perpindahan tetap halus
  SERI_TREN.forEach((s, i) => {
    chartLine.data.datasets[i] = Object.assign(chartLine.data.datasets[i] || {}, {
      label: s.nama,
      data: daftarTahun.map((t) => s.hitung(negara.data[t])),
      borderColor: s.warna,
      backgroundColor: s.warna,
      borderWidth: 2,
      borderJoinStyle: "round",
      pointRadius: daftarTahun.map((t) => (t === tahun ? 4 : 0)),
      pointHoverRadius: 5,
      pointBorderColor: "#ffffff",
      pointBorderWidth: 1.5,
    });
  });
  chartLine.options.plugins.tren = { tahun };
  chartLine.update();

  // Sumber dengan kenaikan terbesar
  const naik = SERI_TREN
    .map((s) => ({ nama: s.nama, dari: s.hitung(negara.data[awal]), ke: s.hitung(negara.data[akhir]) }))
    .sort((a, b) => b.ke - b.dari - (a.ke - a.dari))[0];
  el("judul-line").textContent = `Tren produksi listrik ${negara.nama} menurut sumber, ${awal}-${akhir}`;
  el("temuan-line").textContent =
    `Kenaikan terbesar berasal dari ${naik.nama.toLowerCase()}: ${twh(naik.dari)} pada ${awal} menjadi ${twh(naik.ke)} pada ${akhir}. ` +
    `Garis tegak menandai tahun ${tahun}.`;

  isiTabel(
    "tabel-line",
    ["Tahun", ...SERI_TREN.map((s) => `${s.nama} (TWh)`)],
    [...daftarTahun].reverse().map((t) => [t, ...SERI_TREN.map((s) => angka(s.hitung(negara.data[t]), 2))])
  );
}

function perbaruiPie(negara, tahun) {
  const d = negara.data[tahun];
  const bagian = BAGIAN_PIE
    .map((b) => ({ ...b, nilai: b.hitung(d) }))
    .filter((b) => b.nilai > 0);

  chartPie.data.labels = bagian.map((b) => b.nama);
  chartPie.data.datasets[0].data = bagian.map((b) => b.nilai);
  chartPie.data.datasets[0].backgroundColor = bagian.map((b) => b.warna);
  chartPie.update();

  const terbesar = [...bagian].sort((a, b) => b.nilai - a.nilai)[0];
  el("judul-pie").textContent = `Komposisi sumber listrik ${negara.nama}, ${tahun}`;
  el("temuan-pie").textContent =
    `${terbesar.nama} menjadi sumber terbesar dengan porsi ${persen((terbesar.nilai / total(d)) * 100)}.`;

  isiTabel(
    "tabel-pie",
    ["Sumber", "TWh", "Porsi"],
    bagian.map((b) => [b.nama, angka(b.nilai, 2), persen((b.nilai / total(d)) * 100)])
  );
}

function perbaruiBar(kodeTerpilih, tahun) {
  const urutan = Object.entries(DATA_LISTRIK)
    .filter(([, n]) => n.data[tahun])
    .map(([kode, n]) => ({ kode, nama: n.nama, nilai: porsi(n.data[tahun], TERBARUKAN), total: total(n.data[tahun]) }))
    .sort((a, b) => b.nilai - a.nilai);

  chartBar.data.labels = urutan.map((n) => n.nama);
  chartBar.data.datasets[0].data = urutan.map((n) => n.nilai);
  chartBar.data.datasets[0].backgroundColor = urutan.map((n) =>
    n.kode === kodeTerpilih ? WARNA.terbarukan : WARNA_PUDAR
  );
  chartBar.update();

  const posisi = urutan.findIndex((n) => n.kode === kodeTerpilih);
  el("judul-bar").textContent = `Porsi energi terbarukan dalam produksi listrik negara ASEAN, ${tahun}`;
  el("temuan-bar").textContent =
    `${urutan[posisi].nama} berada di urutan ${posisi + 1} dari ${urutan.length} negara dengan porsi ${persen(urutan[posisi].nilai)}. ` +
    `Porsi tertinggi dimiliki ${urutan[0].nama} (${persen(urutan[0].nilai)}).`;

  isiTabel(
    "tabel-bar",
    ["Negara", "Porsi terbarukan", "Total produksi (TWh)"],
    urutan.map((n) => [n.nama, persen(n.nilai), angka(n.total, 2)])
  );
}

/** Isi pilihan tahun sesuai data negara (data Timor-Leste baru mulai 2003). */
function isiPilihanTahun(negara, tahunDiinginkan) {
  const daftar = Object.keys(negara.data).map(Number).reverse();
  el("pilih-tahun").replaceChildren(...daftar.map((t) => new Option(t, t)));
  el("pilih-tahun").value = daftar.includes(tahunDiinginkan) ? tahunDiinginkan : daftar.at(-1);
}

function perbarui() {
  const kode = el("pilih-negara").value;
  const negara = DATA_LISTRIK[kode];
  isiPilihanTahun(negara, Number(el("pilih-tahun").value) || 2024);
  const tahun = Number(el("pilih-tahun").value);

  perbaruiRingkasan(negara, tahun);
  perbaruiLine(negara, tahun);
  perbaruiPie(negara, tahun);
  perbaruiBar(kode, tahun);
}

// ---------- Mulai ----------
el("pilih-negara").replaceChildren(
  ...Object.entries(DATA_LISTRIK).map(([kode, n]) => new Option(n.nama, kode))
);
el("pilih-negara").value = "IDN";
el("filter").addEventListener("change", perbarui);
el("filter").addEventListener("submit", (e) => e.preventDefault());
perbarui();

// Gambar ulang setelah font selesai dimuat agar teks di dalam chart memakai font yang sama
document.fonts?.ready.then(() => [chartLine, chartPie, chartBar].forEach((c) => c.update("none")));
