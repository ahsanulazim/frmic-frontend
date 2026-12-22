const CheckoutSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
    <div className="lg:col-span-8 space-y-5">
      <div className="skeleton h-7 w-44" />
      <div className="skeleton h-12 w-full rounded-full" />
      <div className="skeleton h-12 w-full rounded-full" />
      <div className="skeleton h-12 w-full rounded-full" />
      <div className="skeleton h-12 w-full rounded-full" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="skeleton h-12 w-full rounded-full" />
        <div className="skeleton h-12 w-full rounded-full" />
      </div>
      <div className="skeleton h-12 w-full rounded-full" />
    </div>
    <div className="lg:col-span-4">
      <div className="rounded-2xl border border-base-300 bg-base-100 p-6 space-y-4">
        <div className="skeleton h-6 w-36" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-12 w-full rounded-full mt-4" />
      </div>
    </div>
  </div>
);

export default CheckoutSkeleton;
