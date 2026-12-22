"use client";

import { useEffect, useState } from "react";

interface PriceRangeSliderProps {
  minLimit?: number;
  maxLimit: number;
  minValue: number;
  maxValue: number;
  onChangeCommitted: (min: number, max: number) => void;
}

const PriceRangeSlider = ({
  minLimit = 0,
  maxLimit,
  minValue,
  maxValue,
  onChangeCommitted,
}: PriceRangeSliderProps) => {
  const safeMaxLimit = Math.max(maxLimit, minLimit + 1);
  const [localMin, setLocalMin] = useState(minValue);
  const [localMax, setLocalMax] = useState(maxValue);

  useEffect(() => {
    setLocalMin(minValue);
    setLocalMax(maxValue);
  }, [minValue, maxValue]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localMin !== minValue || localMax !== maxValue) {
        onChangeCommitted(localMin, localMax);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [localMin, localMax, minValue, maxValue, onChangeCommitted]);

  const minPercent = Math.min(
    100,
    Math.max(0, ((localMin - minLimit) / (safeMaxLimit - minLimit)) * 100),
  );
  const maxPercent = Math.min(
    100,
    Math.max(0, ((localMax - minLimit) / (safeMaxLimit - minLimit)) * 100),
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-medium text-base-content/80">
        <span>
          <span className="font-hind-siliguri">৳</span>
          {localMin.toLocaleString()} -{" "}
          <span className="font-hind-siliguri">৳</span>
          {localMax.toLocaleString()}
        </span>
      </div>

      <div className="relative h-6 flex items-center select-none">
        {/* Track background */}
        <div className="absolute w-full h-1.5 rounded-full bg-base-300" />
        {/* Active range fill */}
        <div
          className="absolute h-1.5 rounded-full bg-brand-primary"
          style={{
            left: `${minPercent}%`,
            width: `${Math.max(0, maxPercent - minPercent)}%`,
          }}
        />

        {/* Min range input */}
        <input
          type="range"
          min={minLimit}
          max={safeMaxLimit}
          value={localMin}
          aria-label="Minimum price"
          onChange={(e) => {
            const val = Math.min(Number(e.target.value), localMax);
            setLocalMin(val);
          }}
          className="pointer-events-none absolute w-full appearance-none bg-transparent z-20
            [&::-webkit-slider-thumb]:pointer-events-auto
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:h-4
            [&::-webkit-slider-thumb]:w-4
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-brand-primary
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:border-white
            [&::-webkit-slider-thumb]:shadow
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-moz-range-thumb]:pointer-events-auto
            [&::-moz-range-thumb]:h-4
            [&::-moz-range-thumb]:w-4
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-brand-primary
            [&::-moz-range-thumb]:border-2
            [&::-moz-range-thumb]:border-white
            [&::-moz-range-thumb]:shadow
            [&::-moz-range-thumb]:cursor-pointer"
        />

        {/* Max range input */}
        <input
          type="range"
          min={minLimit}
          max={safeMaxLimit}
          value={localMax}
          aria-label="Maximum price"
          onChange={(e) => {
            const val = Math.max(Number(e.target.value), localMin);
            setLocalMax(val);
          }}
          className="pointer-events-none absolute w-full appearance-none bg-transparent z-30
            [&::-webkit-slider-thumb]:pointer-events-auto
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:h-4
            [&::-webkit-slider-thumb]:w-4
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-brand-primary
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:border-white
            [&::-webkit-slider-thumb]:shadow
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-moz-range-thumb]:pointer-events-auto
            [&::-moz-range-thumb]:h-4
            [&::-moz-range-thumb]:w-4
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-brand-primary
            [&::-moz-range-thumb]:border-2
            [&::-moz-range-thumb]:border-white
            [&::-moz-range-thumb]:shadow
            [&::-moz-range-thumb]:cursor-pointer"
        />
      </div>
    </div>
  );
};

export default PriceRangeSlider;
