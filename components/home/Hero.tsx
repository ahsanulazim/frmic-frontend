import { getImageProps } from "next/image";
import Link from "next/link";

const Hero = () => {
  const common = {
    alt: "hero image",
    sizes: "100vw",
    loading: "eager" as const,
    fetchPriority: "high" as const,
  };

  const {
    props: { srcSet: desktop },
  } = getImageProps({
    ...common,
    width: 1722,
    height: 544,
    src: "/images/hero_desktop.webp",
  });

  const {
    props: { srcSet: tablet },
  } = getImageProps({
    ...common,
    width: 756,
    height: 945,
    src: "/images/hero_tablet.webp",
  });

  const {
    props: { alt, ...rest },
  } = getImageProps({
    ...common,
    width: 756,
    height: 1344,
    src: "/images/hero_mobile.webp",
  });

  return (
    <div className="relative" data-theme="light">
      <picture>
        <source
          media="(min-width: 1024px)"
          srcSet={desktop}
          width={1722}
          height={544}
        />
        <source
          media="(min-width: 768px)"
          srcSet={tablet}
          width={756}
          height={945}
        />
        <img {...rest} alt={alt} className="w-full h-auto" />
      </picture>
      <div className="absolute inset-0 flex max-lg:justify-center lg:items-center max-w-360 max-lg:py-30 px-5 mx-auto">
        <div className="max-lg:space-y-5 lg:space-y-3 xl:space-y-5 max-w-md xl:max-w-lg max-lg:text-center">
          <h1 className="max-sm:text-3xl sm:text-5xl lg:text-3xl xl:text-5xl text-brand-primary font-bold text-balance">
            Frame Your Memories, Elevate Your Space
          </h1>
          <p className="text-pretty">
            From timeless wooden classics to sleek modern wall art—crafted to
            fit every corner of your home and office.
          </p>
          <Link href="/frames">
            <button className="btn btn-brand-primary xs:btn-lg rounded-full">
              Shop Frames
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Hero;
