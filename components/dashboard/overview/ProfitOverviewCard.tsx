"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { LuArrowUpRight, LuEllipsis } from "react-icons/lu";
import BdtAmount, { BdtSymbol } from "./BdtAmount";
import type { ProfitOverviewPoint } from "./mockDashboardData";

interface ProfitOverviewCardProps {
  headline: number;
  delta: string;
  series: ProfitOverviewPoint[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ProfitOverviewPoint }>;
}

const ProfitTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;

  return (
    <div className="bg-base-100 border border-base-200 rounded-xl px-3.5 py-2.5 shadow-lg text-xs space-y-1.5">
      <div className="font-semibold text-base-content">{point.fullLabel}</div>
      <div className="flex items-center justify-between gap-4 text-base-content/75">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-brand-secondary inline-block" />
          Total Orders
        </span>
        <span className="font-semibold text-base-content">
          {point.orders.toLocaleString("en-BD")}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-base-content/75">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-brand-primary inline-block" />
          Total Revenue
        </span>
        <span className="font-semibold text-base-content">
          <BdtAmount amount={point.revenue} />
        </span>
      </div>
    </div>
  );
};

const ProfitOverviewCard = ({
  headline,
  delta,
  series,
}: ProfitOverviewCardProps) => {
  const peakIndex = series.reduce(
    (bestIdx, item, idx, arr) =>
      item.revenue > arr[bestIdx].revenue ? idx : bestIdx,
    0,
  );
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const highlightedIndex = activeIndex ?? peakIndex;

  return (
    <div className="bg-base-100 rounded-box p-5 border border-base-200 flex flex-col justify-between gap-4 h-full">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-base-content">
            Total Revenue Overview
          </h2>
          <div className="flex items-center flex-wrap gap-2.5 mt-2">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-base-content">
              <BdtAmount amount={headline} />
            </span>
            <span className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-secondary/25 text-brand-primary">
              {delta}
              <LuArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>

        <button
          type="button"
          aria-label="Revenue chart options"
          className="btn btn-ghost btn-xs btn-circle text-base-content/60"
        >
          <LuEllipsis className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-end gap-4 text-xs text-base-content/70">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-secondary inline-block" />
          Total Orders
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-primary inline-block" />
          Total Revenue (<BdtSymbol />)
        </span>
      </div>

      <div className="w-full h-52 min-h-[208px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={series}
            margin={{ top: 8, right: 6, left: -12, bottom: 0 }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="rgba(120, 113, 108, 0.18)"
            />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "currentColor", opacity: 0.6 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "currentColor", opacity: 0.55 }}
              tickFormatter={(val: number) =>
                val >= 1_000_000
                  ? `${(val / 1_000_000).toFixed(1)}M`
                  : val >= 1_000
                    ? `${Math.round(val / 1_000)}k`
                    : `${val}`
              }
            />
            <Tooltip
              cursor={{ fill: "rgba(123, 31, 18, 0.05)", radius: 10 }}
              content={<ProfitTooltip />}
            />
            <Bar
              dataKey="revenue"
              radius={[8, 8, 4, 4]}
              maxBarSize={42}
              onMouseEnter={(_data, index: number) => setActiveIndex(index)}
            >
              {series.map((entry, idx) => (
                <Cell
                  key={entry.label}
                  fill={idx === highlightedIndex ? "#7b1f12" : "#e7dfd6"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ProfitOverviewCard;
