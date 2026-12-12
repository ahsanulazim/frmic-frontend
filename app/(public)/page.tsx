import Hero from "@/components/home/Hero";
import LovelyMarquee from "@/components/layout/LovelyMarquee";

const page = () => {
  return (
    <main>
      <section>
        <Hero />
      </section>
      <section className="bg-brand-primary py-5" data-theme="dark">
        <LovelyMarquee />
      </section>
    </main>
  );
};

export default page;
