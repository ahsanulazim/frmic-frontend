import ThumbnailCarousel from "@/components/layout/ThumbnailCarousel";
import Link from "next/link";
import {
  FaFacebook,
  FaFacebookMessenger,
  FaStar,
  FaWhatsapp,
  FaXTwitter,
} from "react-icons/fa6";
import { LuHouse } from "react-icons/lu";
import { EmblaOptionsType } from "embla-carousel";
import SimilerProductCard from "@/components/layout/SimilerProductCard";

const OPTIONS: EmblaOptionsType = {};
const Product_Images = [
  {
    id: 0,
    title: "Frame 1",
    image: "/product/Botanical-Art.png",
  },
  {
    id: 1,
    title: "Frame 2",
    image: "/product/Brooklyn-Bridge.png",
  },
  {
    id: 2,
    title: "Frame 3",
    image: "/product/Mountain-Lake.png",
  },
];

const page = async () => {
  return (
    <main className="bg-base-100" data-theme="light">
      <section>
        <div className="max-w-360 mx-auto px-5 mt-22">
          <div className="breadcrumbs text-sm">
            <ul>
              <li>
                <Link href="/">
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
      <section>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-360 mx-auto p-5">
          <div>
            <ThumbnailCarousel slides={Product_Images} options={OPTIONS} />
          </div>
          <div className="space-y-2">
            <span className="badge badge-soft badge-accent">Category</span>
            <h1 className="text-3xl font-bold">
              Farrow and Ball Tabletop Frame
            </h1>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-warning">
                <FaStar />
                <FaStar />
                <FaStar />
                <FaStar />
                <FaStar />
              </div>
              <div>4.9 (245 Reviews)</div>
            </div>
            <div className="space-x-3">
              <span className="font-bold text-2xl">
                <span className="font-hind-siliguri">৳</span>1000
              </span>
              <span className="text-xl opacity-70 line-through">
                <span className="font-hind-siliguri">৳</span> 1200
              </span>
            </div>
            <p>
              Lorem ipsum, dolor sit amet consectetur adipisicing elit. Rerum
              veritatis debitis placeat id, eaque explicabo commodi ex odio
              iusto rem, odit unde possimus vel ut dignissimos.
            </p>
            <div>
              <h2 className="font-bold text-lg">Color</h2>
              <div className="mt-2 space-x-5">
                <div className="avatar">
                  <div className="ring-gray-300 ring-offset-base-100 w-8 rounded-full ring-2 ring-offset-3 bg-red-600"></div>
                </div>
                <div className="avatar">
                  <div className="ring-gray-300 ring-offset-base-100 w-8 rounded-full ring-2 ring-offset-3 bg-emerald-600"></div>
                </div>
                <div className="avatar">
                  <div className="ring-gray-300 ring-offset-base-100 w-8 rounded-full ring-2 ring-offset-3 bg-blue-600"></div>
                </div>
              </div>
            </div>
            <div>
              <h2 className="font-bold text-lg">Size</h2>
              <div className="mt-2 space-x-3">
                <button className="btn btn-sm">4R</button>
                <button className="btn btn-sm">5R</button>
                <button className="btn btn-sm">10R</button>
                <button className="btn btn-sm">12R</button>
              </div>
            </div>
            <div className="flex max-[390px]:flex-col min-[390]:items-center gap-2 mt-5">
              <div className="join border border-base-300 rounded-box bg-base-100 max-[390px]:self-start">
                <button className="btn btn-sm btn-ghost join-item">-</button>
                <span className="px-4 py-1 flex items-center font-semibold text-sm">
                  1
                </span>
                <button className="btn btn-sm btn-ghost join-item">+</button>
              </div>
              <div className="flex-1 gap-2 flex items-center">
                <button className="btn btn-brand-primary rounded-full flex-1">
                  Add to Cart
                </button>
                <button className="btn btn-brand-secondary rounded-full flex-1">
                  Buy Now
                </button>
              </div>
            </div>
            <div className="divider"></div>
            <div>
              <p>
                <span className="font-bold">SKU : </span>FR123
              </p>
              <p>
                <span className="font-bold">Tags : </span>Gaming Posters, Memory
                Lane, Home Decor
              </p>
              <div className="flex items-center gap-2">
                <span className="font-bold">Share : </span>
                <div className="flex items-center gap-3">
                  <div className="btn btn-square rounded-box lg:btn-sm">
                    <FaFacebook className="xl:size-4" />
                  </div>

                  <button className="btn btn-square rounded-box lg:btn-sm">
                    <FaFacebookMessenger className="xl:size-4" />
                  </button>
                  <button className="btn btn-square rounded-box lg:btn-sm">
                    <FaXTwitter className="xl:size-4" />
                  </button>
                  <button className="btn btn-square rounded-box lg:btn-sm">
                    <FaWhatsapp className="xl:size-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="bg-base-300">
        <div className="max-w-360 p-5 mx-auto grid grid-cols-1 lg:grid-cols-8 gap-5">
          <div className="lg:col-span-6">
            {/* name of each tab group should be unique */}
            <div className="tabs max-xs:tabs-sm tabs-border">
              <input
                type="radio"
                name="my_tabs_2"
                className="tab"
                aria-label="Specification"
                defaultChecked
              />
              <div className="tab-content border-base-300 bg-base-100 p-5 lg:p-10">
                Lorem ipsum dolor sit amet consectetur adipisicing elit.
                Expedita, earum necessitatibus nam quia quae non quam delectus?
                Dolore illum, error in ea earum necessitatibus repudiandae.
                Enim, sint officiis? Sed repellendus, accusantium eligendi nisi
                eveniet sapiente quam ex porro dolor voluptatem quasi eius
                beatae quod nulla error, deleniti exercitationem laudantium
                repudiandae at nostrum. Dolorem vero rerum minima eveniet
                aspernatur, quasi soluta numquam praesentium sapiente asperiores
                sunt, tempore dolores dolorum sed minus nemo qui ab
                exercitationem, consectetur blanditiis ipsam molestias aliquid
                neque! Atque veniam labore cumque sapiente suscipit porro
                deleniti illum ullam facilis aliquid vitae voluptatum officiis
                eveniet doloribus, ducimus sequi dolores?
              </div>

              <input
                type="radio"
                name="my_tabs_2"
                className="tab"
                aria-label="Description"
              />
              <div className="tab-content border-base-300 bg-base-100 p-5 lg:p-10">
                Tab content 2
              </div>

              <input
                type="radio"
                name="my_tabs_2"
                className="tab"
                aria-label="Reviews"
              />
              <div className="tab-content border-base-300 bg-base-100 p-5 lg:p-10">
                Tab content 3
              </div>
            </div>
          </div>
          <div className="lg:col-span-2">
            <ul className="list bg-base-100 border-base-300 border rounded-box">
              <li className="p-4 pb-2 text-center font-bold text-brand-primary tracking-wide text-lg">
                You may Also Like
              </li>
              {Array.from({ length: 4 }).map((_, i) => (
                <SimilerProductCard key={i} />
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section>
        <div className="lg:hidden fixed bottom-16 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-zinc-200 px-4 py-2.5 shadow-2xl flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-[11px] text-zinc-400 uppercase font-medium">
              Price
            </span>
            <span className="font-bold text-xl min-[390px]:text-2xl">
              <span className="font-hind-siliguri">৳</span>1000
            </span>
          </div>
          <div className="gap-2 flex items-center">
            <button className="btn max-[390px]:btn-sm btn-brand-primary rounded-full">
              Add to Cart
            </button>
            <button className="btn max-[390px]:btn-sm btn-brand-secondary rounded-full">
              Buy Now
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default page;
