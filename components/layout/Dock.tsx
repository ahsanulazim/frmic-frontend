import { LuHouse, LuShoppingBag, LuUser } from "react-icons/lu";

const Dock = () => {
  return (
    <div className="dock sticky bottom-0 bg-brand-primary">
      <button>
        <LuHouse className="size-[1.2em]" />
      </button>

      <button className="">
        <LuShoppingBag className="size-[1.2em]" />
      </button>

      <button>
        <LuUser className="size-[1.2em]" />
      </button>
    </div>
  );
};

export default Dock;
