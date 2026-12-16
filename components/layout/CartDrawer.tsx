import { LuShoppingBag } from "react-icons/lu";

const CartDrawer = () => {
  return (
    <div className="drawer-side">
      <label
        htmlFor="my-drawer-1"
        aria-label="close sidebar"
        className="drawer-overlay"
      ></label>
      <div className="menu bg-base-200 min-h-full w-80 p-0">
        <header className="p-4 bg-brand-primary text-white font-bold">
          <h2>
            <LuShoppingBag className="inline size-5" /> Shopping Cart
          </h2>
        </header>
        <ul className="menu w-full p-4">
          {/* Sidebar content here */}
          <li>
            <a>Sidebar Item 1</a>
          </li>
          <li>
            <a>Sidebar Item 2</a>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default CartDrawer;
