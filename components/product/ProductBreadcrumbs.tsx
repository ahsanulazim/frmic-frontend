import Link from "next/link";
import { LuHouse } from "react-icons/lu";

interface ProductBreadcrumbsProps {
  category: string;
  categoryHref: string;
  title: string;
}

const ProductBreadcrumbs = ({
  category,
  categoryHref,
  title,
}: ProductBreadcrumbsProps) => {
  return (
    <section>
      <div className="max-w-360 mx-auto px-5 mt-22">
        <div className="breadcrumbs text-sm">
          <ul>
            <li>
              <Link href="/" aria-label="Home">
                <LuHouse />
              </Link>
            </li>
            <li>
              <Link href="/frames">Frames</Link>
            </li>
            <li>
              <Link href={categoryHref}>{category}</Link>
            </li>
            <li>{title}</li>
          </ul>
        </div>
      </div>
    </section>
  );
};

export default ProductBreadcrumbs;
