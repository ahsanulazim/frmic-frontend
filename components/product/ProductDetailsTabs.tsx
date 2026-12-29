import type { DashboardProduct } from "@/api/products";
import { useMemo } from "react";
import ProductReviews from "./ProductReviews";

interface ProductDetailsTabsProps {
  productId: string;
  description?: string;
  specifications?: DashboardProduct["specifications"];
}

const sanitizeHtml = (html: string): string => {
  if (!html) return "";
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
};

const ProductDetailsTabs = ({
  productId,
  description,
  specifications,
}: ProductDetailsTabsProps) => {
  const cleanDescriptionHtml = useMemo(
    () => sanitizeHtml(description || ""),
    [description],
  );

  return (
    <div className="tabs max-xs:tabs-sm tabs-lg tabs-border">
      <input
        type="radio"
        name="product_detail_tabs"
        className="tab"
        aria-label="Description"
        defaultChecked
      />
      <div className="tab-content border-base-300 bg-base-100 p-5 lg:p-10">
        {cleanDescriptionHtml ? (
          <div
            className="prose prose-sm sm:prose-base max-w-none [&_img]:rounded-xl [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_a]:text-brand-primary [&_a]:underline"
            dangerouslySetInnerHTML={{ __html: cleanDescriptionHtml }}
          />
        ) : (
          <p className="text-base-content/60">
            No detailed description available for this product.
          </p>
        )}
      </div>

      <input
        type="radio"
        name="product_detail_tabs"
        className="tab"
        aria-label="Specification"
      />
      <div className="tab-content border-base-300 bg-base-100 p-5 lg:p-10">
        {specifications && specifications.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table table-zebra">
              <tbody>
                {specifications.map((spec, idx) => (
                  <tr key={`${spec.key}-${idx}`}>
                    <th className="w-1/3 font-semibold">{spec.key}</th>
                    <td>{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-base-content/60">
            No specifications listed for this product.
          </p>
        )}
      </div>

      <input
        type="radio"
        name="product_detail_tabs"
        className="tab"
        aria-label="Reviews"
      />
      <div className="tab-content border-base-300 bg-base-100 p-5 lg:p-10">
        <ProductReviews productId={productId} />
      </div>
    </div>
  );
};

export default ProductDetailsTabs;
