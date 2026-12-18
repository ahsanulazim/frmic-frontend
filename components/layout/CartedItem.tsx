import Image from "next/image";
import { LuTrash2, LuX } from "react-icons/lu";

const CartedItem = () => {
  return (
    <li className="list-row">
      <div className="p-0">
        <Image
          width={60}
          height={60}
          className="aspect-square object-cover"
          src="/product/Botanical-Art.png"
          alt="Shoes"
        />
      </div>
      <div className="p-0 grid-cols-1">
        <div>
          <h2 className="card-title text-sm line-clamp-2">
            Lorem ipsum dolor sit amet conse ctetur adipisicing elit.
          </h2>
        </div>
        <div className="flex items-center gap-1">
          <span className="font-bold">
            <span className="font-hind-siliguri">৳</span>1000
          </span>

          <LuX />

          <span>
            1 = <span className="font-hind-siliguri">৳</span>1000
          </span>
        </div>
      </div>
      <div>
        <button className="btn btn-xs btn-square btn-error">
          <LuTrash2 />
        </button>
      </div>
    </li>
  );
};

export default CartedItem;
