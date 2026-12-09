"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Bell, CheckCircle2, Globe, Moon, Search, Sun } from "lucide-react";
import { ROLE_LABEL, type SessionUser } from "@/lib/roles";
import { usePreferences } from "@/components/preferences-provider";

export interface LowStockNotice {
  id: string;
  name: string;
  stock: number;
  minStock: number;
}

export default function Header({
  user,
  lowStockItems = [],
}: {
  user: SessionUser;
  lowStockItems?: LowStockNotice[];
}) {
  const router = useRouter();
  const { lang, theme, toggleLang, toggleTheme, t } = usePreferences();
  const [query, setQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/dashboard/cashflow?q=${encodeURIComponent(trimmed)}` : "/dashboard/cashflow"
    );
  };

  return (
    <header className="h-16 border-b border-gray-200 bg-white flex items-center justify-between px-6 sticky top-0 z-30">
      {/* Search */}
      <form
        onSubmit={handleSearch}
        className="flex items-center gap-3 bg-gray-50 rounded-lg px-3 py-2 w-full max-w-md focus-within:ring-2 focus-within:ring-skyterra-cyan/30"
      >
        <Search className="w-4 h-4 text-gray-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.header.searchPlaceholder}
          className="bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none w-full"
        />
      </form>

      {/* Right Section */}
      <div className="flex items-center gap-2.5 ml-4">
        {/* Language Toggle (ID / EN) */}
        <button
          type="button"
          onClick={toggleLang}
          title={t.header.toggleLang}
          aria-label={t.header.toggleLang}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <Globe className="w-3.5 h-3.5 text-skyterra-cyan" />
          <span>{lang.toUpperCase()}</span>
        </button>

        {/* Dark / Light Mode Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          title={t.header.toggleTheme}
          aria-label={t.header.toggleTheme}
          className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors"
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-gray-500" />
          )}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label={t.header.notifications}
            className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Bell className="w-5 h-5 text-gray-500" />
            {lowStockItems.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-gray-100 shadow-xl p-4 z-50">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  {t.header.notifications}
                </p>
                {lowStockItems.length > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600">
                    {lowStockItems.length} {t.header.lowStockCount}
                  </span>
                )}
              </div>

              {lowStockItems.length === 0 ? (
                <div className="flex items-center gap-2.5 text-xs text-emerald-700 bg-emerald-50 rounded-xl p-3">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{t.header.allStockSafe}</span>
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {lowStockItems.map((item) => (
                    <Link
                      key={item.id}
                      href="/dashboard/sparepart"
                      onClick={() => setNotifOpen(false)}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl bg-amber-50/70 hover:bg-amber-50 border border-amber-100 transition-colors"
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-gray-800 truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-amber-700">
                          {t.header.stockLeft} {item.stock} (min. {item.minStock})
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Role Badge */}
        <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider bg-skyterra-cyan/10 text-skyterra-cyan px-2.5 py-1 rounded-full">
          {ROLE_LABEL[user.role]}
        </span>

        {/* Profile */}
        <Link
          href="/dashboard/profile"
          title={t.header.viewProfile}
          className="flex items-center gap-3 pl-3 border-l border-gray-200 rounded-lg hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyterra-blue/30"
        >
          <div className="text-right hidden md:block">
            <p className="text-sm font-semibold text-gray-800">{user.name}</p>
            <p className="text-[11px] text-gray-400">{user.division}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-skyterra-cyan to-skyterra-blue flex items-center justify-center">
            <span className="text-xs font-semibold text-white">{initials}</span>
          </div>
        </Link>
      </div>
    </header>
  );
}
