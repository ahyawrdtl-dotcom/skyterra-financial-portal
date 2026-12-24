"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Package,
  Calculator,
  FileText,
  Settings,
  LogOut,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  UserCircle,
  Scale,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { canAccess, type Role } from "@/lib/roles";
import { logoutAction } from "@/lib/auth-actions";
import { usePreferences } from "@/components/preferences-provider";

export default function Sidebar({ role }: { role: Role }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [collapsed, setCollapsed] = useState(false);
  const [taxExpanded, setTaxExpanded] = useState(pathname.startsWith("/dashboard/tax"));
  const { t } = usePreferences();
  const activeTaxTab = searchParams.get("tab") === "simulasi" ? "simulasi" : "rekap";

  const menuItems = [
    {
      label: t.nav.mainMenu,
      items: [
        { name: t.nav.dashboard, href: "/dashboard", icon: LayoutDashboard },
        { name: t.nav.cashflow, href: "/dashboard/cashflow", icon: ArrowLeftRight },
        { name: t.nav.sparepart, href: "/dashboard/sparepart", icon: Package },
      ],
    },
    {
      label: t.nav.calcReports,
      items: [
        { name: t.nav.tax, href: "/dashboard/tax", icon: Calculator },
        { name: t.nav.reports, href: "/dashboard/reports", icon: FileText },
      ],
    },
    {
      label: t.nav.system,
      items: [
        { name: t.nav.profile, href: "/dashboard/profile", icon: UserCircle },
        { name: t.nav.settings, href: "/dashboard/settings", icon: Settings },
      ],
    },
  ];

  return (
    <aside
      className={cn(
        "h-screen sticky top-0 flex flex-col bg-skyterra-dark border-r border-white/10 text-white transition-all duration-300",
        collapsed ? "w-[72px]" : "w-[260px]"
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-white/10">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-skyterra-cyan to-skyterra-blue flex items-center justify-center shrink-0">
          <Globe className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-bold tracking-wide leading-none">
              TERRAFLOW
            </p>
            <p className="text-[10px] text-gray-400 tracking-widest">
              PT SKYTERRA NUSANTARA
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {menuItems
          .map((group) => ({
            ...group,
            items: group.items.filter((item) => canAccess(role, item.href)),
          }))
          .filter((group) => group.items.length > 0)
          .map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest px-3 mb-2">
                {group.label}
              </p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const isTaxItem = item.href === "/dashboard/tax";
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" &&
                    pathname.startsWith(item.href));

                if (isTaxItem && !collapsed) {
                  return (
                    <li key={item.href}>
                      <button
                        type="button"
                        onClick={() => setTaxExpanded((prev) => !prev)}
                        className={cn(
                          "w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                          isActive
                            ? "bg-skyterra-cyan/15 text-skyterra-cyan"
                            : "text-gray-400 hover:text-white hover:bg-white/5"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <item.icon
                            className={cn(
                              "w-5 h-5 shrink-0",
                              isActive ? "text-skyterra-cyan" : "text-gray-500"
                            )}
                          />
                          <span>{item.name}</span>
                        </span>
                        <ChevronDown
                          className={cn(
                            "w-4 h-4 transition-transform duration-200",
                            taxExpanded ? "rotate-180" : ""
                          )}
                        />
                      </button>

                      {taxExpanded && (
                        <ul className="mt-1 ml-4 pl-3 border-l border-white/10 space-y-1">
                          <li>
                            <Link
                              href="/dashboard/tax?tab=rekap"
                              className={cn(
                                "flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors",
                                isActive && activeTaxTab === "rekap"
                                  ? "text-skyterra-cyan bg-skyterra-cyan/10"
                                  : "text-gray-400 hover:text-white hover:bg-white/5"
                              )}
                            >
                              <Scale className="w-3.5 h-3.5 shrink-0" />
                              <span>{t.pages.taxTabRecap}</span>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/dashboard/tax?tab=simulasi"
                              className={cn(
                                "flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors",
                                isActive && activeTaxTab === "simulasi"
                                  ? "text-skyterra-cyan bg-skyterra-cyan/10"
                                  : "text-gray-400 hover:text-white hover:bg-white/5"
                              )}
                            >
                              <Calculator className="w-3.5 h-3.5 shrink-0" />
                              <span>{t.pages.taxTabSim}</span>
                            </Link>
                          </li>
                        </ul>
                      )}
                    </li>
                  );
                }

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                        isActive
                          ? "bg-skyterra-cyan/15 text-skyterra-cyan"
                          : "text-gray-400 hover:text-white hover:bg-white/5"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "w-5 h-5 shrink-0",
                          isActive ? "text-skyterra-cyan" : "text-gray-500"
                        )}
                      />
                      {!collapsed && <span>{item.name}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 px-3 py-3 space-y-1">
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200 w-full"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span>{t.nav.logout}</span>}
          </button>
        </form>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-skyterra-surface border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
      >
        {collapsed ? (
          <ChevronRight className="w-3.5 h-3.5" />
        ) : (
          <ChevronLeft className="w-3.5 h-3.5" />
        )}
      </button>
    </aside>
  );
}
