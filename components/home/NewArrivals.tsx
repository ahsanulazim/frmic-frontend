import { getNewArrivalProducts } from "@/api/products";
import Link from "next/link";
import { Suspense } from "react";
import { LuArrowRight } from "react-icons/lu";
import ProductCard from "../layout/ProductCard";
import NewArrivalsSkeleton from "../skeleton/NewArrivalsSkeleton";

const NewArrivalsContent = async () => {
  const products = await getNewArrivalProducts(5);

  if (products.length === 0) {
    return null;
  }

  return (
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
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
};

const NewArrivals = () => {
  return (
    <Suspense fallback={<NewArrivalsSkeleton />}>
      <NewArrivalsContent />
    </Suspense>
  );
};

export default NewArrivals;
