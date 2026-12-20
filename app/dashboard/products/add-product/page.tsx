import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";
import ProductForm from "@/components/dashboard/products/form/ProductForm";

const AddProductPage = () => {
  return (
    <main className="space-y-6">
      <section className="flex items-center gap-4">
        <Link href="/dashboard/products">
          <button
            type="button"
            className="btn btn-md btn-square btn-ghost border border-base-300"
            aria-label="Back to product list"
          >
            <LuArrowLeft className="w-5 h-5" />
          </button>
        </Link>
        <div>
          <span className="text-xs opacity-70">Back to product list</span>
          <h1 className="text-2xl sm:text-3xl font-bold">Add New Product</h1>
        </div>
      </section>

      <ProductForm mode="create" />
    </main>
  );
};

export default AddProductPage;
