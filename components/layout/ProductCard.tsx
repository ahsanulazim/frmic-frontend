import Image from "next/image";
import Link from "next/link";
import { LuHeart, LuShoppingBag } from "react-icons/lu";

const ProductCard = () => {
  return (
    <div className="card max-lg:card-sm bg-base-100 overflow-hidden">
      <Link href="/shop/category/product" className="relative">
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
      </Link>
      <div className="card-body">
        <Link href="/shop/category/product">
          <h2 className="card-title text-sm line-clamp-2">
            Lorem ipsum dolor sit amet conse ctetur adipisicing elit.
          </h2>
        </Link>
        <div className="space-x-3">
          <span className="text-lg font-bold font-inter-tight text-brand-primary">
            <span className="font-hind-siliguri">৳</span>1000
          </span>
          <span className="font-inter-tight line-through opacity-70">
            <span className="font-hind-siliguri">৳</span>1200
          </span>
        </div>
        <div className="card-actions">
          <Link href="/shop/category/product" className="w-full">
            <button className="btn btn-brand-primary w-full">
              <LuShoppingBag /> Buy Now
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
