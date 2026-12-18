import { LuArrowRight } from "react-icons/lu";
import ProductCard from "../layout/ProductCard";

const GamingPosters = () => {
  return (
    <div className="max-w-360 mx-auto p-5">
      <div className="flex justify-between items-center gap-5">
        <div>
          <h2 className="text-xl sm:text-3xl font-bold text-brand-primary">
            Gaming Posters
          </h2>
          <p className="text-[10px] sm:text-sm opacity-70 text-balance">
            Frames loved by every gamer!
          </p>
        </div>
        <button className="btn max-sm:btn-sm btn-ghost">
          View All Products <LuArrowRight />
        </button>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-5 mt-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <ProductCard key={i} />
        ))}
      </div>
    </div>
  );
};

export default GamingPosters;
