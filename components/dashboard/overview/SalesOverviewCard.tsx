"use client";

import { useState } from "react";
import { LuEllipsis, LuFrame } from "react-icons/lu";
import BdtAmount from "./BdtAmount";
import {
  formatBDT,
  type TopProductItem,
  type TrafficSourceItem,
} from "./mockDashboardData";

interface SalesOverviewCardProps {
  trafficSources: TrafficSourceItem[];
  topProducts: TopProductItem[];
}

const TOTAL_PILLS = 36;

const SalesOverviewCard = ({
  trafficSources,
  topProducts,
}: SalesOverviewCardProps) => {
  const [hoveredSource, setHoveredSource] = useState<TrafficSourceItem | null>(
    null,
  );
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Build proportional vertical pill segments matching the 4 traffic sources
  const pills: TrafficSourceItem[] = [];
  trafficSources.forEach((src, idx) => {
    const count =
      idx === trafficSources.length - 1
        ? Math.max(1, TOTAL_PILLS - pills.length)
        : Math.max(1, Math.round((src.percentage / 100) * TOTAL_PILLS));
    for (let i = 0; i < count && pills.length < TOTAL_PILLS; i++) {
      pills.push(src);
    }
  });

  return (
    <div className="bg-base-100 rounded-box p-5 border border-base-200 flex flex-col justify-between gap-5 h-full">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-base-content">
              Traffic & Sales Overview
            </h2>
            <p className="text-[11px] text-base-content/55">
              Visitor attribution & top products
            </p>
          </div>
          <button
            type="button"
            aria-label="Traffic overview options"
            className="btn btn-ghost btn-xs btn-circle text-base-content/60"
          >
            <LuEllipsis className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Traffic Sources: Facebook, Google, YouTube, Organic */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          {trafficSources.map((src) => (
            <div
              key={src.id}
              onMouseEnter={() => setHoveredSource(src)}
              onMouseLeave={() => setHoveredSource(null)}
              className="cursor-default"
            >
              <div className="flex items-center gap-1.5 text-xs text-base-content/70">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: src.color }}
                />
                <span className="truncate">{src.name}</span>
              </div>
              <div className="text-lg font-bold text-base-content mt-0.5">
                {src.percentage.toFixed(1)}%
              </div>
              <div className="text-[11px] text-base-content/55">
                {src.visitors.toLocaleString("en-BD")} visits
              </div>
            </div>
          ))}
        </div>

        {/* Segmented pill bar */}
        <div className="mt-3.5 space-y-1.5">
          <div className="flex items-center gap-1 h-7">
            {pills.map((src, idx) => (
              <div
                key={`${src.id}-${idx}`}
                onMouseEnter={() => setHoveredSource(src)}
                onMouseLeave={() => setHoveredSource(null)}
                title={`${src.name}: ${src.visitors.toLocaleString("en-BD")} visitors · ${src.orders} orders (${formatBDT(src.revenue)})`}
                className="flex-1 h-full rounded-[3px] transition-opacity"
                style={{
                  backgroundColor: src.color,
                  opacity:
                    hoveredSource && hoveredSource.id !== src.id ? 0.35 : 0.85,
                }}
              />
            ))}
          </div>

          <div className="h-4 text-[11px] text-base-content/65">
            {hoveredSource ? (
              <span>
                <strong className="text-base-content">
                  {hoveredSource.name}:
                </strong>{" "}
                {hoveredSource.visitors.toLocaleString("en-BD")} visitors ·{" "}
                {hoveredSource.orders} orders ·{" "}
                <BdtAmount amount={hoveredSource.revenue} />
              </span>
            ) : (
              <span>Hover any source segment to inspect orders & revenue</span>
            )}
          </div>
        </div>
      </div>

      {/* Top Selling Products */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-12 text-xs font-medium text-base-content/60 pb-1.5 border-b border-base-200">
          <div className="col-span-7">Product Name</div>
          <div className="col-span-2 text-center">Share</div>
          <div className="col-span-3 text-right">Earnings</div>
        </div>

        <div className="space-y-2.5">
          {topProducts.map((product) => (
            <div
              key={product.id}
              className="grid grid-cols-12 items-center gap-2 text-xs"
            >
              <div className="col-span-7 flex items-center gap-2.5 min-w-0">
                {product.image && !failedImages[product.id] ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [product.id]: true,
                      }))
                    }
                    className="w-8 h-8 rounded-lg object-cover shrink-0 bg-base-200"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-brand-secondary/20 text-brand-primary flex items-center justify-center shrink-0">
                    <LuFrame className="w-4 h-4" />
                  </div>
                )}
                <span className="font-medium text-base-content truncate">
                  {product.name}
                </span>
              </div>
              <div className="col-span-2 text-center font-medium text-base-content/75">
                {product.percent}%
              </div>
              <div className="col-span-3 text-right font-semibold text-base-content whitespace-nowrap">
                <BdtAmount amount={product.earnings} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SalesOverviewCard;
