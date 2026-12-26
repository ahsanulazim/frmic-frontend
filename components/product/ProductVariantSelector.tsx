"use client";

import type { DashboardProduct } from "@/api/products";
import Image from "next/image";

interface ProductVariantSelectorProps {
  variantOptions: DashboardProduct["variantOptions"];
  selectedOptions: Record<string, string>;
  onOptionSelect: (optionName: string, value: string) => void;
}

const ProductVariantSelector = ({
  variantOptions,
  selectedOptions,
  onOptionSelect,
}: ProductVariantSelectorProps) => {
  if (!variantOptions?.length) return null;

  return (
    <div className="space-y-4 pt-2">
      {variantOptions.map((option) => {
        const selectedVal = selectedOptions[option.name];
        const terms =
          option.terms && option.terms.length > 0
            ? option.terms
            : option.values.map((v) => ({
                label: v,
                colorHex: "",
                imageUrl: "",
              }));

        return (
          <div key={option.name}>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-base">{option.name}</h2>
              {selectedVal && (
                <span className="text-sm text-base-content/70">
                  : {selectedVal}
                </span>
              )}
            </div>

            {option.type === "color" ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                {terms.map((term) => {
                  const isSelected = selectedVal === term.label;
                  return (
                    <button
                      key={term.label}
                      type="button"
                      onClick={() => onOptionSelect(option.name, term.label)}
                      title={term.label}
                      aria-label={`${option.name}: ${term.label}`}
                      className={`w-8 h-8 rounded-full border transition-all cursor-pointer ${
                        isSelected
                          ? "ring-2 ring-brand-primary ring-offset-2 ring-offset-base-100 scale-105"
                          : "ring-1 ring-base-300 hover:scale-105"
                      }`}
                      style={{
                        backgroundColor: term.colorHex || "#d4d4d8",
                      }}
                    />
                  );
                })}
              </div>
            ) : option.type === "image" ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                {terms.map((term) => {
                  const isSelected = selectedVal === term.label;
                  return (
                    <button
                      key={term.label}
                      type="button"
                      onClick={() => onOptionSelect(option.name, term.label)}
                      title={term.label}
                      className={`rounded-box overflow-hidden border-2 transition-all cursor-pointer ${
                        isSelected
                          ? "border-brand-primary ring-1 ring-brand-primary"
                          : "border-base-300 opacity-80 hover:opacity-100"
                      }`}
                    >
                      {term.imageUrl ? (
                        <Image
                          src={term.imageUrl}
                          alt={term.label}
                          width={44}
                          height={44}
                          unoptimized
                          className="w-11 h-11 object-cover"
                        />
                      ) : (
                        <span className="px-3 py-1.5 text-xs font-medium block">
                          {term.label}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {terms.map((term) => {
                  const isSelected = selectedVal === term.label;
                  return (
                    <button
                      key={term.label}
                      type="button"
                      onClick={() => onOptionSelect(option.name, term.label)}
                      className={`btn btn-sm ${
                        isSelected ? "btn-brand-primary" : ""
                      }`}
                    >
                      {term.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ProductVariantSelector;
