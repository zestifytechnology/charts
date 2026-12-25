import EmbedGallery from "../../components/EmbedGallery";
import { EMBED_SLUGS, chartMeta } from "../../lib/embedCharts";

export const metadata = {
  title: "Embed Chart untuk Notion — Zestify",
  robots: { index: false, follow: false },
};

export default function EmbedGalleryPage() {
  const charts = EMBED_SLUGS.map(chartMeta).filter(Boolean);
  return <EmbedGallery charts={charts} />;
}
