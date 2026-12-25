import { fetchRawData } from "./notion";
import sampleRaw from "./sample";

const num = (v) => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const list = (v) => (Array.isArray(v) ? v : v == null || v === "" ? [] : [v]);

function countBy(rows, keyFn) {
  const map = new Map();
  for (const row of rows) {
    const key = keyFn(row) || "Lainnya";
    map.set(key, (map.get(key) || 0) + 1);
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

function sumBy(rows, keyFn, valueFn) {
  const map = new Map();
  for (const row of rows) {
    const key = keyFn(row) || "Lainnya";
    map.set(key, (map.get(key) || 0) + num(valueFn(row)));
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function monthLabel(bulan) {
  const s = String(bulan || "");
  const m = s.match(/^(\d{4})-(\d{2})/);
  if (!m) return s || "-";
  const idx = Number(m[2]) - 1;
  return `${MONTH_SHORT[idx] ?? m[2]} ${m[1].slice(2)}`;
}

export function buildMetrics(raw, meta = {}) {
  // ---------- Finance ----------
  let monthly = (raw.FIN_MONTHLY || [])
    .map((r) => {
      const bulan = String(r.bulan || "");
      const pemasukan = num(r.total_pemasukan);
      const pengeluaran = num(r.total_pengeluaran);
      const saldo = r.saldo != null ? num(r.saldo) : pemasukan - pengeluaran;
      return { bulan, pemasukan, pengeluaran, saldo };
    })
    .filter((r) => r.bulan);

  monthly.sort((a, b) => a.bulan.localeCompare(b.bulan));

  if (
    (monthly.length === 0 || monthly.every((m) => !m.pemasukan && !m.pengeluaran)) &&
    (raw.FIN_TRANSACTIONS || []).length
  ) {
    const grouped = new Map();
    for (const t of raw.FIN_TRANSACTIONS || []) {
      const bulan = String(t.Bulan || (t.date_transaction || "").slice(0, 7) || "");
      if (!bulan) continue;
      if (!grouped.has(bulan)) grouped.set(bulan, { bulan, pemasukan: 0, pengeluaran: 0, saldo: 0 });
      const g = grouped.get(bulan);
      const amount = num(t.amount);
      if (t.type === "pemasukan") g.pemasukan += amount;
      else if (t.type === "pengeluaran") g.pengeluaran += amount;
      g.saldo = g.pemasukan - g.pengeluaran;
    }
    monthly = [...grouped.values()].sort((a, b) => a.bulan.localeCompare(b.bulan));
  }

  // Sertakan bulan bernilai 0 supaya line chart tetap punya sumbu waktu yang utuh
  // (Notion dibiarkan tampil sebagai garis datar sampai ada transaksi di bulan tsb).
  if (monthly.length > 24) monthly = monthly.slice(-24);
  const monthlyChart = monthly.map((m) => ({
    label: monthLabel(m.bulan),
    pemasukan: m.pemasukan,
    pengeluaran: m.pengeluaran,
    saldo: m.saldo,
  }));

  const divisi = (raw.FIN_DIVISI || [])
    .map((r) => {
      const pemasukan = num(r.total_pemasukan);
      const pengeluaran = num(r.total_pengeluaran);
      return {
        name: r.divisi || r.code || "Tanpa divisi",
        pemasukan,
        pengeluaran,
        saldo: r.saldo != null ? num(r.saldo) : pemasukan - pengeluaran,
      };
    })
    .filter((d) => d.name);

  const budgets = (raw.FIN_BUDGETS || []).map((r) => {
    const budget = num(r.revised_budget) || num(r.budget_amount);
    const actual = num(r.actual);
    return {
      name: r.Name || "-",
      budget,
      actual,
      pct: budget > 0 ? Math.min(100, Math.round((actual / budget) * 100)) : 0,
      status: r.approval_status || "-",
    };
  });

  const txRows = raw.FIN_TRANSACTIONS || [];
  let txTypes = sumBy(txRows, (r) => r.type || "Lainnya", (r) => r.amount);
  if (txTypes.length === 0) {
    const totalInc = monthlyChart.reduce((a, m) => a + m.pemasukan, 0);
    const totalExp = monthlyChart.reduce((a, m) => a + m.pengeluaran, 0);
    if (totalInc || totalExp) {
      txTypes = [
        { name: "Pemasukan", value: totalInc },
        { name: "Pengeluaran", value: totalExp },
      ];
    }
  }

  // ---------- Project & Product ----------
  const projects = raw.DATA_PROJECT || [];
  const projectList = projects.map((r) => ({
    name: r.name_project || "-",
    status: r.status || "-",
    step: r.Step || r.step || "-",
    value: num(r.nilai_project),
  }));
  const projectStatus = countBy(projects, (r) => r.status || "Lainnya");
  const projectSteps = countBy(projects, (r) => r.Step || r.step || "Lainnya");

  const products = raw.DATA_PRODUCT || [];
  const productList = products.map((r) => ({
    name: r.nama_product || "-",
    status: r.status || "-",
    tipe: r.tipe_produk || "-",
  }));
  const productStatus = countBy(products, (r) => r.status || "Lainnya");
  const productType = countBy(products, (r) => r.tipe_produk || "Lainnya");

  // ---------- Task & Timeline ----------
  const tasks = raw.TASK || [];
  const taskStatus = countBy(tasks, (r) => r.status || "todo");
  const taskPriority = countBy(tasks, (r) => r.prioritas || "Lainnya");
  const taskDivisi = countBy(tasks, (r) => list(r.divisi)[0] || "Lainnya");
  const taskList = tasks.map((r) => ({
    name: r.task || "-",
    status: r.status || "-",
    prioritas: r.prioritas || "-",
    divisi: list(r.divisi)[0] || "-",
  }));

  const timelineRows = raw.TIMELINE || [];
  const timelineStatus = countBy(timelineRows, (r) => r.status || "Lainnya");
  const timelineType = countBy(timelineRows, (r) => r.tipe || "Lainnya");

  // ---------- Creative ----------
  const contentRows = raw.CONTENT_PIPELINE || [];
  const contentStatus = countBy(contentRows, (r) => r.status || "draft");
  const platforms = countBy(contentRows.flatMap((r) => list(r.platform)), (p) => p);
  const contentList = contentRows.map((r) => ({
    name: r.judul_konten || "-",
    status: r.status || "-",
    platform: list(r.platform).join(", ") || "-",
  }));

  const perf = (raw.CREATIVE_LOG || []).reduce(
    (acc, r) => {
      acc.impression += num(r.impression);
      acc.reach += num(r.reach);
      acc.clicks += num(r.clicks);
      acc.engagement += num(r.engagement);
      acc.conversion += num(r.conversion);
      acc.spend += num(r.spend);
      acc.revenue += num(r.revenue);
      return acc;
    },
    { impression: 0, reach: 0, clicks: 0, engagement: 0, conversion: 0, spend: 0, revenue: 0 }
  );

  // ---------- Technology ----------
  const roadmapRows = raw.TECH_ROADMAP || [];
  const roadmapStatus = countBy(roadmapRows, (r) => r.status || "backlog");
  const roadmapType = countBy(roadmapRows, (r) => r.tipe || "Lainnya");
  const roadmapList = roadmapRows.map((r) => ({
    name: r.item || "-",
    tipe: r.tipe || "-",
    status: r.status || "-",
  }));

  const infraRows = raw.INFRA_COST || [];
  const infraCategory = sumBy(infraRows, (r) => r.kategori || "Lainnya", (r) => r.amount);
  const infraEnvironment = sumBy(infraRows, (r) => r.environment || "Lainnya", (r) => r.amount);
  const infraTotal = infraRows.reduce((a, r) => a + num(r.amount), 0);

  // ---------- Strategist ----------
  const targets = (raw.STRATEGIC_TARGETS || []).map((r) => {
    const target = num(r.target_value);
    const actual = num(r.actual_value);
    const progress = r.progress != null ? num(r.progress) : target > 0 ? (actual / target) * 100 : 0;
    return {
      name: r.target || "-",
      target,
      actual,
      progress: Math.round(progress * 10) / 10,
      status: r.status || "-",
    };
  });

  const riskRows = raw.RISK_REGISTER || [];
  const riskLevel = countBy(riskRows, (r) => {
    if (r.level) return String(r.level).toLowerCase();
    const score = num(r.risk_score);
    if (score >= 15) return "tinggi";
    if (score >= 8) return "sedang";
    return "rendah";
  });
  const riskList = riskRows.map((r) => ({
    name: r.risiko || "-",
    level: r.level ? String(r.level).toLowerCase() : "-",
    status: r.status || "-",
    score: num(r.risk_score),
  }));

  // ---------- KPIs ----------
  const totalPemasukan =
    monthlyChart.reduce((a, m) => a + m.pemasukan, 0) || divisi.reduce((a, d) => a + d.pemasukan, 0);
  const totalPengeluaran =
    monthlyChart.reduce((a, m) => a + m.pengeluaran, 0) || divisi.reduce((a, d) => a + d.pengeluaran, 0);
  const saldo = totalPemasukan - totalPengeluaran;

  const projectActive = projects.filter((p) => String(p.status || "").toLowerCase().includes("progress")).length;
  const projectDone = projects.filter((p) => String(p.status || "").toLowerCase() === "done").length;
  const taskDone = tasks.filter((t) => String(t.status || "").toLowerCase() === "done").length;
  const contentPosted = contentRows.filter((c) => String(c.status || "").toLowerCase() === "posted").length;
  const productLive = products.filter((p) => String(p.status || "").toLowerCase() === "live").length;

  return {
    meta: {
      source: meta.source || "sample",
      updatedAt: meta.updatedAt || new Date().toISOString(),
      note: meta.note || null,
      warnings: meta.warnings || [],
    },
    kpis: {
      pemasukan: totalPemasukan,
      pengeluaran: totalPengeluaran,
      saldo,
      projectTotal: projects.length,
      projectActive,
      projectDone,
      taskTotal: tasks.length,
      taskDone,
      contentTotal: contentRows.length,
      contentPosted,
      productTotal: products.length,
      productLive,
      infraTotal,
    },
    finance: {
      monthly: monthlyChart,
      divisi,
      budgets,
      txTypes,
      txCount: txRows.length,
    },
    project: {
      status: projectStatus,
      steps: projectSteps,
      products: productStatus,
      productType,
      projectList,
      productList,
    },
    tasks: {
      status: taskStatus,
      priority: taskPriority,
      byDivisi: taskDivisi,
      list: taskList,
    },
    timeline: {
      status: timelineStatus,
      type: timelineType,
    },
    creative: {
      contentStatus,
      platforms,
      contentList,
      perf,
    },
    technology: {
      roadmapStatus,
      roadmapType,
      roadmapList,
      infraCategory,
      infraEnvironment,
      infraTotal,
    },
    strategist: {
      targets,
      riskLevel,
      riskList,
    },
  };
}

export async function getDashboardData() {
  let raw = null;
  let meta;

  try {
    const live = await fetchRawData();
    if (live) {
      raw = live.raw;
      meta = {
        source: "live",
        updatedAt: new Date().toISOString(),
        warnings: live.errors,
      };
    } else {
      meta = {
        source: "sample",
        updatedAt: new Date().toISOString(),
        note: "NOTION_TOKEN belum diatur — memakai snapshot contoh.",
      };
    }
  } catch (err) {
    meta = {
      source: "sample",
      updatedAt: new Date().toISOString(),
      note: `Gagal mengambil data Notion live (${err.message || err}) — memakai snapshot contoh.`,
    };
  }

  return buildMetrics(raw || sampleRaw, meta);
}
