import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { listTransactions } from "@/lib/transactions";
import TaxClient from "./tax-client";

export const metadata = { title: "Kalkulator Pajak — SkyTerra Financial Portal" };
export const dynamic = "force-dynamic";

export default async function TaxPage({
  searchParams,
}: {
  searchParams?: { tab?: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const transactions = await listTransactions(user);
  const initialTab = searchParams?.tab === "simulasi" ? "simulasi" : "rekap";

  return <TaxClient transactions={transactions} user={user} initialTab={initialTab} />;
}
