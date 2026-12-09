import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Building2, FileSpreadsheet, FileText, Package, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import { divisions } from "@/lib/mock-data";
import { getCurrentUser } from "@/lib/session";
import { isLowStock, listSpareparts } from "@/lib/inventory";
import { listTransactions } from "@/lib/transactions";
import CashflowChart from "./cashflow-chart";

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

  const kpis = [
    { title: "Total Saldo Kas", value: balance, change: null as string | null, good: true, icon: Wallet, color: "from-skyterra-cyan to-skyterra-blue", note: "dari semua transaksi" },
    { title: "Pemasukan Bulan Ini", value: incomeNow, change: pctChange(incomeNow, sum("income", lastMonth)), good: true, icon: TrendingUp, color: "from-emerald-500 to-emerald-600", note: "vs bulan lalu" },
    { title: "Pengeluaran Bulan Ini", value: expenseNow, change: pctChange(expenseNow, sum("expense", lastMonth)), good: false, icon: TrendingDown, color: "from-rose-500 to-rose-600", note: "vs bulan lalu" },
  ];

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

  const recent = trx.slice(0, 5);
  const isEmpty = trx.length === 0;

  const spareparts = await listSpareparts();
  const totalStockUnits = spareparts.reduce((s, p) => s + p.stock, 0);
  const lowStockParts = spareparts.filter(isLowStock);

  const secondaryKpis = kpis.slice(1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ringkasan Keuangan</h1>
          <p className="text-sm text-gray-500 mt-1">Arus kas, performa divisi, dan status inventaris PT SkyTerra Nusantara</p>
        </div>
        <Link
          href="/dashboard/reports"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors shrink-0"
        >
          <FileText className="w-4 h-4 text-skyterra-cyan" />
          Laporan PDF
        </Link>
      </div>

      {isEmpty && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-dashed border-gray-300 bg-white p-5">
          <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5 text-gray-400" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-800">Belum ada data transaksi</p>
            <p className="text-sm text-gray-500">
              Ringkasan dan grafik akan terisi otomatis setelah transaksi ditambahkan melalui menu{" "}
              <Link href="/dashboard/cashflow" className="text-skyterra-cyan font-semibold hover:underline">
                Arus Kas
              </Link>.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Hero KPI: Total Saldo Kas */}
        <div className="bg-skyterra-navy text-white rounded-xl border border-skyterra-navy p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-gray-300 uppercase tracking-wider">Total Saldo Kas</p>
              <p className="text-2xl font-bold mt-2 tabular-nums">{formatRupiah(balance)}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-skyterra-cyan/20 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5 text-skyterra-cyan" />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">Akumulasi seluruh transaksi</p>
        </div>

        {/* Pemasukan & Pengeluaran Bulan Ini */}
        {secondaryKpis.map((card) => {
          const up = card.change?.startsWith("+");
          const positive = card.good ? up : !up;
          return (
            <div key={card.title} className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{card.title}</p>
                  <p className={`text-2xl font-bold mt-2 tabular-nums ${isEmpty ? "text-gray-300" : "text-gray-900"}`}>{formatRupiah(card.value)}</p>
                </div>
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center shrink-0`}>
                  <card.icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-3 text-xs">
                {card.change ? (
                  <>
                    {up ? <ArrowUpRight className={`w-4 h-4 ${positive ? "text-emerald-500" : "text-rose-500"}`} /> : <ArrowDownRight className={`w-4 h-4 ${positive ? "text-emerald-500" : "text-rose-500"}`} />}
                    <span className={`font-semibold ${positive ? "text-emerald-500" : "text-rose-500"}`}>{card.change}</span>
                    <span className="text-gray-400">{card.note}</span>
                  </>
                ) : (
                  <span className="text-gray-400">Belum ada data bulan lalu</span>
                )}
              </div>
            </div>
          );
        })}

        {/* Ringkasan Inventaris Sparepart */}
        <Link
          href="/dashboard/sparepart"
          className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm hover:border-skyterra-cyan/50 transition-colors flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Stok Sparepart</p>
              <p className="text-2xl font-bold text-gray-900 mt-2 tabular-nums">{totalStockUnits} unit</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-skyterra-cyan/10 flex items-center justify-center shrink-0">
              <Package className="w-5 h-5 text-skyterra-cyan" />
            </div>
          </div>
          <div className="mt-3 text-xs flex items-center gap-1.5">
            {lowStockParts.length > 0 ? (
              <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                <AlertTriangle className="w-3.5 h-3.5" />
                {lowStockParts.length} barang menipis ({spareparts.length} jenis)
              </span>
            ) : (
              <span className="text-gray-400">{spareparts.length} jenis barang · Stok aman</span>
            )}
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-800">Tren Arus Kas (6 Bulan Terakhir)</h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-skyterra-cyan" />
                <span className="text-xs text-gray-500">Pemasukan</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="text-xs text-gray-500">Pengeluaran</span>
              </div>
            </div>
          </div>
          <div className="h-72 relative">
            <CashflowChart data={chartData} />
            {isEmpty && (
              <p className="absolute inset-0 flex items-center justify-center text-sm text-gray-400">Belum ada data untuk ditampilkan</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm flex flex-col">
          <h2 className="text-sm font-bold text-gray-800 mb-4">Kas Per Divisi</h2>
          <div className="space-y-3 flex-1">
            {divisionSummary.map((div) => (
              <div key={div.division} className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-200/60">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-800 truncate">
                    <Building2 className="w-3.5 h-3.5 text-skyterra-cyan shrink-0" />
                    {div.division}
                  </span>
                  <span className="text-xs font-bold text-gray-900 tabular-nums">{formatRupiah(div.balance)}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-gray-500">
                  <span>Masuk: <strong className="text-emerald-600">{formatRupiah(div.income)}</strong></span>
                  <span>Keluar: <strong className="text-rose-500">{formatRupiah(div.expense)}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-gray-700">Transaksi Terbaru</h2>
          <Link href="/dashboard/cashflow" className="text-xs font-semibold text-skyterra-cyan hover:underline">
            Lihat Semua →
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="text-center text-sm text-gray-400 py-8">Belum ada transaksi.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="text-left py-3 px-3 font-semibold">Tanggal</th>
                  <th className="text-left py-3 px-3 font-semibold">Keterangan</th>
                  <th className="text-left py-3 px-3 font-semibold">Divisi</th>
                  <th className="text-left py-3 px-3 font-semibold">Kategori</th>
                  <th className="text-left py-3 px-3 font-semibold">Jenis</th>
                  <th className="text-right py-3 px-3 font-semibold">Jumlah</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((t) => (
                  <tr key={t.id} className="border-b border-gray-50">
                    <td className="py-3 px-3 text-gray-500 whitespace-nowrap">
                      {new Date(t.date + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="py-3 px-3 text-gray-800 font-medium max-w-xs truncate">{t.description}</td>
                    <td className="py-3 px-3 text-gray-500 whitespace-nowrap">{t.division}</td>
                    <td className="py-3 px-3">
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full whitespace-nowrap">{t.category}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${t.type === "income" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"}`}>
                        {t.type === "income" ? "Masuk" : "Keluar"}
                      </span>
                    </td>
                    <td className={`py-3 px-3 text-right font-semibold whitespace-nowrap ${t.type === "income" ? "text-emerald-600" : "text-rose-500"}`}>
                      {t.type === "income" ? "+" : "-"}
                      {formatRupiah(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
