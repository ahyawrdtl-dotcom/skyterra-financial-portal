import { redirect } from "next/navigation";
import { divisions } from "@/lib/mock-data";
import { getCurrentUser } from "@/lib/session";
import { isLowStock, listSpareparts } from "@/lib/inventory";
import { listTransactions } from "@/lib/transactions";
import DashboardClient from "./dashboard-client";

export const dynamic = "force-dynamic";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** "YYYY-MM" untuk bulan ini (WIB) dikurangi `back` bulan */
function monthKey(back = 0) {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
  const d = new Date(now.getFullYear(), now.getMonth() - back, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function pctChange(curr: number, prev: number): string | null {
  if (prev === 0) return null;
  const p = ((curr - prev) / prev) * 100;
  return `${p >= 0 ? "+" : ""}${p.toFixed(1)}%`;
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const trx = await listTransactions(user);
  const sum = (type: "income" | "expense", month?: string) =>
    trx
      .filter((t) => t.type === type && (!month || t.date.startsWith(month)))
      .reduce((s, t) => s + t.amount, 0);

  const thisMonth = monthKey(0);
  const lastMonth = monthKey(1);
  const incomeNow = sum("income", thisMonth);
  const expenseNow = sum("expense", thisMonth);
  const balance = sum("income") - sum("expense");

  const chartData = Array.from({ length: 6 }, (_, i) => {
    const key = monthKey(5 - i);
    return { month: MONTHS[Number(key.slice(5)) - 1], income: sum("income", key), expense: sum("expense", key) };
  });

  const visibleDivisions = user.role === "super_admin" ? divisions.map((d) => d.name) : [user.division];
  const divisionSummary = visibleDivisions.map((name) => {
    const rows = trx.filter((t) => t.division === name);
    const income = rows.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = rows.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { division: name, income, expense, balance: income - expense };
  });

  const spareparts = await listSpareparts();
  const totalStockUnits = spareparts.reduce((s, p) => s + p.stock, 0);
  const lowStockCount = spareparts.filter(isLowStock).length;

  return (
    <DashboardClient
      balance={balance}
      incomeNow={incomeNow}
      expenseNow={expenseNow}
      incomeChange={pctChange(incomeNow, sum("income", lastMonth))}
      expenseChange={pctChange(expenseNow, sum("expense", lastMonth))}
      chartData={chartData}
      divisionSummary={divisionSummary}
      transactions={trx}
      recent={trx.slice(0, 5)}
      isEmpty={trx.length === 0}
      totalStockUnits={totalStockUnits}
      sparepartsCount={spareparts.length}
      lowStockCount={lowStockCount}
    />
  );
}
