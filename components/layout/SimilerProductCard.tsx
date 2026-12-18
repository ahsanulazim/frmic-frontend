import Image from "next/image";
import Link from "next/link";

const SimilerProductCard = () => {
  return (
    <li className="list-row">
      <Link href="/category/product">
        <Image
          width={100}
          height={100}
          className="aspect-square object-cover"
          src="/product/Botanical-Art.png"
          alt="Shoes"
        />
      </Link>
      <div>
        <Link
          href="/category/product"
          className="link link-hover hover:text-brand-primary"
        >
          <h2 className="card-title text-sm line-clamp-3">
            Lorem ipsum dolor sit amet conse ctetur adipisicing elit.
          </h2>
        </Link>
        <div className="space-x-3">
          <span className="font-bold text-lg text-brand-primary">
            <span className="font-hind-siliguri">৳</span>1000
          </span>
          <span className="opacity-70 line-through">
            <span className="font-hind-siliguri">৳</span> 1200
          </span>
        </div>
      </div>
    </li>
  );
};

export default SimilerProductCard;
