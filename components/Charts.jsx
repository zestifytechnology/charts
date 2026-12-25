import { formatNumber, formatShort } from "../lib/format";

// Palet mengikuti assets Notion: coral (line/pie) + orange/peach (bar).
export const PALETTE = [
  "#ED6C5C",
  "#DD9051",
  "#E7B185",
  "#CC782F",
  "#FE563A",
  "#F4B183",
  "#F5DDCA",
  "#9CA3AF",
];

export const CORAL_TINTS = [
  "#FE563A",
  "#FD7760",
  "#FE947F",
  "#FEAF9F",
  "#FEC8BC",
  "#FDE0D9",
  "#FD6A50",
  "#FEB7A9",
];

const CORAL = "#ED6C5C";
const GRID = "#E3E5E8";
const AXIS_TEXT = "#8A9199";
const ORANGE_BAR_GRADIENT =
  "linear-gradient(90deg, #F5DDCA 0%, #EEC7A8 30%, #E7B185 55%, #DD9051 80%, #CC782F 100%)";

const gid = (prefix, color) => `${prefix}-${String(color).replace(/[^a-zA-Z0-9]/g, "")}`;

export function ChartCard({ title, subtitle, right, className = "", children }) {
  return (
    <section
      className={`rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03),0_10px_28px_-20px_rgba(15,23,42,0.16)] ${className}`}
    >
      {(title || right) && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            {title && <h3 className="text-sm font-semibold tracking-tight text-slate-900">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-[11px] text-slate-400">{subtitle}</p>}
          </div>
          {right && <div className="shrink-0 text-[11px] text-slate-400">{right}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function EmptyState({ label = "Belum ada data di Notion", dark = false }) {
  return (
    <div
      className={`flex h-44 flex-col items-center justify-center rounded-xl border border-dashed px-4 text-center ${
        dark ? "border-white/10 bg-[#232323]" : "border-slate-200 bg-slate-50/60"
      }`}
    >
      <div
        className={`mb-2 flex h-9 w-9 items-center justify-center rounded-full shadow-sm ${
          dark ? "bg-white/5 text-neutral-400" : "bg-white text-slate-400"
        }`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 19V5m0 14h16M8 16v-4m4 4V8m4 8v-6" strokeLinecap="round" />
        </svg>
      </div>
      <p className={`text-xs ${dark ? "text-neutral-400" : "text-slate-500"}`}>{label}</p>
    </div>
  );
}

function hasValues(items) {
  return Array.isArray(items) && items.length > 0 && items.some((i) => (Number(i.value) || 0) > 0);
}

function seriesHasValues(data, series) {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    data.some((d) => series.some((s) => (Number(d[s.key]) || 0) > 0))
  );
}

function makeTicks(maxVal) {
  const v = Math.max(0, Number(maxVal) || 0);
  if (v <= 0) return [0, 1];
  if (Number.isInteger(v) && v <= 6) {
    return Array.from({ length: v + 1 }, (_, i) => i);
  }
  if (Number.isInteger(v) && v <= 12) {
    const step = 2;
    const top = Math.ceil(v / step) * step;
    const ticks = [];
    for (let t = 0; t <= top; t += step) ticks.push(t);
    return ticks;
  }
  const rough = v / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / mag;
  const stepNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  const step = stepNorm * mag;
  const top = Math.ceil(v / step) * step;
  const ticks = [];
  for (let t = 0; t <= top + step / 2; t += step) ticks.push(Number(t.toFixed(6)));
  return ticks;
}

function smoothLinePath(coords) {
  if (!coords.length) return "";
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function BottomLegend({ series, dark = false }) {
  return (
    <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
      {series.map((s) => (
        <span
          key={s.key}
          className={`inline-flex items-center gap-1.5 text-[11px] ${dark ? "text-neutral-400" : "text-slate-500"}`}
        >
          <span className="h-[3px] w-4 rounded-full" style={{ background: s.color }} />
          {s.name}
        </span>
      ))}
    </div>
  );
}

/** Line chart gaya Notion: area gradient, grid dotted, label nilai, legend bawah. */
export function LineChart({ data, series, formatValue = formatNumber, formatAxis = formatShort, dark = false }) {
  if (!seriesHasValues(data, series)) return <EmptyState dark={dark} />;

  const W = 640;
  const H = 238;
  const padL = 44;
  const padR = 16;
  const padT = 22;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const max = Math.max(1, ...data.flatMap((d) => series.map((s) => Number(d[s.key]) || 0)));
  const ticks = makeTicks(max);
  const scaleMax = ticks[ticks.length - 1] || max;
  const xFor = (i) => (data.length === 1 ? padL + plotW / 2 : padL + (i / (data.length - 1)) * plotW);
  const yFor = (v) => padT + plotH - (Math.max(0, Number(v) || 0) / scaleMax) * plotH;
  const y0 = yFor(0);
  const labelStep = Math.max(1, Math.ceil(data.length / 10));
  const showValues = data.length <= 12;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-56 w-full" role="img" aria-label="Line chart">
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={gid("line", s.color)} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={dark ? "0.16" : "0.11"} />
              <stop offset="100%" stopColor={s.color} stopOpacity={dark ? "0.02" : "0.015"} />
            </linearGradient>
          ))}
        </defs>

        {ticks.map((t, i) => (
          <g key={i}>
            <line
              x1={padL}
              x2={W - padR}
              y1={yFor(t)}
              y2={yFor(t)}
              stroke={dark ? "#333333" : GRID}
              strokeWidth="1"
              strokeDasharray="2 4"
              vectorEffect="non-scaling-stroke"
            />
            <text x={padL - 8} y={yFor(t) + 3} textAnchor="end" fontSize="11" fill={dark ? "#8B8B8B" : AXIS_TEXT}>
              {formatAxis(t)}
            </text>
          </g>
        ))}

        {data.map((d, i) =>
          i % labelStep === 0 ? (
            <text key={`${d.label}-${i}`} x={xFor(i)} y={H - 8} textAnchor="middle" fontSize="11" fill={dark ? "#8B8B8B" : AXIS_TEXT}>
              {d.label}
            </text>
          ) : null
        )}

        {series.map((s, si) => {
          const coords = data.map((d, i) => ({
            x: xFor(i),
            y: yFor(d[s.key]),
            v: Number(d[s.key]) || 0,
            label: d.label,
          }));
          const lineD = smoothLinePath(coords);
          const areaD =
            coords.length > 1
              ? `${lineD} L ${coords[coords.length - 1].x} ${y0} L ${coords[0].x} ${y0} Z`
              : "";

          return (
            <g key={s.key}>
              {areaD && <path d={areaD} fill={`url(#${gid("line", s.color)})`} />}
              <path
                d={lineD}
                fill="none"
                stroke={s.color}
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              {coords.map((c, i) => (
                <g key={`${c.label}-${i}`}>
                  <circle cx={c.x} cy={c.y} r="2.4" fill={s.color} opacity="0.9">
                    <title>{`${c.label} · ${s.name}: ${formatValue(c.v)}`}</title>
                  </circle>
                  {si === 0 && (showValues || c.v > 0) && (
                    <text x={c.x} y={c.y - 9} textAnchor="middle" fontSize="11" fill={dark ? "#8B8B8B" : AXIS_TEXT}>
                      {formatAxis(c.v)}
                    </text>
                  )}
                </g>
              ))}
            </g>
          );
        })}
      </svg>
      <BottomLegend series={series} dark={dark} />
    </div>
  );
}

/** Bar chart vertikal gaya Notion: bar gradient memudar, grid dotted, legend bawah. */
export function GroupedBarChart({ data, series, formatValue = formatNumber, dark = false }) {
  if (!seriesHasValues(data, series)) return <EmptyState dark={dark} />;

  const W = 640;
  const H = 236;
  const padL = 44;
  const padR = 12;
  const padT = 16;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const max = Math.max(1, ...data.flatMap((d) => series.map((s) => Number(d[s.key]) || 0)));
  const ticks = makeTicks(max);
  const scaleMax = ticks[ticks.length - 1] || max;
  const yFor = (v) => padT + plotH - (Math.max(0, Number(v) || 0) / scaleMax) * plotH;
  const y0 = yFor(0);
  const band = plotW / data.length;
  const groupW = Math.min(band * 0.66, 64);
  const gap = 3;
  const barW = Math.max(3, Math.min(16, (groupW - gap * (series.length - 1)) / series.length));
  const fullGroup = barW * series.length + gap * (series.length - 1);
  const labelStep = Math.max(1, Math.ceil(data.length / 10));

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-56 w-full" role="img" aria-label="Bar chart">
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={gid("bar", s.color)} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.95" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0.12" />
            </linearGradient>
          ))}
        </defs>

        {ticks.map((t, i) => (
          <g key={i}>
            <line
              x1={padL}
              x2={W - padR}
              y1={yFor(t)}
              y2={yFor(t)}
              stroke={dark ? "#333333" : GRID}
              strokeWidth="1"
              strokeDasharray="2 4"
              vectorEffect="non-scaling-stroke"
            />
            <text x={padL - 8} y={yFor(t) + 3} textAnchor="end" fontSize="11" fill={dark ? "#8B8B8B" : AXIS_TEXT}>
              {formatShort(t)}
            </text>
          </g>
        ))}

        {data.map((d, i) => {
          const cx = padL + band * i + band / 2;
          const startX = cx - fullGroup / 2;
          return (
            <g key={`${d.label}-${i}`}>
              {series.map((s, si) => {
                const v = Number(d[s.key]) || 0;
                const h = Math.max(0, y0 - yFor(v));
                return (
                  <rect
                    key={s.key}
                    x={startX + si * (barW + gap)}
                    y={yFor(v)}
                    width={barW}
                    height={h}
                    rx="3"
                    fill={`url(#${gid("bar", s.color)})`}
                  >
                    <title>{`${d.label} · ${s.name}: ${formatValue(v)}`}</title>
                  </rect>
                );
              })}
              {i % labelStep === 0 && (
                <text x={cx} y={H - 9} textAnchor="middle" fontSize="11" fill={dark ? "#8B8B8B" : AXIS_TEXT}>
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <BottomLegend series={series} dark={dark} />
    </div>
  );
}

/** Bar horizontal gaya Notion: bar gradient, grid vertical dotted, label nilai di ujung bar. */
export function HBarChart({ items, format = formatNumber, colors, maxItems, dark = false }) {
  if (!items || items.length === 0) return <EmptyState dark={dark} />;
  const data = (maxItems ? items.slice(0, maxItems) : items).filter((i) => i && i.name);
  if (!hasValues(data)) return <EmptyState dark={dark} />;

  const max = Math.max(...data.map((i) => Number(i.value) || 0), 1);
  const ticks = makeTicks(max);
  const scaleMax = ticks[ticks.length - 1] || max;

  return (
    <div>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-[112px] right-[50px] flex justify-between">
          {ticks.map((t, i) => (
            <span key={i} className={`h-full border-l border-dashed ${dark ? "border-white/10" : "border-slate-200"}`} />
          ))}
        </div>
        <div className="relative space-y-2.5">
          {data.map((item, i) => {
            const value = Number(item.value) || 0;
            const color = colors?.[item.name];
            const pct = value > 0 ? Math.max(2, (value / scaleMax) * 100) : 0;
            return (
              <div
                key={`${item.name}-${i}`}
                className="grid grid-cols-[104px_minmax(0,1fr)_44px] items-center gap-x-2"
              >
                <span
                  className={`truncate text-right text-[11px] ${dark ? "text-neutral-400" : "text-slate-500"}`}
                  title={item.name}
                >
                  {item.name}
                </span>
                <div className="relative h-[18px]">
                  <div
                    className="absolute left-0 top-0 h-full rounded-[2px]"
                    style={{
                      width: `${pct}%`,
                      background: color
                        ? `linear-gradient(90deg, ${color}66 0%, ${color} 100%)`
                        : ORANGE_BAR_GRADIENT,
                    }}
                    title={`${item.name}: ${format(value)}`}
                  />
                </div>
                <span
                  className={`text-right text-[10.5px] tabular-nums ${
                    dark ? "text-neutral-400" : "text-slate-500"
                  }`}
                >
                  {formatShort(value)}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-1 grid grid-cols-[104px_minmax(0,1fr)_44px] gap-x-2">
          <span />
          <div className={`flex justify-between text-[10px] ${dark ? "text-neutral-500" : "text-slate-400"}`}>
            {ticks.map((t, i) => (
              <span key={i}>{formatShort(t)}</span>
            ))}
          </div>
          <span />
        </div>
      </div>
    </div>
  );
}

/** Pie/donut gaya Notion: gradient coral, pemisah putih, legend di bawah. */
export function DonutChart({ items, colors, centerLabel = "Total", format = formatNumber, dark = false }) {
  const data = (items || []).filter((i) => i && (Number(i.value) || 0) > 0);
  if (data.length === 0) return <EmptyState dark={dark} />;
  const total = data.reduce((a, i) => a + (Number(i.value) || 0), 0);
  const cx = 80;
  const cy = 80;
  const r = 70;
  let angle = -Math.PI / 2;

  const slices = data.map((item, i) => {
    const value = Number(item.value) || 0;
    const frac = value / total;
    const start = angle;
    const end = angle + frac * Math.PI * 2;
    angle = end;
    const color = colors?.[item.name] || CORAL_TINTS[i % CORAL_TINTS.length];
    const large = frac > 0.5 ? 1 : 0;
    const x1 = cx + r * Math.cos(start);
    const y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end);
    const y2 = cy + r * Math.sin(end);
    let d;
    if (data.length === 1) {
      d = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`;
    } else {
      d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
    }
    return { ...item, value, color, d, frac };
  });

  return (
    <div className="flex flex-col items-center gap-4">
      <svg viewBox="0 0 160 160" className="h-40 w-40" role="img" aria-label="Pie chart">
        <defs>
          {slices.map((s, i) => (
            <linearGradient key={`${s.name}-${i}`} id={gid("pie", `${s.color}-${i}`)} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.55" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0.98" />
            </linearGradient>
          ))}
        </defs>
        {slices.map((s, i) => (
          <path
            key={`${s.name}-${i}`}
            d={s.d}
            fill={`url(#${gid("pie", `${s.color}-${i}`)})`}
            stroke={dark ? "#191919" : "#ffffff"}
            strokeWidth="2"
            strokeLinejoin="round"
          >
            <title>{`${s.name}: ${format(s.value)} (${Math.round(s.frac * 100)}%)`}</title>
          </path>
        ))}
      </svg>

      <div className="flex w-full flex-wrap items-center justify-center gap-x-5 gap-y-2">
        {slices.map((s, i) => (
          <span
            key={`${s.name}-${i}`}
            className={`inline-flex items-center gap-1.5 text-[11px] ${dark ? "text-neutral-400" : "text-slate-500"}`}
          >
            <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: s.color }} />
            <span className={dark ? "text-neutral-300" : "text-slate-600"}>{s.name}</span>
            <span className={`tabular-nums ${dark ? "text-neutral-500" : "text-slate-400"}`}>
              {formatShort(s.value)}
            </span>
          </span>
        ))}
      </div>
      <p className="sr-only">
        {centerLabel}: {format(total)}
      </p>
    </div>
  );
}

export function ProgressList({ items, formatValue = formatNumber, showStatus = true, dark = false }) {
  if (!items || items.length === 0) return <EmptyState dark={dark} />;
  return (
    <div className="space-y-4">
      {items.map((it, i) => (
        <div key={`${it.name}-${i}`}>
          <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
            <span className={`truncate font-medium ${dark ? "text-neutral-200" : "text-slate-700"}`}>
              {it.name}
            </span>
            {showStatus && it.status && <StatusBadge status={it.status} dark={dark} />}
          </div>
          <div className="flex items-center gap-3">
            <div className={`h-2 flex-1 overflow-hidden rounded-full ${dark ? "bg-white/10" : "bg-slate-100"}`}>
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(0, Math.min(100, Number(it.pct) || 0))}%`,
                  background: "linear-gradient(90deg, #FED9D2 0%, #FE563A 100%)",
                }}
              />
            </div>
            <span
              className={`w-20 shrink-0 text-right text-[11px] tabular-nums ${
                dark ? "text-neutral-400" : "text-slate-500"
              }`}
            >
              {it.valueText || `${it.pct ?? 0}%`}
            </span>
          </div>
          {it.subText && (
            <p className={`mt-1 text-[11px] ${dark ? "text-neutral-500" : "text-slate-400"}`}>{it.subText}</p>
          )}
        </div>
      ))}
    </div>
  );
}

const BADGE_STYLES = [
  {
    match: /(done|selesai|rilis|posted|approved|live|on track|tercapai|rendah|aktif)/i,
    light: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dark: "bg-emerald-500/15 text-emerald-400 ring-emerald-500/30",
  },
  {
    match: /(progress|berjalan|dikerjakan|review|dimonitor|revised|sedang|maintenance|scheduled)/i,
    light: "bg-sky-50 text-sky-700 ring-sky-200",
    dark: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  },
  {
    match: /(tinggi|terbuka|void|rejected|terlambat)/i,
    light: "bg-rose-50 text-rose-700 ring-rose-200",
    dark: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
  },
  {
    match: /(todo|backlog|belum mulai|draft|belum tercapai|not started|riset)/i,
    light: "bg-slate-100 text-slate-600 ring-slate-200",
    dark: "bg-white/10 text-neutral-300 ring-white/15",
  },
  {
    match: /(revision|execution|planning|data collection|Consult|final)/i,
    light: "bg-violet-50 text-violet-700 ring-violet-200",
    dark: "bg-violet-500/15 text-violet-300 ring-violet-500/30",
  },
];

export function StatusBadge({ status, dark = false }) {
  const text = String(status || "-");
  const style = BADGE_STYLES.find((b) => b.match.test(text));
  const cls = style
    ? dark
      ? style.dark
      : style.light
    : dark
      ? "bg-white/10 text-neutral-300 ring-white/15"
      : "bg-slate-100 text-slate-600 ring-slate-200";
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset ${cls}`}
    >
      {text}
    </span>
  );
}

export function StatTile({ label, value, sub, tone = "slate" }) {
  const tones = {
    emerald: "text-emerald-600",
    rose: "text-rose-600",
    indigo: "text-indigo-600",
    sky: "text-sky-600",
    amber: "text-amber-600",
    violet: "text-violet-600",
    slate: "text-slate-600",
  };
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</p>
        <span className={`h-2 w-2 rounded-full bg-current ${tones[tone] || tones.slate}`} />
      </div>
      <p className="mt-2 truncate text-xl font-semibold tracking-tight text-slate-900">{value}</p>
      {sub && <p className="mt-1 text-[11px] text-slate-500">{sub}</p>}
    </div>
  );
}
