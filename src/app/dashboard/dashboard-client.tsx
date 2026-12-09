"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  FileSpreadsheet,
  FileText,
  Package,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import type { Transaction } from "@/lib/mock-data";
import { usePreferences } from "@/components/preferences-provider";
import CashflowChart from "./cashflow-chart";

interface DashboardClientProps {
  balance: number;
  incomeNow: number;
  expenseNow: number;
  incomeChange: string | null;
  expenseChange: string | null;
  chartData: { month: string; income: number; expense: number }[];
  divisionSummary: { division: string; income: number; expense: number; balance: number }[];
  recent: Transaction[];
  isEmpty: boolean;
  totalStockUnits: number;
  sparepartsCount: number;
  lowStockCount: number;
}

export default function DashboardClient({
  balance,
  incomeNow,
  expenseNow,
  incomeChange,
  expenseChange,
  chartData,
  divisionSummary,
  recent,
  isEmpty,
  totalStockUnits,
  sparepartsCount,
  lowStockCount,
}: DashboardClientProps) {
  const { lang, t } = usePreferences();
  const d = t.dashboard;

  const secondaryKpis = [
    {
      title: d.monthlyIncome,
      value: incomeNow,
      change: incomeChange,
      good: true,
      icon: TrendingUp,
      color: "from-emerald-500 to-emerald-600",
    },
    {
      title: d.monthlyExpense,
      value: expenseNow,
      change: expenseChange,
      good: false,
      icon: TrendingDown,
      color: "from-rose-500 to-rose-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{d.title}</h1>
          <p className="text-sm text-gray-500 mt-1">{d.subtitle}</p>
        </div>
        <Link
          href="/dashboard/reports"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors shrink-0"
        >
          <FileText className="w-4 h-4 text-skyterra-cyan" />
          {d.reportBtn}
        </Link>
      </div>

      {isEmpty && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-dashed border-gray-300 bg-white p-5">
          <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5 text-gray-400" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-800">{d.emptyTitle}</p>
            <p className="text-sm text-gray-500">
              {d.emptyDesc}{" "}
              <Link href="/dashboard/cashflow" className="text-skyterra-cyan font-semibold hover:underline">
                {t.nav.cashflow}
              </Link>
              .
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Hero KPI: Total Saldo Kas */}
        <div className="bg-skyterra-navy text-white rounded-xl border border-skyterra-navy p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                {d.totalBalance}
              </p>
              <p className="text-2xl font-bold mt-2 tabular-nums">{formatRupiah(balance)}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-skyterra-cyan/20 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5 text-skyterra-cyan" />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">{d.allTrxNote}</p>
        </div>

        {/* Pemasukan & Pengeluaran Bulan Ini */}
        {secondaryKpis.map((card) => {
          const up = card.change?.startsWith("+");
          const positive = card.good ? up : !up;
          return (
            <div
              key={card.title}
              className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {card.title}
                  </p>
                  <p
                    className={`text-2xl font-bold mt-2 tabular-nums ${
                      isEmpty ? "text-gray-300" : "text-gray-900"
                    }`}
                  >
                    {formatRupiah(card.value)}
                  </p>
                </div>
                <div
                  className={`w-10 h-10 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center shrink-0`}
                >
                  <card.icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-3 text-xs">
                {card.change ? (
                  <>
                    {up ? (
                      <ArrowUpRight
                        className={`w-4 h-4 ${positive ? "text-emerald-500" : "text-rose-500"}`}
                      />
                    ) : (
                      <ArrowDownRight
                        className={`w-4 h-4 ${positive ? "text-emerald-500" : "text-rose-500"}`}
                      />
                    )}
                    <span
                      className={`font-semibold ${
                        positive ? "text-emerald-500" : "text-rose-500"
                      }`}
                    >
                      {card.change}
                    </span>
                    <span className="text-gray-400">{d.vsLastMonth}</span>
                  </>
                ) : (
                  <span className="text-gray-400">{d.noLastMonth}</span>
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
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {d.sparepartStock}
              </p>
              <p className="text-2xl font-bold text-gray-900 mt-2 tabular-nums">
                {totalStockUnits} {d.unit}
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-skyterra-cyan/10 flex items-center justify-center shrink-0">
              <Package className="w-5 h-5 text-skyterra-cyan" />
            </div>
          </div>
          <div className="mt-3 text-xs flex items-center gap-1.5">
            {lowStockCount > 0 ? (
              <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                <AlertTriangle className="w-3.5 h-3.5" />
                {lowStockCount} {d.lowItems} ({sparepartsCount} {d.itemTypes})
              </span>
            ) : (
              <span className="text-gray-400">
                {sparepartsCount} {d.itemTypes} · {d.stockSafe}
              </span>
            )}
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-800">{d.chartTitle}</h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-skyterra-cyan" />
                <span className="text-xs text-gray-500">{d.income}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="text-xs text-gray-500">{d.expense}</span>
              </div>
            </div>
          </div>
          <div className="h-72 relative">
            <CashflowChart data={chartData} />
            {isEmpty && (
              <p className="absolute inset-0 flex items-center justify-center text-sm text-gray-400">
                {d.noChartData}
              </p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm flex flex-col">
          <h2 className="text-sm font-bold text-gray-800 mb-4">{d.divisionTitle}</h2>
          <div className="space-y-3 flex-1">
            {divisionSummary.map((div) => (
              <div
                key={div.division}
                className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-200/60"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-800 truncate">
                    <Building2 className="w-3.5 h-3.5 text-skyterra-cyan shrink-0" />
                    {div.division}
                  </span>
                  <span className="text-xs font-bold text-gray-900 tabular-nums">
                    {formatRupiah(div.balance)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-gray-500">
                  <span>
                    {d.inShort}:{" "}
                    <strong className="text-emerald-600">{formatRupiah(div.income)}</strong>
                  </span>
                  <span>
                    {d.outShort}:{" "}
                    <strong className="text-rose-500">{formatRupiah(div.expense)}</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-gray-700">{d.recentTitle}</h2>
          <Link
            href="/dashboard/cashflow"
            className="text-xs font-semibold text-skyterra-cyan hover:underline"
          >
            {d.viewAll}
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="text-center text-sm text-gray-400 py-8">{d.noTrx}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="text-left py-3 px-3 font-semibold">{d.colDate}</th>
                  <th className="text-left py-3 px-3 font-semibold">{d.colDesc}</th>
                  <th className="text-left py-3 px-3 font-semibold">{d.colDiv}</th>
                  <th className="text-left py-3 px-3 font-semibold">{d.colCat}</th>
                  <th className="text-left py-3 px-3 font-semibold">{d.colType}</th>
                  <th className="text-right py-3 px-3 font-semibold">{d.colAmount}</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((tRow) => (
                  <tr key={tRow.id} className="border-b border-gray-50">
                    <td className="py-3 px-3 text-gray-500 whitespace-nowrap">
                      {new Date(tRow.date + "T00:00:00").toLocaleDateString(
                        lang === "en" ? "en-US" : "id-ID",
                        { day: "numeric", month: "short", year: "numeric" }
                      )}
                    </td>
                    <td className="py-3 px-3 text-gray-800 font-medium max-w-xs truncate">
                      {tRow.description}
                    </td>
                    <td className="py-3 px-3 text-gray-500 whitespace-nowrap">{tRow.division}</td>
                    <td className="py-3 px-3">
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full whitespace-nowrap">
                        {tRow.category}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          tRow.type === "income"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-rose-50 text-rose-500"
                        }`}
                      >
                        {tRow.type === "income" ? d.inShort : d.outShort}
                      </span>
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-semibold whitespace-nowrap ${
                        tRow.type === "income" ? "text-emerald-600" : "text-rose-500"
                      }`}
                    >
                      {tRow.type === "income" ? "+" : "-"}
                      {formatRupiah(tRow.amount)}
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
