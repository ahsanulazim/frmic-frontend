const ProductDetailsSkeleton = () => {
  return (
    <main className="bg-base-100" data-theme="light">
      <div className="max-w-360 mx-auto px-5 mt-22">
        <div className="skeleton h-5 w-64"></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-360 mx-auto p-5">
        <div className="space-y-3">
          <div className="skeleton w-full aspect-square rounded-xl"></div>
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton w-20 h-20 rounded-box"></div>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="skeleton h-6 w-24"></div>
          <div className="skeleton h-9 w-3/4"></div>
          <div className="skeleton h-8 w-36"></div>
          <div className="skeleton h-20 w-full"></div>
          <div className="skeleton h-10 w-56"></div>
          <div className="flex gap-3 pt-4">
            <div className="skeleton h-12 w-28 rounded-box"></div>
            <div className="skeleton h-12 flex-1 rounded-full"></div>
            <div className="skeleton h-12 flex-1 rounded-full"></div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ProductDetailsSkeleton;
