# Zestify Web Chart — Dashboard Internal Notion

Dashboard web internal (Next.js App Router + Tailwind CSS) untuk visualisasi chart data dari Notion:
Finance, Project & Product, Creative, Technology, Task/Timeline, dan Strategist Analist.

## Cara pakai

```bash
cd web-chart
npm install
cp .env.example .env.local
# isi NOTION_TOKEN (internal integration token)
npm run dev
```

Buka http://localhost:3000.

### Data live Notion

1. Buat internal integration di https://www.notion.so/profile/integrations.
2. Share halaman **Databases** (atau seluruh halaman yang berisi database) ke integration tersebut.
3. Set `NOTION_TOKEN` di `.env.local`.
4. Endpoint yang dipakai: `POST https://api.notion.com/v1/data_sources/{data_source_id}/query`
   (Notion-Version default `2025-09-03`; bisa diubah lewat `NOTION_VERSION`).

Jika `NOTION_TOKEN` belum diatur, dashboard memakai **snapshot contoh** (ditandai jelas di UI) supaya
layout & chart tetap bisa dilihat.

### Embed chart ke Notion

- Gallery: `/embed` — pilih tema (**Dark Notion** default / Light), pilih tipe chart
  (Line / Batang / Donut / Progress), lalu copy URL embed.
- Endpoint: `/embed/<slug>?type=line|bar|donut|progress&theme=dark|light` (default `theme=dark`).
- Dark Notion: background `#191919`, teks terang, grid gelap — cocok dengan Notion dark mode.
  Pakai `?theme=light` untuk latar putih.
- Aksen UI hijau emerald (tombol, tab aktif, link, badge, focus ring); warna chart tetap mengikuti assets.

### Data source IDs

Semua ID data source (FINANCE_DIVISI, FINANCE_TRANSACTIONS, DATA_PROJECT, DATA_PRODUCT, TASK,
TIMELINE, CONTENT_PIPELINE, CREATIVE_PERFORMANCE_LOG, TECH_ROADMAP, INFRA_COST,
STRATEGIC_TARGETS, RISK_REGISTER) ada di `lib/notion.js`.

## Embed chart ke halaman Notion (gratis)

Chart bisa di-embed ke blok **Embed** Notion (pengganti chart bawaan Notion yang berbayar):

1. Deploy folder `web-chart` ke hosting gratis (Vercel Hobby / Cloudflare Pages).
2. Set env `NOTION_TOKEN` (dan opsional `EMBED_KEY` untuk proteksi URL).
3. Buka `https://<domain>/embed` → daftar chart + tombol **Copy URL embed**.
4. Di Notion: ketik `/embed` → paste URL → atur tinggi blok sesuai rekomendasi
   (chart memakai iframe biasa, jadi tampil penuh tanpa fitur berbayar).

Endpoint per chart: `GET /embed/<slug>?type=line|bar|donut|progress&k=<EMBED_KEY>` (frameless, background putih).
Tipe yang tersedia per chart: **Line**, **Batang**, **Donut**, atau **Progress** (pilih di halaman `/embed`;
URL otomatis berisi `?type=`). `finance-monthly` default ke **line**.
Daftar slug ada di `lib/embedCharts.js` (finance-monthly, finance-divisi-saldo,
project-status, task-status, content-status, roadmap-status, risk-level, dst).

> Catatan: URL embed bisa diakses siapa pun yang punya link. Pakai `EMBED_KEY` untuk proteksi
> sederhana; token Notion tetap hanya di server.

## Struktur

- `app/page.jsx` — server component, ambil data via `lib/dashboard.js`
- `app/embed/[slug]/page.jsx` — halaman chart frameless untuk iframe Notion
- `app/embed/page.jsx` — gallery embed + generator URL
- `components/DashboardView.jsx` — layout + tab kategori
- `components/Charts.jsx` — chart SVG/CSS custom (tanpa library chart)
- `components/EmbedChart.jsx`, `EmbedGallery.jsx` — mode embed
- `lib/notion.js` — fetch & normalisasi properti Notion
- `lib/dashboard.js` — agregasi metrics & pemilihan live/snapshot
- `lib/embedCharts.js` — registry chart embed
- `lib/sample.js` — snapshot contoh (bukan data live)
- `lib/format.js` — format angka/rupiah

## Catatan

- Read-only: dashboard hanya membaca data, tidak mengubah Notion.
- Token tidak pernah dikirim ke client (fetch hanya di server).
- `.env.local` sudah gitignored; jangan commit token.
