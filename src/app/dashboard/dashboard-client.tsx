"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  CalendarCheck2,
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
  transactions: Transaction[];
  recent: Transaction[];
  isEmpty: boolean;
  totalStockUnits: number;
  sparepartsCount: number;
  lowStockCount: number;
}

const MONTH_LABELS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const MONTH_LABELS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type TrendFilter = "1m" | "2m" | "3m" | "4m" | "5m" | "6m" | "1y" | "Q1" | "Q2" | "Q3" | "Q4";

export default function DashboardClient({
  balance,
  incomeNow,
  expenseNow,
  incomeChange,
  expenseChange,
  chartData: _defaultChartData,
  divisionSummary,
  transactions,
  recent,
  isEmpty,
  totalStockUnits,
  sparepartsCount,
  lowStockCount,
}: DashboardClientProps) {
  const { lang, t } = usePreferences();
  const d = t.dashboard;
  const monthLabels = lang === "en" ? MONTH_LABELS_EN : MONTH_LABELS_ID;

  const currentYear = new Date().getFullYear();
  const availableYears = useMemo(() => {
    const yrs = new Set<number>([currentYear]);
    transactions.forEach((tr) => {
      const y = Number(tr.date.slice(0, 4));
      if (y) yrs.add(y);
    });
    return Array.from(yrs).sort((a, b) => b - a);
  }, [transactions, currentYear]);

  const [trendYear, setTrendYear] = useState<number>(currentYear);
  const [trendFilter, setTrendFilter] = useState<TrendFilter>("6m");
  const [trackerYear, setTrackerYear] = useState<number>(currentYear);

  const filteredChartData = useMemo(() => {
    const sumMonth = (ym: string, type: "income" | "expense") =>
      transactions
        .filter((tr) => tr.type === type && tr.date.startsWith(ym))
        .reduce((s, tr) => s + tr.amount, 0);

    if (trendFilter === "1y") {
      return monthLabels.map((label, idx) => {
        const ym = `${trendYear}-${String(idx + 1).padStart(2, "0")}`;
        return {
          month: label,
          income: sumMonth(ym, "income"),
          expense: sumMonth(ym, "expense"),
        };
      });
    }

    if (trendFilter.startsWith("Q")) {
      const q = Number(trendFilter.slice(1));
      const startMonth = (q - 1) * 3 + 1;
      return [0, 1, 2].map((offset) => {
        const m = startMonth + offset;
        const ym = `${trendYear}-${String(m).padStart(2, "0")}`;
        return {
          month: monthLabels[m - 1],
          income: sumMonth(ym, "income"),
          expense: sumMonth(ym, "expense"),
        };
      });
    }

    const monthsCount = Number(trendFilter.replace("m", "")) || 6;
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
    const anchorMonth = trendYear === now.getFullYear() ? now.getMonth() : 11;
    return Array.from({ length: monthsCount }, (_, i) => {
      const dt = new Date(trendYear, anchorMonth - (monthsCount - 1 - i), 1);
      const ym = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
      return {
        month: monthLabels[dt.getMonth()],
        income: sumMonth(ym, "income"),
        expense: sumMonth(ym, "expense"),
      };
    });
  }, [transactions, trendFilter, trendYear, monthLabels]);

  const monthlyPayments = useMemo(() => {
    return monthLabels.map((label, idx) => {
      const ym = `${trackerYear}-${String(idx + 1).padStart(2, "0")}`;
      const rows = transactions.filter((tr) => tr.type === "income" && tr.date.startsWith(ym));
      const total = rows.reduce((s, tr) => s + tr.amount, 0);
      return { month: label, count: rows.length, total };
    });
  }, [transactions, trackerYear, monthLabels]);

  const maxMonthlyPayment = Math.max(...monthlyPayments.map((m) => m.total), 1);
  const totalYearlyPayments = monthlyPayments.reduce((s, m) => s + m.total, 0);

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
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-sm font-bold text-gray-800">
              {lang === "en" ? "Cashflow Trend" : "Tren Arus Kas"}
            </h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Filter tahun tren arus kas"
                value={trendYear}
                onChange={(e) => setTrendYear(Number(e.target.value))}
                className="border border-gray-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-skyterra-cyan/30"
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter tren arus kas"
                value={trendFilter}
                onChange={(e) => setTrendFilter(e.target.value as TrendFilter)}
                className="border border-gray-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-skyterra-cyan/30"
              >
                <option value="1m">{lang === "en" ? "1 Month" : "1 Bulan"}</option>
                <option value="2m">{lang === "en" ? "2 Months" : "2 Bulan"}</option>
                <option value="3m">{lang === "en" ? "3 Months" : "3 Bulan"}</option>
                <option value="4m">{lang === "en" ? "4 Months" : "4 Bulan"}</option>
                <option value="5m">{lang === "en" ? "5 Months" : "5 Bulan"}</option>
                <option value="6m">{lang === "en" ? "6 Months" : "6 Bulan"}</option>
                <option value="1y">{lang === "en" ? "1 Year (Jan–Dec)" : "1 Tahun (Jan–Des)"}</option>
                <option value="Q1">{lang === "en" ? "Quarter 1 (Jan–Mar)" : "Kuartal 1 (Jan–Mar)"}</option>
                <option value="Q2">{lang === "en" ? "Quarter 2 (Apr–Jun)" : "Kuartal 2 (Apr–Jun)"}</option>
                <option value="Q3">{lang === "en" ? "Quarter 3 (Jul–Sep)" : "Kuartal 3 (Jul–Sep)"}</option>
                <option value="Q4">{lang === "en" ? "Quarter 4 (Oct–Dec)" : "Kuartal 4 (Okt–Des)"}</option>
              </select>
              <div className="flex items-center gap-3">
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
          </div>
          <div className="h-72 relative">
            <CashflowChart data={filteredChartData} />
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

      {/* Tracker Pembayaran Bulanan */}
      <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="w-4 h-4 text-skyterra-cyan" />
            <h2 className="text-sm font-bold text-gray-800">
              {lang === "en" ? "Monthly Payment Tracker" : "Tracker Pembayaran Bulanan"}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500">
              {lang === "en" ? "Year Total:" : "Total Tahun:"}{" "}
              <strong className="text-emerald-600">{formatRupiah(totalYearlyPayments)}</strong>
            </span>
            <select
              aria-label="Tahun tracker pembayaran"
              value={trackerYear}
              onChange={(e) => setTrackerYear(Number(e.target.value))}
              className="border border-gray-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-skyterra-cyan/30"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {monthlyPayments.map((item) => {
            const pct = item.total > 0 ? Math.max(8, Math.round((item.total / maxMonthlyPayment) * 100)) : 0;
            return (
              <div
                key={item.month}
                className="p-3 rounded-xl bg-gray-50/80 border border-gray-200/60 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800">{item.month}</span>
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                      item.total > 0
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {item.count > 0
                      ? `${item.count}x`
                      : lang === "en"
                      ? "Empty"
                      : "Kosong"}
                  </span>
                </div>
                <p
                  className={`text-xs font-bold tabular-nums truncate ${
                    item.total > 0 ? "text-emerald-600" : "text-gray-400"
                  }`}
                >
                  {formatRupiah(item.total)}
                </p>
                <div className="h-1.5 w-full rounded-full bg-gray-200/70 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-skyterra-cyan transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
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
