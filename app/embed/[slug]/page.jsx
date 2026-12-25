import { notFound } from "next/navigation";
import EmbedChart from "../../../components/EmbedChart";
import { EMBED_CHARTS } from "../../../lib/embedCharts";
import { getDashboardData } from "../../../lib/dashboard";

export const dynamic = "force-dynamic";

export default async function EmbedChartPage({ params, searchParams }) {
  const { slug } = await params;
  const query = await searchParams;
  const cfg = EMBED_CHARTS[slug];
  if (!cfg) notFound();

  const theme = query?.theme === "light" ? "light" : "dark";
  const dark = theme === "dark";

  const requiredKey = process.env.EMBED_KEY;
  if (requiredKey && query?.k !== requiredKey) {
    return (
      <div className={`min-h-screen p-4 sm:p-5 ${dark ? "bg-[#191919]" : "bg-white"}`}>
        <div
          className={`flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed px-6 text-center ${
            dark ? "border-rose-500/30 bg-rose-500/10" : "border-rose-200 bg-rose-50/60"
          }`}
        >
          <p className={`text-sm font-semibold ${dark ? "text-rose-300" : "text-rose-700"}`}>
            Akses chart embed ditolak
          </p>
          <p className={`mt-1 text-xs ${dark ? "text-rose-300/80" : "text-rose-600"}`}>
            Tambahkan query{" "}
            <code className={`rounded px-1 ${dark ? "bg-white/10" : "bg-white/70"}`}>?k=EMBED_KEY</code>{" "}
            pada URL embed.
          </p>
        </div>
      </div>
    );
  }

  const data = await getDashboardData();
  return (
    <div className={`min-h-screen p-4 sm:p-5 ${dark ? "bg-[#191919]" : "bg-white"}`}>
      <div className="mx-auto w-full max-w-4xl">
        <EmbedChart slug={slug} data={data} type={query?.type} theme={theme} />
      </div>
    </div>
  );
}
