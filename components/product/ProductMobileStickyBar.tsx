"use client";

interface ProductMobileStickyBarProps {
  effectivePrice: number;
  isOutOfStock: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

const ProductMobileStickyBar = ({
  effectivePrice,
  isOutOfStock,
  onAddToCart,
  onBuyNow,
}: ProductMobileStickyBarProps) => {
  return (
    <section>
      <div className="lg:hidden fixed bottom-16 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-zinc-200 px-4 py-2.5 shadow-2xl flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-[11px] text-zinc-400 uppercase font-medium">
            Price
          </span>
          <span className="font-bold text-xl min-[390px]:text-2xl text-brand-primary">
            <span className="font-hind-siliguri">৳</span>
            {effectivePrice}
          </span>
        </div>
        <div className="gap-2 flex items-center">
          <button
            type="button"
            onClick={onAddToCart}
            disabled={isOutOfStock}
            className="btn max-[390px]:btn-sm btn-brand-primary rounded-full disabled:opacity-50"
          >
            Add to Cart
          </button>
          <button
            type="button"
            onClick={onBuyNow}
            disabled={isOutOfStock}
            className="btn max-[390px]:btn-sm btn-brand-secondary rounded-full disabled:opacity-50"
          >
            Buy Now
          </button>
        </div>
      </div>
    </section>
  );
};

export default ProductMobileStickyBar;
