"use client";

import { useEffect, useState } from "react";

const TYPE_LABELS = {
  line: "Line",
  bar: "Batang",
  donut: "Donut",
  progress: "Progress",
};

const THEMES = [
  { id: "dark", label: "Dark Notion" },
  { id: "light", label: "Light" },
];

export default function EmbedGallery({ charts }) {
  const [origin, setOrigin] = useState("");
  const [key, setKey] = useState("");
  const [copied, setCopied] = useState(null);
  const [theme, setTheme] = useState("dark");
  const [types, setTypes] = useState(() =>
    Object.fromEntries(charts.map((c) => [c.slug, c.defaultType]))
  );

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const typeFor = (slug) => {
    const chart = charts.find((c) => c.slug === slug);
    const selected = types[slug];
    return chart?.types?.includes(selected) ? selected : chart?.defaultType || "bar";
  };

  const urlFor = (slug, type) => {
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    params.set("theme", theme);
    if (key) params.set("k", key);
    const qs = params.toString();
    return `${origin || ""}/embed/${slug}${qs ? `?${qs}` : ""}`;
  };

  const copy = async (slug) => {
    const url = urlFor(slug, typeFor(slug));
    try {
      await navigator.clipboard.writeText(url);
      setCopied(slug);
      setTimeout(() => setCopied((cur) => (cur === slug ? null : cur)), 1600);
    } catch {
      setCopied(`err-${slug}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] p-4 sm:p-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <a href="/" className="text-xs font-medium text-emerald-600 transition hover:text-emerald-700">
            ← Kembali ke dashboard
          </a>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Embed Chart ke Notion
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-500">
            Chart gratis sebagai pengganti chart bawaan Notion yang berbayar. Pilih tema (default{" "}
            <span className="font-medium text-emerald-700">Dark Notion</span>), pilih tipe chart
            (Line / Batang / Donut / Progress) di tiap kartu, salin URL, lalu di Notion: ketik{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-[11px]">/embed</code> → paste URL →
            atur tinggi blok sesuai rekomendasi.
          </p>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {[
            {
              n: "1",
              title: "Deploy gratis",
              text: "Push folder web-chart ke Vercel (Hobby) atau Cloudflare Pages — gratis, HTTPS otomatis.",
            },
            {
              n: "2",
              title: "Atur token & key",
              text: "Set NOTION_TOKEN (internal integration) dan opsional EMBED_KEY di environment hosting.",
            },
            {
              n: "3",
              title: "Paste di Notion",
              text: "Di halaman Notion: /embed → paste URL chart → atur tinggi blok. Chart langsung tampil.",
            },
          ].map((s) => (
            <div
              key={s.n}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-semibold text-emerald-700">
                {s.n}
              </span>
              <p className="mt-2 text-sm font-semibold text-slate-900">{s.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{s.text}</p>
            </div>
          ))}
        </div>

        <div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <label htmlFor="embed-key" className="text-xs font-semibold text-slate-800">
                Embed key (opsional)
              </label>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Kalau server memakai <code className="rounded bg-slate-100 px-1">EMBED_KEY</code>, isi di
                sini agar URL embed otomatis menyertakan <code className="rounded bg-slate-100 px-1">?k=</code>.
              </p>
            </div>
            <input
              id="embed-key"
              type="text"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="mis. zestify-internal-2026"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none transition focus:border-emerald-300 focus:bg-white focus:ring-4 focus:ring-emerald-100 sm:w-72"
            />
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-slate-200/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-800">Tema embed</p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                <span className="font-medium text-emerald-700">Dark Notion</span> = latar `#191919`
                (default, cocok dengan Notion dark mode). Light = latar putih.
              </p>
            </div>
            <div className="inline-flex w-fit rounded-xl bg-slate-100 p-1">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`rounded-lg px-3 py-1.5 text-[11px] font-medium transition ${
                    theme === t.id
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {charts.map((c) => {
            const activeType = typeFor(c.slug);
            const url = urlFor(c.slug, activeType);
            const isCopied = copied === c.slug;
            return (
              <div
                key={c.slug}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_28px_-20px_rgba(15,23,42,0.2)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold tracking-tight text-slate-900">{c.title}</h2>
                    <p className="mt-0.5 text-[11px] text-slate-400">{c.subtitle}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                    tinggi ±{c.height}px
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">{c.description}</p>

                {c.types.length > 1 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {c.types.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTypes((prev) => ({ ...prev, [c.slug]: t }))}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                          activeType === t
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-emerald-50"
                        }`}
                      >
                        {TYPE_LABELS[t] || t}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a
                    href={`/embed/${c.slug}?type=${activeType}&theme=${theme}${
                      key ? `&k=${encodeURIComponent(key)}` : ""
                    }`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50"
                  >
                    Preview <span aria-hidden>↗</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => copy(c.slug)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      isCopied
                        ? "bg-emerald-700 text-white"
                        : "bg-emerald-600 text-white hover:bg-emerald-500"
                    }`}
                  >
                    {isCopied ? "Tersalin ✓" : "Copy URL embed"}
                  </button>
                </div>

                <code className="scroll-thin mt-3 block overflow-x-auto whitespace-nowrap rounded-lg bg-slate-50 px-3 py-2 font-mono text-[10.5px] text-slate-500">
                  {url}
                </code>
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-[11px] leading-relaxed text-slate-400">
          Catatan: URL embed bisa diakses siapa pun yang punya link-nya. Kalau data sensitif, aktifkan{" "}
          <code className="rounded bg-white px-1 py-0.5">EMBED_KEY</code> di server dan pakai URL ber-query{" "}
          <code className="rounded bg-white px-1 py-0.5">?k=...</code>. Token Notion tidak pernah dikirim ke
          browser.
        </p>
      </div>
    </div>
  );
}
