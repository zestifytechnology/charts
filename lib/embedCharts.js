// Registry chart yang bisa di-embed ke halaman Notion lewat iframe:
//   https://<domain>/embed/<slug>?type=line|bar|donut|progress&k=<EMBED_KEY>
// Semua data diambil server-side dari Notion (atau snapshot contoh jika token belum diatur).

const SERIES_INCOME_EXPENSE = [
  { key: "pemasukan", name: "Pemasukan", color: "#ED6C5C" },
  { key: "pengeluaran", name: "Pengeluaran", color: "#DD9051" },
];

export const EMBED_CHARTS = {
  "finance-monthly": {
    title: "Arus Kas Bulanan",
    subtitle: "FINANCE_MONTHLY_REPORT",
    description: "Pemasukan vs pengeluaran per bulan",
    height: 380,
    types: ["line", "bar"],
    defaultType: "line",
    format: "rupiah",
    get: (d) => ({ data: d.finance.monthly, series: SERIES_INCOME_EXPENSE }),
  },
  "finance-divisi-saldo": {
    title: "Saldo per Divisi",
    subtitle: "FINANCE_DIVISI",
    description: "Saldo bersih tiap divisi",
    height: 340,
    types: ["bar", "donut"],
    defaultType: "bar",
    format: "rupiah",
    get: (d) => ({ items: d.finance.divisi.map((x) => ({ name: x.name, value: x.saldo })) }),
  },
  "finance-divisi-flow": {
    title: "Pemasukan & Pengeluaran per Divisi",
    subtitle: "FINANCE_DIVISI",
    description: "Perbandingan pemasukan dan pengeluaran tiap divisi",
    height: 380,
    types: ["bar", "line"],
    defaultType: "bar",
    format: "rupiah",
    get: (d) => ({
      data: d.finance.divisi.map((x) => ({
        label: x.name,
        pemasukan: x.pemasukan,
        pengeluaran: x.pengeluaran,
      })),
      series: SERIES_INCOME_EXPENSE,
    }),
  },
  "budget-realization": {
    title: "Realisasi Anggaran",
    subtitle: "FINANCE_BUDGETS",
    description: "Budget vs actual per anggaran",
    height: 360,
    types: ["progress", "bar"],
    defaultType: "progress",
    format: "rupiah",
    get: (d) => ({
      items: d.finance.budgets.map((b) => ({
        name: b.name,
        value: b.actual,
        pct: b.pct,
        status: b.status,
        valueText: `${b.pct}%`,
        subText: `${b.actual.toLocaleString("id-ID")} / ${b.budget.toLocaleString("id-ID")}`,
      })),
    }),
  },
  "project-status": {
    title: "Status Project",
    subtitle: "DATA_PROJECT",
    description: "Distribusi status project",
    height: 320,
    types: ["donut", "bar"],
    defaultType: "donut",
    get: (d) => ({ items: d.project.status }),
  },
  "project-steps": {
    title: "Tahapan Project",
    subtitle: "DATA_PROJECT · Step",
    description: "Jumlah project per tahapan",
    height: 340,
    types: ["bar", "donut"],
    defaultType: "bar",
    get: (d) => ({ items: d.project.steps }),
  },
  "product-status": {
    title: "Status Produk",
    subtitle: "DATA_PRODUCT",
    description: "Distribusi status produk",
    height: 320,
    types: ["bar", "donut"],
    defaultType: "bar",
    get: (d) => ({ items: d.project.products }),
  },
  "task-status": {
    title: "Status Task",
    subtitle: "TASK",
    description: "Distribusi status task",
    height: 320,
    types: ["donut", "bar"],
    defaultType: "donut",
    get: (d) => ({ items: d.tasks.status }),
  },
  "task-divisi": {
    title: "Task per Divisi",
    subtitle: "TASK · relasi divisi",
    description: "Jumlah task tiap divisi",
    height: 320,
    types: ["bar", "donut"],
    defaultType: "bar",
    get: (d) => ({ items: d.tasks.byDivisi }),
  },
  "content-status": {
    title: "Status Content Pipeline",
    subtitle: "CONTENT_PIPELINE",
    description: "Distribusi status konten",
    height: 340,
    types: ["bar", "donut"],
    defaultType: "bar",
    get: (d) => ({ items: d.creative.contentStatus }),
  },
  "content-platforms": {
    title: "Platform Konten",
    subtitle: "CONTENT_PIPELINE · platform",
    description: "Distribusi konten per platform",
    height: 320,
    types: ["donut", "bar"],
    defaultType: "donut",
    get: (d) => ({ items: d.creative.platforms }),
  },
  "roadmap-status": {
    title: "Roadmap per Status",
    subtitle: "TECH_ROADMAP",
    description: "Distribusi status roadmap teknologi",
    height: 320,
    types: ["bar", "donut"],
    defaultType: "bar",
    get: (d) => ({ items: d.technology.roadmapStatus }),
  },
  "roadmap-type": {
    title: "Roadmap per Tipe",
    subtitle: "TECH_ROADMAP",
    description: "Distribusi tipe item roadmap",
    height: 320,
    types: ["donut", "bar"],
    defaultType: "donut",
    get: (d) => ({ items: d.technology.roadmapType }),
  },
  "infra-category": {
    title: "Biaya Infrastruktur per Kategori",
    subtitle: "INFRA_COST",
    description: "Total biaya infrastruktur per kategori",
    height: 340,
    types: ["bar", "donut"],
    defaultType: "bar",
    format: "rupiah",
    get: (d) => ({ items: d.technology.infraCategory }),
  },
  "risk-level": {
    title: "Risiko per Level",
    subtitle: "RISK_REGISTER",
    description: "Jumlah risiko per level",
    height: 320,
    types: ["donut", "bar"],
    defaultType: "donut",
    get: (d) => ({
      items: d.strategist.riskLevel,
    }),
  },
  "strategic-targets": {
    title: "Progress Strategic Targets",
    subtitle: "STRATEGIC_TARGETS",
    description: "Progress target strategis",
    height: 340,
    types: ["progress", "bar"],
    defaultType: "progress",
    get: (d) => ({
      items: d.strategist.targets.map((t) => ({
        name: t.name,
        value: t.actual,
        pct: t.progress,
        status: t.status,
        valueText: `${t.progress}%`,
      })),
    }),
  },
  "timeline-status": {
    title: "Timeline per Status",
    subtitle: "TIMELINE",
    description: "Distribusi status timeline",
    height: 320,
    types: ["bar", "donut"],
    defaultType: "bar",
    get: (d) => ({ items: d.timeline.status }),
  },
};

export const EMBED_SLUGS = Object.keys(EMBED_CHARTS);

export function chartMeta(slug) {
  const c = EMBED_CHARTS[slug];
  if (!c) return null;
  return {
    slug,
    title: c.title,
    subtitle: c.subtitle,
    description: c.description,
    height: c.height,
    types: c.types || ["bar"],
    defaultType: c.defaultType || c.types?.[0] || "bar",
  };
}
