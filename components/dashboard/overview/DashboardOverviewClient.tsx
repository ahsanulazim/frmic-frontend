"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LuCalendar, LuRefreshCw } from "react-icons/lu";
import { getDashboardOverview } from "@/api/dashboard";
import { useSocket } from "@/context/SocketProvider";
import DailySalesHeatmapCard from "./DailySalesHeatmapCard";
import KpiGrid from "./KpiGrid";
import { DASHBOARD_DATA_BY_RANGE, type TimeRange } from "./mockDashboardData";
import ProfitOverviewCard from "./ProfitOverviewCard";
import RecentOrdersCard from "./RecentOrdersCard";
import SalesOverviewCard from "./SalesOverviewCard";
import SuccessRateCard from "./SuccessRateCard";

const TIME_RANGES: Array<{ value: TimeRange; label: string }> = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "6m", label: "6M" },
  { value: "1y", label: "1Y" },
];

const DashboardOverviewClient = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>("30d");
  const queryClient = useQueryClient();
  const { socket, isConnected } = useSocket();

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ["dashboard-overview", timeRange],
    queryFn: () => getDashboardOverview(timeRange),
    staleTime: 60_000,
  });

  useEffect(() => {
    if (!socket) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    const handleInvalidate = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        void queryClient.invalidateQueries({
          queryKey: ["dashboard-overview"],
        });
      }, 400);
    };

    socket.on("dashboard:invalidate", handleInvalidate);
    return () => {
      if (timer) clearTimeout(timer);
      socket.off("dashboard:invalidate", handleInvalidate);
    };
  }, [socket, queryClient]);

  const fallback = DASHBOARD_DATA_BY_RANGE[timeRange];
  const currentData = data ?? fallback;

  return (
    <main className="space-y-4">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-base-content">
            Dashboard Overview
          </h1>
          <p className="text-xs text-base-content/60">
            Store performance, order fulfillment, and traffic attribution
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            aria-label="Refresh dashboard data"
            className="btn btn-sm btn-circle bg-base-100 border border-base-200 text-base-content/70 hover:text-brand-primary"
          >
            <LuRefreshCw
              className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
          </button>

          <div className="inline-flex items-center gap-1.5 bg-base-100 border border-base-200 rounded-full p-1">
            <span className="pl-2.5 pr-1 text-xs text-base-content/60 inline-flex items-center gap-1">
              <LuCalendar className="w-3.5 h-3.5" />
              Range
            </span>
            {TIME_RANGES.map((item) => {
              const active = timeRange === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setTimeRange(item.value)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-brand-primary text-white"
                      : "text-base-content/70 hover:bg-base-200"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {isLoading && !data ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 xl:col-span-4 skeleton h-80 rounded-box" />
          <div className="lg:col-span-7 xl:col-span-5 skeleton h-80 rounded-box" />
          <div className="lg:col-span-12 xl:col-span-3 skeleton h-80 rounded-box" />
        </div>
      ) : (
        <>
          {/* Row 1: 2x3 KPIs | Revenue Bar Chart | Success Rate Gauge */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-5 xl:col-span-4">
              <KpiGrid metrics={currentData.kpis} />
            </div>
            <div className="lg:col-span-7 xl:col-span-5">
              <ProfitOverviewCard
                headline={currentData.profitHeadline}
                delta={currentData.profitDelta}
                series={currentData.profitSeries}
              />
            </div>
            <div className="lg:col-span-12 xl:col-span-3">
              <SuccessRateCard data={currentData.successRate} />
            </div>
          </section>

          {/* Row 2: Recent Orders Table | Traffic Sources & Top Products */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-7">
              <RecentOrdersCard orders={currentData.recentOrders} />
            </div>
            <div className="lg:col-span-5">
              <SalesOverviewCard
                trafficSources={currentData.trafficSources}
                topProducts={currentData.topProducts}
              />
            </div>
          </section>

          {/* Row 3: Daily Sales Calendar Heatmap */}
          <DailySalesHeatmapCard days={data?.heatmap} />
        </>
      )}
    </main>
  );
};

export default DashboardOverviewClient;
