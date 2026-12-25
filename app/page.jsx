import DashboardView from "../components/DashboardView";
import { getDashboardData } from "../lib/dashboard";

export const dynamic = "force-dynamic";

export default async function Page() {
  const data = await getDashboardData();
  return <DashboardView data={data} />;
}
