"use client";

import { useState } from "react";
import {
  ChartCard,
  DonutChart,
  EmptyState,
  GroupedBarChart,
  HBarChart,
  ProgressList,
  StatTile,
  StatusBadge,
} from "./Charts";
import { formatDateTime, formatNumber, formatRupiah, formatShort } from "../lib/format";

const NOTION_DASHBOARD_URL = "https://app.notion.com/p/41100d722fd280339186fe8e43e59ed0";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "finance", label: "Finance" },
  { id: "project", label: "Project & Product" },
  { id: "creative", label: "Creative" },
  { id: "technology", label: "Technology" },
  { id: "strategist", label: "Strategist Analist" },
  { id: "tasks", label: "Task & Timeline" },
];

const KPI_ICONS = {
  income: "M12 3v18m-6-6 6 6 6-6M6 9l6-6 6 6",
  expense: "M12 21V3m-6 6 6-6 6 6M6 15l6 6 6-6",
  balance: "M4 7h16M4 12h10M4 17h7",
  project: "M4 6h16M4 12h16M4 18h10",
};

function KpiCard({ label, value, sub, tone, icon }) {
  const tones = {
    emerald: { bg: "bg-emerald-50", text: "text-emerald-600", ring: "ring-emerald-100" },
    rose: { bg: "bg-rose-50", text: "text-rose-600", ring: "ring-rose-100" },
    indigo: { bg: "bg-indigo-50", text: "text-indigo-600", ring: "ring-indigo-100" },
    sky: { bg: "bg-sky-50", text: "text-sky-600", ring: "ring-sky-100" },
  };
  const t = tones[tone] || tones.indigo;
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_28px_-18px_rgba(15,23,42,0.18)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${t.bg} ${t.text} ring-1 ${t.ring}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d={KPI_ICONS[icon] || KPI_ICONS.balance} />
          </svg>
        </span>
      </div>
      <p className="mt-3 truncate text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{sub}</p>
    </div>
  );
}

function SimpleTable({ columns, rows, emptyLabel }) {
  if (!rows || rows.length === 0) return <EmptyState label={emptyLabel || "Belum ada data di Notion"} />;
  return (
    <div className="scroll-thin -mx-1 overflow-x-auto px-1">
      <table className="w-full min-w-[460px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-slate-100 text-[10px] uppercase tracking-wide text-slate-400">
            {columns.map((c) => (
              <th key={c.key} className="whitespace-nowrap px-2 py-2 font-medium">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-slate-50 last:border-0">
              {columns.map((c) => (
                <td key={c.key} className="px-2 py-2.5 align-middle text-slate-600">
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DashboardView({ data }) {
  const [tab, setTab] = useState("overview");
  const { meta, kpis, finance, project, tasks, timeline, creative, technology, strategist } = data;

  const isLive = meta.source === "live";
  const budgetsForList = finance.budgets.map((b) => ({
    name: b.name,
    pct: b.pct,
    status: b.status,
    valueText: `${formatShort(b.actual)} / ${formatShort(b.budget)}`,
    subText: `${formatRupiah(b.actual)} dari anggaran ${formatRupiah(b.budget)}`,
  }));
  const targetsForList = strategist.targets.map((t) => ({
    name: t.name,
    pct: t.progress,
    status: t.status,
    valueText: `${formatNumber(t.actual)} / ${formatNumber(t.target)}`,
    subText: `Progress ${t.progress}%`,
  }));

  return (
    <div className="min-h-screen">
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-emerald-400 to-lime-400 text-sm font-bold text-white shadow-sm">
              Z
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight tracking-tight text-slate-900">
                Zestify Internal
              </p>
              <p className="truncate text-[11px] text-slate-500">Notion Management Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${
                isLive
                  ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                  : "bg-amber-50 text-amber-700 ring-amber-200"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${isLive ? "bg-emerald-500" : "bg-amber-500"}`} />
              {isLive ? "Notion Live" : "Snapshot Contoh"}
            </span>
            <a
              href="/embed"
              className="hidden items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 shadow-sm transition hover:bg-emerald-100 sm:inline-flex"
            >
              Embed Chart
            </a>
            <a
              href={NOTION_DASHBOARD_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 sm:inline-flex"
            >
              Buka Notion <span aria-hidden>↗</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600">
              Internal Dashboard
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Chart Workspace Zestify
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-500">
              Visualisasi data Notion internal: Finance, Project &amp; Product, Creative, Technology,
              Task/Timeline, dan Strategist Analist.
            </p>
          </div>
          <div className="text-left text-xs text-slate-500 sm:text-right">
            <p>
              Sumber: <span className="font-medium text-slate-700">{isLive ? "Notion API" : "snapshot contoh"}</span>
            </p>
            <p className="mt-0.5">Diperbarui {formatDateTime(meta.updatedAt)}</p>
          </div>
        </div>

        {!isLive && (
          <div className="mb-6 flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="font-semibold">Mode snapshot contoh.</span>{" "}
              {meta.note || "Isi NOTION_TOKEN di .env.local untuk menampilkan data live dari Notion."}
            </p>
            <code className="w-fit rounded-md bg-white/70 px-2 py-1 font-mono text-[11px] text-amber-900">
              NOTION_TOKEN=... npm run dev
            </code>
          </div>
        )}

        {/* Primary KPI */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Total Pemasukan"
            value={formatRupiah(kpis.pemasukan)}
            sub="Akumulasi pemasukan (Finance)"
            tone="emerald"
            icon="income"
          />
          <KpiCard
            label="Total Pengeluaran"
            value={formatRupiah(kpis.pengeluaran)}
            sub="Akumulasi pengeluaran (Finance)"
            tone="rose"
            icon="expense"
          />
          <KpiCard
            label="Saldo Bersih"
            value={formatRupiah(kpis.saldo)}
            sub="Pemasukan − pengeluaran"
            tone="indigo"
            icon="balance"
          />
          <KpiCard
            label="Project Aktif"
            value={formatNumber(kpis.projectActive)}
            sub={`${kpis.projectTotal} total · ${kpis.projectDone} selesai`}
            tone="sky"
            icon="project"
          />
        </div>

        {/* Secondary stats */}
        <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatTile
            label="Task selesai"
            value={`${kpis.taskDone} / ${kpis.taskTotal}`}
            sub="Database TASK"
            tone="indigo"
          />
          <StatTile
            label="Konten posted"
            value={`${kpis.contentPosted} / ${kpis.contentTotal}`}
            sub="CONTENT_PIPELINE"
            tone="emerald"
          />
          <StatTile
            label="Produk live"
            value={`${kpis.productLive} / ${kpis.productTotal}`}
            sub="DATA_PRODUCT"
            tone="sky"
          />
          <StatTile
            label="Biaya infrastruktur"
            value={formatRupiah(kpis.infraTotal)}
            sub="INFRA_COST"
            tone="amber"
          />
        </div>

        {/* Tabs */}
        <div className="no-print mt-8 flex gap-1 overflow-x-auto rounded-xl border border-slate-200/80 bg-white p-1 shadow-sm">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                tab === t.id
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-5">
          {tab === "overview" && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <ChartCard
                className="lg:col-span-2"
                title="Arus Kas Bulanan"
                subtitle="Pemasukan vs pengeluaran (FINANCE_MONTHLY_REPORT)"
                right={<span className="text-[11px] text-slate-400">Rupiah</span>}
              >
                <GroupedBarChart
                  data={finance.monthly}
                  series={[
                    { key: "pemasukan", name: "Pemasukan", color: "#ED6C5C" },
                    { key: "pengeluaran", name: "Pengeluaran", color: "#DD9051" },
                  ]}
                  formatValue={formatRupiah}
                />
              </ChartCard>
              <ChartCard title="Status Project" subtitle="DATA_PROJECT">
                <DonutChart items={project.status} />
              </ChartCard>
              <ChartCard title="Saldo per Divisi" subtitle="FINANCE_DIVISI">
                <HBarChart items={finance.divisi.map((d) => ({ name: d.name, value: d.saldo }))} format={formatRupiah} />
              </ChartCard>
              <ChartCard title="Status Task" subtitle="TASK">
                <DonutChart items={tasks.status} />
              </ChartCard>
              <ChartCard title="Status Konten" subtitle="CONTENT_PIPELINE">
                <HBarChart items={creative.contentStatus} />
              </ChartCard>
              <ChartCard title="Roadmap Teknologi" subtitle="TECH_ROADMAP">
                <HBarChart items={technology.roadmapStatus} />
              </ChartCard>
              <ChartCard title="Risiko per Level" subtitle="RISK_REGISTER">
                <DonutChart items={strategist.riskLevel} />
              </ChartCard>
              <ChartCard title="Timeline per Status" subtitle="TIMELINE">
                <HBarChart items={timeline.status} />
              </ChartCard>
            </div>
          )}

          {tab === "finance" && (
            <>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <ChartCard
                  className="lg:col-span-2"
                  title="Arus Kas Bulanan"
                  subtitle="FINANCE_MONTHLY_REPORT (rollup otomatis dari transaksi)"
                >
                  <GroupedBarChart
                    data={finance.monthly}
                    series={[
                      { key: "pemasukan", name: "Pemasukan", color: "#ED6C5C" },
                      { key: "pengeluaran", name: "Pengeluaran", color: "#DD9051" },
                    ]}
                    formatValue={formatRupiah}
                  />
                </ChartCard>
                <ChartCard title="Komposisi Transaksi" subtitle="FINANCE_TRANSACTIONS">
                  <DonutChart
                    items={finance.txTypes}
                    format={formatRupiah}
                  />
                </ChartCard>
                <ChartCard title="Pemasukan & Pengeluaran per Divisi" subtitle="FINANCE_DIVISI" className="lg:col-span-2">
                  <GroupedBarChart
                    data={finance.divisi.map((d) => ({
                      label: d.name,
                      pemasukan: d.pemasukan,
                      pengeluaran: d.pengeluaran,
                    }))}
                    series={[
                      { key: "pemasukan", name: "Pemasukan", color: "#ED6C5C" },
                      { key: "pengeluaran", name: "Pengeluaran", color: "#DD9051" },
                    ]}
                    formatValue={formatRupiah}
                  />
                </ChartCard>
                <ChartCard title="Saldo per Divisi" subtitle="FINANCE_DIVISI">
                  <HBarChart items={finance.divisi.map((d) => ({ name: d.name, value: d.saldo }))} format={formatRupiah} />
                </ChartCard>
                <ChartCard className="lg:col-span-3" title="Realisasi Anggaran" subtitle="FINANCE_BUDGETS · budget vs actual (rollup transaksi)">
                  <ProgressList items={budgetsForList} />
                </ChartCard>
              </div>
            </>
          )}

          {tab === "project" && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <ChartCard title="Status Project" subtitle="DATA_PROJECT">
                <DonutChart items={project.status} />
              </ChartCard>
              <ChartCard title="Tahapan Project" subtitle="Step">
                <HBarChart items={project.steps} />
              </ChartCard>
              <ChartCard title="Status Produk" subtitle="DATA_PRODUCT">
                <HBarChart items={project.products} />
              </ChartCard>
              <ChartCard className="lg:col-span-2" title="Daftar Project" subtitle="DATA_PROJECT">
                <SimpleTable
                  columns={[
                    { key: "name", label: "Project", render: (r) => <span className="font-medium text-slate-700">{r.name}</span> },
                    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
                    { key: "step", label: "Step", render: (r) => <StatusBadge status={r.step} /> },
                    { key: "value", label: "Nilai", render: (r) => <span className="tabular-nums">{formatRupiah(r.value)}</span> },
                  ]}
                  rows={project.projectList}
                />
              </ChartCard>
              <ChartCard title="Tipe Produk" subtitle="DATA_PRODUCT">
                <DonutChart items={project.productType} />
              </ChartCard>
              <ChartCard className="lg:col-span-3" title="Daftar Produk" subtitle="DATA_PRODUCT">
                <SimpleTable
                  columns={[
                    { key: "name", label: "Produk", render: (r) => <span className="font-medium text-slate-700">{r.name}</span> },
                    { key: "tipe", label: "Tipe", render: (r) => r.tipe },
                    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
                  ]}
                  rows={project.productList}
                />
              </ChartCard>
            </div>
          )}

          {tab === "creative" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <StatTile label="Impressions" value={formatNumber(creative.perf.impression)} tone="indigo" />
                <StatTile label="Reach" value={formatNumber(creative.perf.reach)} tone="sky" />
                <StatTile label="Clicks" value={formatNumber(creative.perf.clicks)} tone="violet" />
                <StatTile label="Engagement" value={formatNumber(creative.perf.engagement)} tone="emerald" />
                <StatTile label="Conversion" value={formatNumber(creative.perf.conversion)} tone="amber" />
                <StatTile label="Spend" value={formatRupiah(creative.perf.spend)} tone="rose" />
                <StatTile label="Revenue" value={formatRupiah(creative.perf.revenue)} tone="emerald" />
                <StatTile
                  label="ROAS"
                  value={creative.perf.spend > 0 ? `${(creative.perf.revenue / creative.perf.spend).toFixed(1)}x` : "-"}
                  tone="indigo"
                />
              </div>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <ChartCard title="Status Content Pipeline" subtitle="CONTENT_PIPELINE">
                  <HBarChart items={creative.contentStatus} />
                </ChartCard>
                <ChartCard title="Platform Konten" subtitle="CONTENT_PIPELINE · platform">
                  <DonutChart items={creative.platforms} />
                </ChartCard>
                <ChartCard title="Konten Terbaru" subtitle="CONTENT_PIPELINE">
                  <SimpleTable
                    columns={[
                      { key: "name", label: "Konten", render: (r) => <span className="font-medium text-slate-700">{r.name}</span> },
                      { key: "platform", label: "Platform" },
                      { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
                    ]}
                    rows={creative.contentList.slice(0, 6)}
                  />
                </ChartCard>
              </div>
            </div>
          )}

          {tab === "technology" && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <ChartCard title="Roadmap per Status" subtitle="TECH_ROADMAP">
                <HBarChart items={technology.roadmapStatus} />
              </ChartCard>
              <ChartCard title="Roadmap per Tipe" subtitle="TECH_ROADMAP">
                <DonutChart items={technology.roadmapType} />
              </ChartCard>
              <ChartCard title="Biaya Infrastruktur per Kategori" subtitle="INFRA_COST">
                <HBarChart items={technology.infraCategory} format={formatRupiah} />
              </ChartCard>
              <ChartCard className="lg:col-span-2" title="Daftar Roadmap" subtitle="TECH_ROADMAP">
                <SimpleTable
                  columns={[
                    { key: "name", label: "Item", render: (r) => <span className="font-medium text-slate-700">{r.name}</span> },
                    { key: "tipe", label: "Tipe" },
                    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
                  ]}
                  rows={technology.roadmapList}
                />
              </ChartCard>
              <ChartCard title="Biaya per Environment" subtitle="INFRA_COST">
                <DonutChart items={technology.infraEnvironment} format={formatRupiah} />
              </ChartCard>
            </div>
          )}

          {tab === "strategist" && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <ChartCard className="lg:col-span-2" title="Progress Strategic Targets" subtitle="STRATEGIC_TARGETS">
                <ProgressList items={targetsForList} />
              </ChartCard>
              <ChartCard title="Risiko per Level" subtitle="RISK_REGISTER">
                <DonutChart items={strategist.riskLevel} />
              </ChartCard>
              <ChartCard className="lg:col-span-3" title="Risk Register" subtitle="RISK_REGISTER">
                <SimpleTable
                  columns={[
                    { key: "name", label: "Risiko", render: (r) => <span className="font-medium text-slate-700">{r.name}</span> },
                    { key: "level", label: "Level", render: (r) => <StatusBadge status={r.level} /> },
                    { key: "score", label: "Skor", render: (r) => <span className="tabular-nums">{r.score || "-"}</span> },
                    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
                  ]}
                  rows={strategist.riskList}
                />
              </ChartCard>
            </div>
          )}

          {tab === "tasks" && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <ChartCard title="Status Task" subtitle="TASK">
                <DonutChart items={tasks.status} />
              </ChartCard>
              <ChartCard title="Prioritas Task" subtitle="TASK">
                <DonutChart items={tasks.priority} />
              </ChartCard>
              <ChartCard title="Task per Divisi" subtitle="TASK · relasi divisi">
                <HBarChart items={tasks.byDivisi} />
              </ChartCard>
              <ChartCard title="Timeline per Status" subtitle="TIMELINE">
                <HBarChart items={timeline.status} />
              </ChartCard>
              <ChartCard className="lg:col-span-2" title="Timeline per Tipe" subtitle="TIMELINE">
                <HBarChart items={timeline.type} />
              </ChartCard>
              <ChartCard className="lg:col-span-3" title="Daftar Task" subtitle="TASK">
                <SimpleTable
                  columns={[
                    { key: "name", label: "Task", render: (r) => <span className="font-medium text-slate-700">{r.name}</span> },
                    { key: "divisi", label: "Divisi" },
                    { key: "prioritas", label: "Prioritas", render: (r) => <StatusBadge status={r.prioritas} /> },
                    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
                  ]}
                  rows={tasks.list}
                />
              </ChartCard>
            </div>
          )}
        </div>

        <footer className="mt-10 flex flex-col gap-1 border-t border-slate-200/70 pt-5 text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>Zestify Internal · Dashboard chart dari Notion — read-only.</p>
          <p>{isLive ? "Data live via Notion API" : "Data contoh — atur NOTION_TOKEN untuk live"}</p>
        </footer>
      </main>
    </div>
  );
}
