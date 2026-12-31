"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import {
  LuArrowUpRight,
  LuCheckCheck,
  LuEllipsis,
  LuWallet,
} from "react-icons/lu";
import BdtAmount from "./BdtAmount";
import type { SuccessRateData } from "./mockDashboardData";

interface SuccessRateCardProps {
  data: SuccessRateData;
}

const TOTAL_SEGMENTS = 14;

const SuccessRateCard = ({ data }: SuccessRateCardProps) => {
  const filledSegments = Math.round((data.rate / 100) * TOTAL_SEGMENTS);
  const segments = Array.from({ length: TOTAL_SEGMENTS }, (_, idx) => ({
    name: `seg-${idx}`,
    value: 1,
    active: idx < filledSegments,
  }));

  return (
    <div className="bg-base-100 rounded-box p-5 border border-base-200 flex flex-col justify-between gap-4 h-full">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-base-content">
          Success Rate
        </h2>
        <button
          type="button"
          aria-label="Success rate options"
          className="btn btn-ghost btn-xs btn-circle text-base-content/60"
        >
          <LuEllipsis className="w-4 h-4" />
        </button>
      </div>

      <div className="relative flex flex-col items-center justify-center pt-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-base-200/80 text-xs font-semibold text-base-content mb-1">
          <span className="w-2 h-2 rounded-full bg-brand-primary inline-block" />
          {data.rate.toFixed(1)}%
        </div>

        <div className="w-full h-36 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={segments}
                dataKey="value"
                cx="50%"
                cy="88%"
                startAngle={180}
                endAngle={0}
                innerRadius={64}
                outerRadius={92}
                paddingAngle={4}
                cornerRadius={6}
                stroke="none"
                isAnimationActive={false}
              >
                {segments.map((seg) => (
                  <Cell
                    key={seg.name}
                    fill={seg.active ? "#7b1f12" : "#e7dfd6"}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute inset-x-0 bottom-2 flex flex-col items-center pointer-events-none">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-base-content">
              {data.rate.toFixed(1)}%
            </span>
            <span className="text-xs text-base-content/60">{data.label}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-base-200/60 rounded-2xl p-3 space-y-2">
          <div className="w-7 h-7 rounded-lg bg-base-100 flex items-center justify-center text-brand-primary">
            <LuCheckCheck className="w-4 h-4" />
          </div>
          <div className="text-xs text-base-content/65">Delivered Orders</div>
          <div className="flex items-center justify-between gap-1 flex-wrap">
            <span className="text-base font-bold text-base-content">
              {data.salesNumber.toLocaleString("en-BD")}
            </span>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700">
              {data.salesDelta}
              <LuArrowUpRight className="w-2.5 h-2.5" />
            </span>
          </div>
        </div>

        <div className="bg-base-200/60 rounded-2xl p-3 space-y-2">
          <div className="w-7 h-7 rounded-lg bg-base-100 flex items-center justify-center text-brand-primary">
            <LuWallet className="w-4 h-4" />
          </div>
          <div className="text-xs text-base-content/65">Delivered Rev.</div>
          <div className="flex items-center justify-between gap-1 flex-wrap">
            <span className="text-base font-bold text-base-content">
              <BdtAmount amount={data.totalRevenue} compact />
            </span>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-brand-secondary/30 text-brand-primary">
              {data.revenueDelta}
              <LuArrowUpRight className="w-2.5 h-2.5" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessRateCard;
