"use client";

import type { GlobalAttribute } from "@/api/attributes";
import type { ProductCategory } from "@/api/categories";
import PriceRangeSlider from "./PriceRangeSlider";

interface ShopFilterSidebarProps {
  showCategoryFilter: boolean;
  categories: ProductCategory[];
  selectedCategories: string[];
  onToggleCategory: (slug: string) => void;
  priceCeiling: number;
  minPrice: number;
  maxPrice: number;
  onPriceChange: (min: number, max: number) => void;
  attributes: GlobalAttribute[];
  selectedAttributes: Record<string, string[]>;
  onToggleAttribute: (attrName: string, termLabel: string) => void;
  selectedAvailability: string[];
  onToggleAvailability: (value: string) => void;
}

const ShopFilterSidebar = ({
  showCategoryFilter,
  categories,
  selectedCategories,
  onToggleCategory,
  priceCeiling,
  minPrice,
  maxPrice,
  onPriceChange,
  attributes,
  selectedAttributes,
  onToggleAttribute,
  selectedAvailability,
  onToggleAvailability,
}: ShopFilterSidebarProps) => {
  return (
    <div className="space-y-1">
      <div className="bg-base-100 p-5 rounded-box shadow-sm">
        <h2 className="text-base font-bold text-base-content">
          Filter Options
        </h2>
      </div>

      {/* Category Filter (only on /shop) */}
      {showCategoryFilter && categories.length > 0 && (
        <div className="border-b border-base-200 bg-base-100 p-5 rounded-box shadow-sm">
          <h3 className="text-sm font-semibold text-base-content mb-3">
            Category
          </h3>
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {categories.map((cat) => {
              const checked = selectedCategories.includes(cat.slug);
              return (
                <label
                  key={cat._id}
                  className="flex items-center gap-2.5 text-sm text-base-content/80 cursor-pointer hover:text-base-content"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCategory(cat.slug)}
                    className="checkbox checkbox-xs rounded"
                  />
                  <span className="flex-1 truncate">{cat.name}</span>
                  {typeof cat.productCount === "number" && (
                    <span className="text-xs text-base-content/45">
                      ({cat.productCount})
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Availability Filter */}
      <div className="bg-base-100 p-5 rounded-box shadow-sm">
        <h3 className="text-sm font-semibold text-base-content mb-3">
          Availability
        </h3>
        <div className="space-y-2">
          {[
            { label: "In Stock", value: "in_stock" },
            { label: "Out of Stock", value: "out_of_stock" },
          ].map((item) => {
            const checked = selectedAvailability.includes(item.value);
            return (
              <label
                key={item.value}
                className="flex items-center gap-2.5 text-sm text-base-content/80 cursor-pointer hover:text-base-content"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleAvailability(item.value)}
                  className="checkbox checkbox-xs rounded"
                />
                <span>{item.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Filter */}
      {priceCeiling > 0 && (
        <div className="border-b border-base-200 bg-base-100 p-5 rounded-box shadow-sm">
          <h3 className="text-sm font-semibold text-base-content mb-3">
            Price
          </h3>
          <PriceRangeSlider
            minLimit={0}
            maxLimit={priceCeiling}
            minValue={minPrice}
            maxValue={maxPrice}
            onChangeCommitted={onPriceChange}
          />
        </div>
      )}

      {/* Dynamic Global Attribute Filters */}
      {attributes.map((attr) => {
        if (!attr.terms || attr.terms.length === 0) return null;
        const selectedForAttr = selectedAttributes[attr.name] ?? [];

        return (
          <div
            key={attr._id}
            className="border-b border-base-200 bg-base-100 p-5 rounded-box shadow-sm"
          >
            <h3 className="text-sm font-semibold text-base-content mb-3">
              {attr.name}
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {attr.terms.map((term) => {
                const checked = selectedForAttr.includes(term.label);
                return (
                  <label
                    key={term._id || term.label}
                    className="flex items-center gap-2.5 text-sm text-base-content/80 cursor-pointer hover:text-base-content"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleAttribute(attr.name, term.label)}
                      className="checkbox checkbox-xs rounded"
                    />
                    {attr.type === "color" && term.colorHex && (
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-base-300 shrink-0"
                        style={{ backgroundColor: term.colorHex }}
                      />
                    )}
                    <span className="truncate">{term.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ShopFilterSidebar;
