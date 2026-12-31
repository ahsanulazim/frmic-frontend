"use client";

import Link from "next/link";
import {
  LuArrowUpRight,
  LuClock3,
  LuMessageSquare,
  LuTrendingUp,
  LuTruck,
  LuUsers,
  LuWallet,
} from "react-icons/lu";
import BdtAmount from "./BdtAmount";
import type { KpiMetric } from "./mockDashboardData";

interface KpiGridProps {
  metrics: KpiMetric[];
}

const KPI_ICONS: Record<KpiMetric["id"], React.ReactNode> = {
  sales: <LuTrendingUp className="w-4 h-4 text-brand-primary" />,
  revenue: <LuWallet className="w-4 h-4 text-brand-primary" />,
  customers: <LuUsers className="w-4 h-4 text-brand-primary" />,
  pending: <LuClock3 className="w-4 h-4 text-brand-primary" />,
  courier: <LuTruck className="w-4 h-4 text-brand-primary" />,
  sms: <LuMessageSquare className="w-4 h-4 text-brand-primary" />,
};

const KpiGrid = ({ metrics }: KpiGridProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 h-full">
      {metrics.map((item) => {
        const isBalanceCard = item.id === "courier" || item.id === "sms";
        return (
          <div
            key={item.id}
            className="bg-base-100 rounded-box p-3.5 border border-base-200 flex flex-col justify-between gap-2 transition-shadow hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-base-content/75">
                {item.title}
              </span>
              <div className="w-8 h-8 rounded-xl bg-brand-primary/10 flex items-center justify-center shrink-0">
                {KPI_ICONS[item.id]}
              </div>
            </div>

            <div className="text-xl xl:text-2xl font-bold tracking-tight text-base-content">
              {item.value.startsWith("৳") ? (
                <BdtAmount
                  amount={Number(item.value.replace(/[^0-9.]/g, ""))}
                />
              ) : (
                item.value
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-1 text-[11px] min-w-0">
                <span
                  className={
                    isBalanceCard
                      ? "text-brand-primary font-semibold"
                      : item.isPositive
                        ? "text-emerald-600 font-semibold"
                        : "text-amber-600 font-semibold"
                  }
                >
                  {!isBalanceCard && (item.isPositive ? "▲ " : "▼ ")}
                  {item.delta}
                </span>
                <span className="text-base-content/55 truncate">
                  {item.deltaLabel}
                </span>
              </div>

              <Link
                href={item.href}
                className="inline-flex items-center gap-0.5 text-[11px] font-medium text-base-content/70 hover:text-brand-primary transition-colors shrink-0"
              >
                Details
                <LuArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KpiGrid;
