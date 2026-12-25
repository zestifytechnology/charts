// Snapshot contoh untuk mode tanpa NOTION_TOKEN (dipakai saat token belum diatur).
// Bukan data live — UI menandai source: "sample".

const JT = 1_000_000;

const monthlyValues = [
  [85, 55],
  [72, 60],
  [95, 68],
  [110, 75],
  [98, 70],
  [130, 88],
  [120, 82],
  [145, 95],
  [132, 90],
  [160, 105],
  [150, 98],
  [175, 112],
];

const FIN_MONTHLY = monthlyValues.map(([inc, exp], i) => {
  const month = String(i + 1).padStart(2, "0");
  return {
    _pageId: `m-2026-${month}`,
    bulan: `2026-${month}`,
    total_pemasukan: inc * JT,
    total_pengeluaran: exp * JT,
    saldo: (inc - exp) * JT,
  };
});

const FIN_DIVISI = [
  { _pageId: "d-tech", divisi: "Technology", code: "tch", total_pemasukan: 420 * JT, total_pengeluaran: 310 * JT, saldo: 110 * JT },
  { _pageId: "d-creative", divisi: "Creative", code: "ctv", total_pemasukan: 260 * JT, total_pengeluaran: 180 * JT, saldo: 80 * JT },
  { _pageId: "d-fin", divisi: "Finance", code: "fin", total_pemasukan: 492 * JT, total_pengeluaran: 328 * JT, saldo: 164 * JT },
  { _pageId: "d-str", divisi: "Strategist Analist", code: "str", total_pemasukan: 300 * JT, total_pengeluaran: 180 * JT, saldo: 120 * JT },
];

const FIN_BUDGETS = [
  { _pageId: "b1", Name: "Marketing Campaign", budget_amount: 120 * JT, revised_budget: 120 * JT, actual: 96 * JT, approval_status: "approved" },
  { _pageId: "b2", Name: "Infrastructure", budget_amount: 90 * JT, revised_budget: 90 * JT, actual: 84 * JT, approval_status: "approved" },
  { _pageId: "b3", Name: "Content Production", budget_amount: 80 * JT, revised_budget: 85 * JT, actual: 62 * JT, approval_status: "revised" },
  { _pageId: "b4", Name: "Team Tools", budget_amount: 40 * JT, revised_budget: 40 * JT, actual: 38 * JT, approval_status: "approved" },
  { _pageId: "b5", Name: "Event & Sponsorship", budget_amount: 60 * JT, revised_budget: 60 * JT, actual: 25 * JT, approval_status: "draft" },
];

const DATA_PROJECT = [
  { _pageId: "p1", name_project: "Website Company Profile", status: "In progress", Step: "execution", nilai_project: 85 * JT },
  { _pageId: "p2", name_project: "Aplikasi Kasir Retail", status: "In progress", Step: "planning", nilai_project: 120 * JT },
  { _pageId: "p3", name_project: "Sistem Booking Klinik", status: "Done", Step: "final", nilai_project: 95 * JT },
  { _pageId: "p4", name_project: "Dashboard Analitik SaaS", status: "In progress", Step: "data collection", nilai_project: 150 * JT },
  { _pageId: "p5", name_project: "Rebranding Produk", status: "Not started", Step: "Consult", nilai_project: 45 * JT },
];

const DATA_PRODUCT = [
  { _pageId: "pr1", nama_product: "Wanzy", tipe_produk: "SaaS", status: "live" },
  { _pageId: "pr2", nama_product: "KasirPro", tipe_produk: "SaaS", status: "dikembangkan" },
  { _pageId: "pr3", nama_product: "ClinicMate", tipe_produk: "BaaS", status: "riset" },
  { _pageId: "pr4", nama_product: "EduFlow", tipe_produk: "SaaS", status: "maintenance" },
];

const TASK = [
  { _pageId: "t1", task: "Setup CI/CD pipeline", status: "in progress", prioritas: "tinggi", divisi: ["Technology"] },
  { _pageId: "t2", task: "Refactor auth service", status: "todo", prioritas: "sedang", divisi: ["Technology"] },
  { _pageId: "t3", task: "Migrasi database staging", status: "done", prioritas: "tinggi", divisi: ["Technology"] },
  { _pageId: "t4", task: "Optimasi query laporan", status: "in progress", prioritas: "sedang", divisi: ["Technology"] },
  { _pageId: "t5", task: "Content plan Oktober", status: "done", prioritas: "sedang", divisi: ["Creative"] },
  { _pageId: "t6", task: "Design review brand deck", status: "in progress", prioritas: "tinggi", divisi: ["Creative"] },
  { _pageId: "t7", task: "Rekonsiliasi kas bulanan", status: "done", prioritas: "tinggi", divisi: ["Finance"] },
  { _pageId: "t8", task: "Update budget Q4", status: "todo", prioritas: "sedang", divisi: ["Finance"] },
  { _pageId: "t9", task: "Riset kompetitor SaaS", status: "todo", prioritas: "rendah", divisi: ["Strategist Analist"] },
  { _pageId: "t10", task: "Review risk register", status: "todo", prioritas: "rendah", divisi: ["Strategist Analist"] },
];

const TIMELINE = [
  { _pageId: "tl1", keterangan: "Sprint 12", status: "berjalan", tipe: "milestone" },
  { _pageId: "tl2", keterangan: "Rilis Wanzy 2.1", status: "belum mulai", tipe: "rilis" },
  { _pageId: "tl3", keterangan: "Deadline Website", status: "berjalan", tipe: "deadline" },
  { _pageId: "tl4", keterangan: "Kampanye Q4", status: "selesai", tipe: "jadwal konten" },
  { _pageId: "tl5", keterangan: "Audit Keamanan", status: "belum mulai", tipe: "deadline" },
  { _pageId: "tl6", keterangan: "Laporan Bulanan", status: "selesai", tipe: "lainnya" },
];

const CONTENT_PIPELINE = [
  { _pageId: "c1", judul_konten: "Behind the Scene", status: "posted", platform: ["Instagram", "TikTok"] },
  { _pageId: "c2", judul_konten: "Tips Produktivitas", status: "posted", platform: ["Instagram"] },
  { _pageId: "c3", judul_konten: "Case Study Klien", status: "posted", platform: ["LinkedIn", "Instagram"] },
  { _pageId: "c4", judul_konten: "Reels Fitur Baru", status: "In progress", platform: ["TikTok", "YouTube"] },
  { _pageId: "c5", judul_konten: "Carousel Edukasi", status: "In progress", platform: ["Instagram"] },
  { _pageId: "c6", judul_konten: "Teaser Event", status: "scheduled", platform: ["YouTube"] },
  { _pageId: "c7", judul_konten: "Brand Story", status: "revision", platform: ["Instagram"] },
  { _pageId: "c8", judul_konten: "Draft Newsletter", status: "draft", platform: ["LinkedIn"] },
];

const CREATIVE_LOG = [
  { _pageId: "cl1", log_name: "Log Juli", impression: 42000, reach: 30000, clicks: 1600, engagement: 2400, conversion: 80, spend: 4_000_000, revenue: 9_000_000 },
  { _pageId: "cl2", log_name: "Log Agustus", impression: 38000, reach: 28000, clicks: 1400, engagement: 2100, conversion: 70, spend: 3_500_000, revenue: 8_000_000 },
  { _pageId: "cl3", log_name: "Log September", impression: 48400, reach: 38500, clicks: 1820, engagement: 2750, conversion: 82, spend: 5_000_000, revenue: 11_400_000 },
];

const TECH_ROADMAP = [
  { _pageId: "tr1", item: "Multi-tenant billing", tipe: "fitur baru", status: "rilis" },
  { _pageId: "tr2", item: "Realtime notification", tipe: "fitur baru", status: "rilis" },
  { _pageId: "tr3", item: "Audit log system", tipe: "fitur baru", status: "review" },
  { _pageId: "tr4", item: "Upgrade Node runtime", tipe: "pembaruan teknis", status: "dikerjakan" },
  { _pageId: "tr5", item: "Optimasi image pipeline", tipe: "pembaruan teknis", status: "dikerjakan" },
  { _pageId: "tr6", item: "Refactor legacy API", tipe: "technical debt", status: "backlog" },
];

const INFRA_COST = [
  { _pageId: "ic1", item: "Production Server", kategori: "server", amount: 18_000_000, environment: "prod" },
  { _pageId: "ic2", item: "Managed Hosting", kategori: "hosting", amount: 6_000_000, environment: "prod" },
  { _pageId: "ic3", item: "Workspace & Tools", kategori: "SaaS", amount: 4_500_000, environment: "prod" },
  { _pageId: "ic4", item: "Domain & SSL", kategori: "domain", amount: 1_200_000, environment: "prod" },
  { _pageId: "ic5", item: "API & AI Services", kategori: "API", amount: 3_800_000, environment: "staging" },
];

const STRATEGIC_TARGETS = [
  { _pageId: "st1", target: "Revenue Growth Q4", target_value: 150, actual_value: 120, progress: 80, status: "on track" },
  { _pageId: "st2", target: "New SaaS Launch", target_value: 2, actual_value: 1, progress: 50, status: "on track" },
  { _pageId: "st3", target: "Customer Retention", target_value: 95, actual_value: 88, progress: 92.6, status: "on track" },
  { _pageId: "st4", target: "Cost Efficiency", target_value: 20, actual_value: 12, progress: 60, status: "belum tercapai" },
];

const RISK_REGISTER = [
  { _pageId: "rk1", risiko: "Ketergantungan satu vendor cloud", level: "tinggi", status: "terbuka", risk_score: 16 },
  { _pageId: "rk2", risiko: "Keterlambatan rilis fitur", level: "sedang", status: "dimonitor", risk_score: 12 },
  { _pageId: "rk3", risiko: "Turnover tim engineering", level: "sedang", status: "terbuka", risk_score: 10 },
  { _pageId: "rk4", risiko: "Fluktuasi biaya iklan", level: "rendah", status: "terbuka", risk_score: 6 },
  { _pageId: "rk5", risiko: "Bug di modul pembayaran", level: "rendah", status: "selesai", risk_score: 4 },
];

export default {
  FIN_DIVISI,
  FIN_MONTHLY,
  FIN_BUDGETS,
  FIN_TRANSACTIONS: [],
  DATA_PROJECT,
  DATA_PRODUCT,
  TASK,
  TIMELINE,
  CONTENT_PIPELINE,
  CREATIVE_LOG,
  TECH_ROADMAP,
  INFRA_COST,
  STRATEGIC_TARGETS,
  RISK_REGISTER,
};
