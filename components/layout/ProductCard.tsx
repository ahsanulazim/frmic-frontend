import Image from "next/image";
import { LuHeart, LuShoppingBag } from "react-icons/lu";

const ProductCard = () => {
  return (
    <div className="card max-lg:card-sm bg-base-100">
      <figure className="relative">
        <div className="badge badge-sm absolute top-2 left-2 bg-brand-primary border-brand-primary text-white">
          Save $500
        </div>
        <Image
          width={600}
          height={600}
          className="aspect-square object-cover w-full"
          src="/product/Botanical-Art.png"
          alt="Shoes"
        />
      </figure>
      <div className="card-body">
        <h2 className="card-title text-sm line-clamp-2">
          Lorem ipsum dolor sit amet conse ctetur adipisicing elit.
        </h2>
        <p className="text-lg font-bold font-inter-tight text-brand-primary">
          <span className="font-hind-siliguri">৳</span>1000
        </p>
        <div className="card-actions justify-end">
          <button className="btn btn-brand-primary w-full">
            <LuShoppingBag /> Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
