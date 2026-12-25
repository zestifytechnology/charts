import {
  DonutChart,
  GroupedBarChart,
  HBarChart,
  LineChart,
  ProgressList,
} from "./Charts";
import { EMBED_CHARTS } from "../lib/embedCharts";
import { formatNumber, formatRupiah } from "../lib/format";

// Palet hijau untuk seri dan irisan grafik
const GREENS = [
  "#10b981",
  "#047857",
  "#6ee7b7",
  "#84cc16",
  "#14b8a6",
  "#bbf7d0",
];

const THEMES = {
  dark: {
    card: "border-emerald-500/20 bg-emerald-950/20",
    title: "text-emerald-50",
    subtitle: "text-emerald-100/60",
    accent: "bg-emerald-400",
    divider: "border-emerald-500/15",
    live: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
    liveDot: "bg-emerald-400",
    snapshot: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
    snapshotDot: "bg-amber-400",
    note: "text-amber-300/80",
  },
  light: {
    card: "border-emerald-200 bg-white",
    title: "text-emerald-950",
    subtitle: "text-slate-500",
    accent: "bg-emerald-600",
    divider: "border-emerald-100",
    live: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    liveDot: "bg-emerald-500",
    snapshot: "bg-amber-50 text-amber-700 ring-amber-200",
    snapshotDot: "bg-amber-500",
    note: "text-amber-700",
  },
};

const withGreen = (list) =>
  list?.map((entry, i) => ({ ...entry, color: GREENS[i % GREENS.length] }));

function StatusBadge({ isLive, styles }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset ${
        isLive ? styles.live : styles.snapshot
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${isLive ? styles.liveDot : styles.snapshotDot}`}
      />
      {isLive ? "Notion Live" : "Snapshot"}
    </span>
  );
}

function ChartBody({ type, spec, format, dark }) {
  const { data, series, items } = spec;

  switch (type) {
    case "line":
      return data ? (
        <LineChart
          data={data}
          series={withGreen(series)}
          formatValue={format}
          dark={dark}
        />
      ) : null;
    case "bar":
      return data ? (
        <GroupedBarChart
          data={data}
          series={withGreen(series)}
          formatValue={format}
          dark={dark}
        />
      ) : (
        <HBarChart items={withGreen(items)} format={format} dark={dark} />
      );
    case "donut":
      return items ? (
        <DonutChart
          items={withGreen(items)}
          colors={GREENS}
          format={format}
          dark={dark}
        />
      ) : null;
    case "progress":
      return items ? (
        <ProgressList items={withGreen(items)} dark={dark} />
      ) : null;
    default:
      return null;
  }
}

export default function EmbedChart({ slug, data, type, theme = "dark" }) {
  const cfg = EMBED_CHARTS[slug];
  if (!cfg) return null;

  const spec = { ...cfg, ...cfg.get(data) };
  const format = spec.format === "rupiah" ? formatRupiah : formatNumber;
  const activeType = cfg.types?.includes(type)
    ? type
    : cfg.defaultType || "bar";
  const isLive = data.meta.source === "live";
  const dark = theme !== "light";
  const styles = dark ? THEMES.dark : THEMES.light;

  return (
    <section className={`rounded-xl border p-4 ${styles.card}`}>
      <header
        className={`mb-4 flex items-start justify-between gap-3 border-b pb-3 ${styles.divider}`}
      >
        <div className="flex min-w-0 gap-2.5">
          <span
            aria-hidden="true"
            className={`w-1 shrink-0 rounded-full ${styles.accent}`}
          />
          <div className="min-w-0">
            <h1
              className={`truncate text-sm font-semibold tracking-tight ${styles.title}`}
            >
              {cfg.title}
            </h1>
            <p className={`mt-0.5 truncate text-[11px] ${styles.subtitle}`}>
              {cfg.subtitle}
            </p>
          </div>
        </div>
        <StatusBadge isLive={isLive} styles={styles} />
      </header>

      <ChartBody type={activeType} spec={spec} format={format} dark={dark} />

      {!isLive && (
        <p className={`mt-3 text-[10px] leading-snug ${styles.note}`}>
          Snapshot contoh — atur NOTION_TOKEN di server untuk data live Notion.
        </p>
      )}
    </section>
  );
}
