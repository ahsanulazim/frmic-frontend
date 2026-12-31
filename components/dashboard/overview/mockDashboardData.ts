export type TimeRange = "7d" | "30d" | "6m" | "1y";

export interface KpiMetric {
  id: "sales" | "revenue" | "customers" | "pending" | "courier" | "sms";
  title: string;
  value: string;
  bdtAmount?: number;
  delta: string;
  deltaLabel: string;
  isPositive: boolean;
  href: string;
}

export interface ProfitOverviewPoint {
  label: string;
  fullLabel: string;
  orders: number;
  revenue: number;
}

export interface SuccessRateData {
  rate: number;
  label: string;
  salesNumber: number;
  salesDelta: string;
  totalRevenue: number;
  revenueDelta: string;
}

export type RecentOrderStatus =
  | "Delivered"
  | "Pending"
  | "In Progress"
  | "On the Way"
  | "Cancelled";

export interface RecentOrderItem {
  id: string;
  orderNumber: string;
  productName: string;
  productImage?: string;
  extraProducts: number;
  category: string;
  customer: string;
  date: string;
  payment: string;
  amount: number;
  status: RecentOrderStatus;
}

export interface TrafficSourceItem {
  id: "facebook" | "google" | "youtube" | "organic";
  name: string;
  visitors: number;
  orders: number;
  revenue: number;
  percentage: number;
  color: string;
}

export interface TopProductItem {
  id: string;
  name: string;
  image?: string;
  category: string;
  percent: number;
  earnings: number;
}

export interface HeatmapDay {
  date: string;
  orders: number;
  revenue: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface DashboardMockBundle {
  kpis: KpiMetric[];
  profitHeadline: number;
  profitDelta: string;
  profitSeries: ProfitOverviewPoint[];
  successRate: SuccessRateData;
  trafficSources: TrafficSourceItem[];
  topProducts: TopProductItem[];
  recentOrders: RecentOrderItem[];
}

export const formatBDTNumber = (amount: number, compact = false): string => {
  if (compact) {
    if (amount >= 1_000_000) {
      return `${(amount / 1_000_000).toFixed(2)}M`;
    }
    if (amount >= 1_000) {
      return `${(amount / 1_000).toFixed(1)}k`;
    }
  }
  return amount.toLocaleString("en-BD");
};

export const formatBDT = (amount: number, compact = false): string => {
  return `৳${formatBDTNumber(amount, compact)}`;
};

const RECENT_ORDERS: RecentOrderItem[] = [
  {
    id: "ord-10248",
    orderNumber: "#10248",
    productName: "Minimalist Botanical Frame Set",
    extraProducts: 3,
    category: "Framed Poster",
    customer: "Shakil Ahmed",
    date: "31 Dec 2026",
    payment: "Cash on Delivery",
    amount: 4250,
    status: "Delivered",
  },
  {
    id: "ord-10247",
    orderNumber: "#10247",
    productName: "Abstract Terracotta Canvas",
    extraProducts: 0,
    category: "Canvas Art",
    customer: "Nusrat Jahan",
    date: "31 Dec 2026",
    payment: "Cash on Delivery",
    amount: 2800,
    status: "Pending",
  },
  {
    id: "ord-10246",
    orderNumber: "#10246",
    productName: "Dhaka Heritage Typography Print",
    extraProducts: 1,
    category: "Framed Poster",
    customer: "Arafat Hossain",
    date: "30 Dec 2026",
    payment: "Cash on Delivery",
    amount: 3450,
    status: "On the Way",
  },
  {
    id: "ord-10245",
    orderNumber: "#10245",
    productName: "Walnut Wood Gallery Frame (A3)",
    extraProducts: 2,
    category: "Wall Decor",
    customer: "Tania Akter",
    date: "30 Dec 2026",
    payment: "Cash on Delivery",
    amount: 1950,
    status: "Cancelled",
  },
  {
    id: "ord-10244",
    orderNumber: "#10244",
    productName: "Monochrome Architecture Trio",
    extraProducts: 0,
    category: "Framed Poster",
    customer: "Mahmudul Hasan",
    date: "29 Dec 2026",
    payment: "Cash on Delivery",
    amount: 5100,
    status: "Delivered",
  },
  {
    id: "ord-10243",
    orderNumber: "#10243",
    productName: "Golden Horizon Acrylic Frame",
    extraProducts: 1,
    category: "Canvas Art",
    customer: "Farhana Islam",
    date: "29 Dec 2026",
    payment: "Cash on Delivery",
    amount: 3600,
    status: "In Progress",
  },
];

export const DASHBOARD_DATA_BY_RANGE: Record<TimeRange, DashboardMockBundle> = {
  "7d": {
    kpis: [
      {
        id: "sales",
        title: "Total Sales",
        value: "318",
        delta: "+4.8%",
        deltaLabel: "vs Last Week",
        isPositive: true,
        href: "/dashboard/orders",
      },
      {
        id: "revenue",
        title: "Total Revenue",
        value: formatBDT(462850),
        delta: "+6.2%",
        deltaLabel: "vs Last Week",
        isPositive: true,
        href: "/dashboard/orders",
      },
      {
        id: "customers",
        title: "Active Customers",
        value: "249",
        delta: "+2.4%",
        deltaLabel: "New Customers",
        isPositive: true,
        href: "/dashboard/users",
      },
      {
        id: "pending",
        title: "Pending Orders",
        value: "19",
        delta: "-3.1%",
        deltaLabel: "Needs Action",
        isPositive: false,
        href: "/dashboard/orders",
      },
      {
        id: "courier",
        title: "Courier Balance",
        value: formatBDT(14850),
        delta: "Steadfast",
        deltaLabel: "Current Wallet",
        isPositive: true,
        href: "/dashboard/courier",
      },
      {
        id: "sms",
        title: "SMS Balance",
        value: formatBDT(2420),
        delta: "4,840 SMS",
        deltaLabel: "Remaining",
        isPositive: true,
        href: "/dashboard/orders",
      },
    ],
    profitHeadline: 462850,
    profitDelta: "+6.2%",
    profitSeries: [
      { label: "Fri", fullLabel: "Friday, 25 Dec", orders: 42, revenue: 58400 },
      { label: "Sat", fullLabel: "Saturday, 26 Dec", orders: 56, revenue: 79200 },
      { label: "Sun", fullLabel: "Sunday, 27 Dec", orders: 38, revenue: 53100 },
      { label: "Mon", fullLabel: "Monday, 28 Dec", orders: 44, revenue: 64500 },
      { label: "Tue", fullLabel: "Tuesday, 29 Dec", orders: 51, revenue: 74900 },
      { label: "Wed", fullLabel: "Wednesday, 30 Dec", orders: 49, revenue: 71250 },
      { label: "Thu", fullLabel: "Thursday, 31 Dec", orders: 38, revenue: 61500 },
    ],
    successRate: {
      rate: 84.5,
      label: "Delivery Success",
      salesNumber: 269,
      salesDelta: "+5.1%",
      totalRevenue: 391400,
      revenueDelta: "+6.4%",
    },
    trafficSources: [
      {
        id: "facebook",
        name: "Facebook",
        visitors: 4820,
        orders: 142,
        revenue: 204500,
        percentage: 44.2,
        color: "#7b1f12",
      },
      {
        id: "google",
        name: "Google",
        visitors: 2640,
        orders: 84,
        revenue: 121800,
        percentage: 24.2,
        color: "#c89b6d",
      },
      {
        id: "youtube",
        name: "YouTube",
        visitors: 1890,
        orders: 51,
        revenue: 75400,
        percentage: 17.3,
        color: "#2563eb",
      },
      {
        id: "organic",
        name: "Organic",
        visitors: 1560,
        orders: 41,
        revenue: 61150,
        percentage: 14.3,
        color: "#16a34a",
      },
    ],
    topProducts: [
      {
        id: "p1",
        name: "Minimalist Botanical Frame Set",
        category: "Framed Poster",
        percent: 38,
        earnings: 175800,
      },
      {
        id: "p2",
        name: "Abstract Terracotta Canvas",
        category: "Canvas Art",
        percent: 34,
        earnings: 157300,
      },
      {
        id: "p3",
        name: "Walnut Wood Gallery Frame (A3)",
        category: "Wall Decor",
        percent: 28,
        earnings: 129750,
      },
    ],
    recentOrders: RECENT_ORDERS,
  },
  "30d": {
    kpis: [
      {
        id: "sales",
        title: "Total Sales",
        value: "1,284",
        delta: "+8.4%",
        deltaLabel: "vs Last Month",
        isPositive: true,
        href: "/dashboard/orders",
      },
      {
        id: "revenue",
        title: "Total Revenue",
        value: formatBDT(1845600),
        delta: "+9.1%",
        deltaLabel: "vs Last Month",
        isPositive: true,
        href: "/dashboard/orders",
      },
      {
        id: "customers",
        title: "Active Customers",
        value: "864",
        delta: "+5.2%",
        deltaLabel: "New Customers",
        isPositive: true,
        href: "/dashboard/users",
      },
      {
        id: "pending",
        title: "Pending Orders",
        value: "42",
        delta: "-2.4%",
        deltaLabel: "Needs Action",
        isPositive: false,
        href: "/dashboard/orders",
      },
      {
        id: "courier",
        title: "Courier Balance",
        value: formatBDT(14850),
        delta: "Steadfast",
        deltaLabel: "Current Wallet",
        isPositive: true,
        href: "/dashboard/courier",
      },
      {
        id: "sms",
        title: "SMS Balance",
        value: formatBDT(2420),
        delta: "4,840 SMS",
        deltaLabel: "Remaining",
        isPositive: true,
        href: "/dashboard/orders",
      },
    ],
    profitHeadline: 1845600,
    profitDelta: "+9.1%",
    profitSeries: [
      { label: "W1", fullLabel: "Week 1 (01–07 Dec)", orders: 280, revenue: 398000 },
      { label: "W2", fullLabel: "Week 2 (08–14 Dec)", orders: 315, revenue: 452000 },
      { label: "W3", fullLabel: "Week 3 (15–21 Dec)", orders: 360, revenue: 521000 },
      { label: "W4", fullLabel: "Week 4 (22–31 Dec)", orders: 329, revenue: 474600 },
    ],
    successRate: {
      rate: 82.8,
      label: "Delivery Success",
      salesNumber: 1063,
      salesDelta: "+4.2%",
      totalRevenue: 1528000,
      revenueDelta: "+5.7%",
    },
    trafficSources: [
      {
        id: "facebook",
        name: "Facebook",
        visitors: 19400,
        orders: 562,
        revenue: 812000,
        percentage: 42.8,
        color: "#7b1f12",
      },
      {
        id: "google",
        name: "Google",
        visitors: 11200,
        orders: 334,
        revenue: 486000,
        percentage: 24.7,
        color: "#c89b6d",
      },
      {
        id: "youtube",
        name: "YouTube",
        visitors: 7900,
        orders: 215,
        revenue: 309000,
        percentage: 17.4,
        color: "#2563eb",
      },
      {
        id: "organic",
        name: "Organic",
        visitors: 6850,
        orders: 173,
        revenue: 238600,
        percentage: 15.1,
        color: "#16a34a",
      },
    ],
    topProducts: [
      {
        id: "p1",
        name: "Minimalist Botanical Frame Set",
        category: "Framed Poster",
        percent: 40,
        earnings: 738240,
      },
      {
        id: "p2",
        name: "Abstract Terracotta Canvas",
        category: "Canvas Art",
        percent: 35,
        earnings: 645960,
      },
      {
        id: "p3",
        name: "Walnut Wood Gallery Frame (A3)",
        category: "Wall Decor",
        percent: 25,
        earnings: 461400,
      },
    ],
    recentOrders: RECENT_ORDERS,
  },
  "6m": {
    kpis: [
      {
        id: "sales",
        title: "Total Sales",
        value: "7,420",
        delta: "+12.3%",
        deltaLabel: "vs Prev 6M",
        isPositive: true,
        href: "/dashboard/orders",
      },
      {
        id: "revenue",
        title: "Total Revenue",
        value: formatBDT(10642000),
        delta: "+14.6%",
        deltaLabel: "vs Prev 6M",
        isPositive: true,
        href: "/dashboard/orders",
      },
      {
        id: "customers",
        title: "Active Customers",
        value: "4,263",
        delta: "+7.8%",
        deltaLabel: "New Customers",
        isPositive: true,
        href: "/dashboard/users",
      },
      {
        id: "pending",
        title: "Pending Orders",
        value: "42",
        delta: "-1.5%",
        deltaLabel: "Needs Action",
        isPositive: false,
        href: "/dashboard/orders",
      },
      {
        id: "courier",
        title: "Courier Balance",
        value: formatBDT(14850),
        delta: "Steadfast",
        deltaLabel: "Current Wallet",
        isPositive: true,
        href: "/dashboard/courier",
      },
      {
        id: "sms",
        title: "SMS Balance",
        value: formatBDT(2420),
        delta: "4,840 SMS",
        deltaLabel: "Remaining",
        isPositive: true,
        href: "/dashboard/orders",
      },
    ],
    profitHeadline: 10642000,
    profitDelta: "+14.6%",
    profitSeries: [
      { label: "Jul", fullLabel: "July 2026", orders: 940, revenue: 1320000 },
      { label: "Aug", fullLabel: "August 2026", orders: 1120, revenue: 1580000 },
      { label: "Sep", fullLabel: "September 2026", orders: 1480, revenue: 2140000 },
      { label: "Oct", fullLabel: "October 2026", orders: 1290, revenue: 1840000 },
      { label: "Nov", fullLabel: "November 2026", orders: 1306, revenue: 1916400 },
      { label: "Dec", fullLabel: "December 2026", orders: 1284, revenue: 1845600 },
    ],
    successRate: {
      rate: 81.2,
      label: "Delivery Success",
      salesNumber: 6025,
      salesDelta: "+6.8%",
      totalRevenue: 8641300,
      revenueDelta: "+8.4%",
    },
    trafficSources: [
      {
        id: "facebook",
        name: "Facebook",
        visitors: 112400,
        orders: 3120,
        revenue: 4480000,
        percentage: 41.5,
        color: "#7b1f12",
      },
      {
        id: "google",
        name: "Google",
        visitors: 71800,
        orders: 1980,
        revenue: 2860000,
        percentage: 26.5,
        color: "#c89b6d",
      },
      {
        id: "youtube",
        name: "YouTube",
        visitors: 46100,
        orders: 1240,
        revenue: 1790000,
        percentage: 17.0,
        color: "#2563eb",
      },
      {
        id: "organic",
        name: "Organic",
        visitors: 40700,
        orders: 1080,
        revenue: 1512000,
        percentage: 15.0,
        color: "#16a34a",
      },
    ],
    topProducts: [
      {
        id: "p1",
        name: "Minimalist Botanical Frame Set",
        category: "Framed Poster",
        percent: 42,
        earnings: 4469640,
      },
      {
        id: "p2",
        name: "Abstract Terracotta Canvas",
        category: "Canvas Art",
        percent: 33,
        earnings: 3511860,
      },
      {
        id: "p3",
        name: "Walnut Wood Gallery Frame (A3)",
        category: "Wall Decor",
        percent: 25,
        earnings: 2660500,
      },
    ],
    recentOrders: RECENT_ORDERS,
  },
  "1y": {
    kpis: [
      {
        id: "sales",
        title: "Total Sales",
        value: "12,485",
        delta: "+18.2%",
        deltaLabel: "vs Last Year",
        isPositive: true,
        href: "/dashboard/orders",
      },
      {
        id: "revenue",
        title: "Total Revenue",
        value: formatBDT(17984500),
        delta: "+21.4%",
        deltaLabel: "vs Last Year",
        isPositive: true,
        href: "/dashboard/orders",
      },
      {
        id: "customers",
        title: "Active Customers",
        value: "6,840",
        delta: "+11.6%",
        deltaLabel: "New Customers",
        isPositive: true,
        href: "/dashboard/users",
      },
      {
        id: "pending",
        title: "Pending Orders",
        value: "42",
        delta: "-0.8%",
        deltaLabel: "Needs Action",
        isPositive: false,
        href: "/dashboard/orders",
      },
      {
        id: "courier",
        title: "Courier Balance",
        value: formatBDT(14850),
        delta: "Steadfast",
        deltaLabel: "Current Wallet",
        isPositive: true,
        href: "/dashboard/courier",
      },
      {
        id: "sms",
        title: "SMS Balance",
        value: formatBDT(2420),
        delta: "4,840 SMS",
        deltaLabel: "Remaining",
        isPositive: true,
        href: "/dashboard/orders",
      },
    ],
    profitHeadline: 17984500,
    profitDelta: "+21.4%",
    profitSeries: [
      { label: "May", fullLabel: "May 2026", orders: 820, revenue: 1180000 },
      { label: "Jun", fullLabel: "June 2026", orders: 960, revenue: 1380000 },
      { label: "Jul", fullLabel: "July 2026", orders: 940, revenue: 1320000 },
      { label: "Aug", fullLabel: "August 2026", orders: 1120, revenue: 1580000 },
      { label: "Sep", fullLabel: "September 2026", orders: 1480, revenue: 2140000 },
      { label: "Oct", fullLabel: "October 2026", orders: 1290, revenue: 1840000 },
      { label: "Nov", fullLabel: "November 2026", orders: 1306, revenue: 1916400 },
      { label: "Dec", fullLabel: "December 2026", orders: 1284, revenue: 1845600 },
    ],
    successRate: {
      rate: 83.4,
      label: "Delivery Success",
      salesNumber: 10412,
      salesDelta: "+9.3%",
      totalRevenue: 14999000,
      revenueDelta: "+11.8%",
    },
    trafficSources: [
      {
        id: "facebook",
        name: "Facebook",
        visitors: 214500,
        orders: 5240,
        revenue: 7540000,
        percentage: 40.8,
        color: "#7b1f12",
      },
      {
        id: "google",
        name: "Google",
        visitors: 148200,
        orders: 3520,
        revenue: 5080000,
        percentage: 28.2,
        color: "#c89b6d",
      },
      {
        id: "youtube",
        name: "YouTube",
        visitors: 111400,
        orders: 2180,
        revenue: 3140000,
        percentage: 21.2,
        color: "#2563eb",
      },
      {
        id: "organic",
        name: "Organic",
        visitors: 51900,
        orders: 1545,
        revenue: 2224500,
        percentage: 9.8,
        color: "#16a34a",
      },
    ],
    topProducts: [
      {
        id: "p1",
        name: "Minimalist Botanical Frame Set",
        category: "Framed Poster",
        percent: 40,
        earnings: 7193800,
      },
      {
        id: "p2",
        name: "Abstract Terracotta Canvas",
        category: "Canvas Art",
        percent: 35,
        earnings: 6294575,
      },
      {
        id: "p3",
        name: "Walnut Wood Gallery Frame (A3)",
        category: "Wall Decor",
        percent: 25,
        earnings: 4496125,
      },
    ],
    recentOrders: RECENT_ORDERS,
  },
};

/**
 * Deterministic 16-week (112-day) daily sales calendar heatmap ending 2026-12-31.
 */
export const generateDailySalesHeatmap = (): HeatmapDay[] => {
  const days: HeatmapDay[] = [];
  const endDate = new Date("2026-12-31T00:00:00");
  const totalDays = 112; // 16 weeks * 7 days

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(endDate);
    d.setDate(endDate.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const dayOfWeek = d.getDay(); // 0=Sun..6=Sat

    // Deterministic pseudo-random pattern with Fri/Sat spikes (Bangladesh weekend)
    const seed = (d.getDate() * 17 + (d.getMonth() + 1) * 31 + i * 7) % 100;
    const weekendBoost = dayOfWeek === 5 || dayOfWeek === 6 ? 18 : 0;
    const score = seed + weekendBoost;

    let level: 0 | 1 | 2 | 3 | 4 = 1;
    if (score < 14) level = 0;
    else if (score < 40) level = 1;
    else if (score < 68) level = 2;
    else if (score < 92) level = 3;
    else level = 4;

    const orders =
      level === 0
        ? 0
        : level * 12 + (seed % 9);
    const revenue = orders * (1350 + (seed % 4) * 120);

    days.push({
      date: iso,
      orders,
      revenue,
      level,
    });
  }

  return days;
};
