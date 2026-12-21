import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";
import EditProductView from "@/components/dashboard/products/EditProductView";

interface EditProductPageProps {
  params: Promise<{ "edit-product": string }>;
}

export const instant = false;

const EditProductPage = async ({ params }: EditProductPageProps) => {
  const { "edit-product": productId } = await params;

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
          <h1 className="text-2xl sm:text-3xl font-bold">Edit Product</h1>
        </div>
      </section>

      <EditProductView productId={productId} />
    </main>
  );
};

export default EditProductPage;
