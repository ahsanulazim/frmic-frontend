"use client";

import { useMemo, useState } from "react";
import { LuCalendarDays } from "react-icons/lu";
import BdtAmount from "./BdtAmount";
import {
  formatBDT,
  generateDailySalesHeatmap,
  type HeatmapDay,
} from "./mockDashboardData";

const LEVEL_COLORS: Record<HeatmapDay["level"], string> = {
  0: "bg-base-200/80",
  1: "bg-brand-secondary/35",
  2: "bg-brand-secondary/75",
  3: "bg-brand-primary/65",
  4: "bg-brand-primary",
};

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface DailySalesHeatmapCardProps {
  days?: HeatmapDay[];
}

const DailySalesHeatmapCard = ({ days: propDays }: DailySalesHeatmapCardProps) => {
  const days = useMemo(
    () => (propDays && propDays.length > 0 ? propDays : generateDailySalesHeatmap()),
    [propDays],
  );
  const [hoveredDay, setHoveredDay] = useState<HeatmapDay | null>(null);

  // Group into 16 columns (weeks), each with 7 rows (Sun..Sat)
  const weeks = useMemo(() => {
    const cols: HeatmapDay[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      cols.push(days.slice(i, i + 7));
    }
    return cols;
  }, [days]);

  const totalOrders = useMemo(
    () => days.reduce((sum, d) => sum + d.orders, 0),
    [days],
  );
  const totalRevenue = useMemo(
    () => days.reduce((sum, d) => sum + d.revenue, 0),
    [days],
  );

  return (
    <section className="bg-base-100 rounded-box p-5 border border-base-200 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0 mt-0.5">
            <LuCalendarDays className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-base-content">
              Daily Sales Calendar Heatmap
            </h2>
            <p className="text-xs text-base-content/60">
              Last 16 weeks daily order intensity ·{" "}
              <span className="font-semibold text-base-content">
                {totalOrders.toLocaleString("en-BD")} orders
              </span>{" "}
              (<BdtAmount amount={totalRevenue} />)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-base-content/60">
          <span>Less</span>
          <div className="flex items-center gap-1">
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span
                key={lvl}
                className={`w-3.5 h-3.5 rounded-[4px] ${LEVEL_COLORS[lvl]}`}
              />
            ))}
          </div>
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex items-start gap-2 min-w-full">
          {/* Day labels */}
          <div className="grid grid-rows-7 gap-1.5 pt-5 pr-1 text-[10px] text-base-content/55 shrink-0">
            {DAY_LABELS.map((label, idx) => (
              <div key={label} className="h-4 flex items-center">
                {idx % 2 === 1 ? label : ""}
              </div>
            ))}
          </div>

          {/* Weeks grid */}
          <div className="flex-1 grid grid-cols-16 gap-1.5 min-w-[540px]">
            {weeks.map((week, wIdx) => {
              const firstDay = week[0];
              const monthLabel =
                firstDay && new Date(firstDay.date).getDate() <= 7
                  ? new Date(firstDay.date).toLocaleString("en-US", {
                      month: "short",
                    })
                  : "";

              return (
                <div key={wIdx} className="space-y-1.5">
                  <div className="h-3.5 text-[10px] text-base-content/55 font-medium">
                    {monthLabel}
                  </div>
                  <div className="grid grid-rows-7 gap-1.5">
                    {week.map((day) => (
                      <button
                        key={day.date}
                        type="button"
                        onMouseEnter={() => setHoveredDay(day)}
                        onFocus={() => setHoveredDay(day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        aria-label={`${day.date}: ${day.orders} orders, ${formatBDT(day.revenue)}`}
                        className={`h-4 w-full rounded-[4px] transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 ${LEVEL_COLORS[day.level]}`}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-base-content/65 pt-1 border-t border-base-200/70 min-h-[24px]">
        {hoveredDay ? (
          <span>
            <strong className="text-base-content">{hoveredDay.date}</strong>:{" "}
            {hoveredDay.orders} orders ·{" "}
            <strong className="text-brand-primary">
              <BdtAmount amount={hoveredDay.revenue} />
            </strong>
          </span>
        ) : (
          <span>Hover or focus any day cell to view daily orders & BDT revenue</span>
        )}
      </div>
    </section>
  );
};

export default DailySalesHeatmapCard;
