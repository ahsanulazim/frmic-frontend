import Link from "next/link";
import { LuHouse } from "react-icons/lu";

const page = async () => {
  return (
    <main className="bg-base-300" data-theme="light">
      <section>
        <div className="max-w-360 mx-auto px-5 mt-22">
          <div className="breadcrumbs text-sm">
            <ul>
              <li>
                <Link href="#">
                  <LuHouse />
                </Link>
              </li>
              <li>
                <Link href="/category">Category</Link>
              </li>
              <li>Product</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
};

export default page;
