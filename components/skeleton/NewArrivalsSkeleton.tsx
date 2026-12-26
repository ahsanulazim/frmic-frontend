import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

const NewArrivalsSkeleton = () => (
  <div className="max-w-360 mx-auto p-5">
    <div className="flex justify-between items-center gap-5">
      <div>
        <h2 className="text-xl sm:text-3xl font-bold text-brand-primary">
          New Arrivals
        </h2>
        <p className="text-[10px] sm:text-sm opacity-70 text-balance">
          Fresh frames just landed
        </p>
      </div>
      <Link href="/frames" className="btn max-sm:btn-sm btn-ghost">
        View All Products <LuArrowRight />
      </Link>
    </div>
    <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-5 mt-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="card max-lg:card-sm bg-base-100 overflow-hidden"
        >
          <div className="skeleton aspect-square w-full rounded-none" />
          <div className="card-body">
            <div className="skeleton h-4 w-4/5" />
            <div className="skeleton h-4 w-3/5" />
            <div className="skeleton h-6 w-24 mt-1" />
            <div className="skeleton h-10 w-full mt-2" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default NewArrivalsSkeleton;
