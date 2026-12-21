import BestSellers from "@/components/home/BestSellers";
import FAQ from "@/components/home/FAQ";
import GamingPosters from "@/components/home/GamingPosters";
import Hero from "@/components/home/Hero";
import NewArrivals from "@/components/home/NewArrivals";
import OurCategories from "@/components/home/OurCategories";
import LovelyMarquee from "@/components/layout/LovelyMarquee";
import Image from "next/image";

const page = () => {
  return (
    <main>
      <section>
        <Hero />
      </section>
      <section className="bg-brand-primary py-5" data-theme="dark">
        <LovelyMarquee />
      </section>
      <section
        aria-labelledby="our-categories-heading"
        className="bg-base-300"
        data-theme="light"
      >
        <OurCategories />
      </section>
      <section className="bg-base-300" data-theme="light">
        <NewArrivals />
      </section>
      <section className="bg-base-300" data-theme="light">
        <BestSellers />
      </section>
      <section className="bg-base-300" data-theme="light">
        <div className="max-w-360 mx-auto p-5 relative">
          <div className="absolute space-y-2 top-1/2 -translate-y-1/2 left-10 md:left-15 bg-white/70 p-5 rounded-box backdrop-blur-lg max-sm:hidden">
            <h2 className="font-bold text-brand-primary text-xl lg:text-4xl">
              GAMING POSTERS
            </h2>
            <p className="max-lg:text-sm">That Change your room's vibe!</p>
            <button className="btn btn-brand-secondary">Shop Now</button>
          </div>
          <Image
            src="/product/ad.jpg"
            alt="ad"
            width={1344}
            height={378}
            className="rounded-box w-full"
          />
        </div>
      </section>
      <section className="bg-base-300" data-theme="light">
        <GamingPosters />
      </section>
      <section className="bg-base-300" data-theme="light">
        <FAQ />
      </section>
    </main>
  );
};

export default page;
