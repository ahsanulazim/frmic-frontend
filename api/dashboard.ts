import { api } from "@/axios/axios";
import type {
  HeatmapDay,
  KpiMetric,
  ProfitOverviewPoint,
  RecentOrderItem,
  SuccessRateData,
  TimeRange,
  TopProductItem,
  TrafficSourceItem,
} from "@/components/dashboard/overview/mockDashboardData";

export interface DashboardOverviewResponse {
  range: TimeRange;
  trafficSourceProvider: "ga4" | "first_party";
  ga4Configured: boolean;
  kpis: KpiMetric[];
  profitHeadline: number;
  profitDelta: string;
  profitSeries: ProfitOverviewPoint[];
  successRate: SuccessRateData;
  trafficSources: TrafficSourceItem[];
  topProducts: TopProductItem[];
  recentOrders: RecentOrderItem[];
  heatmap: HeatmapDay[];
}

export const getDashboardOverview = async (
  range: TimeRange,
): Promise<DashboardOverviewResponse> => {
  const { data } = await api.get<DashboardOverviewResponse>(
    "/api/dashboard/overview",
    { params: { range } },
  );
  return data;
};
