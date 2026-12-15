import Image from "next/image";

const Hero = () => {
  return (
    <div className="relative">
      <Image
        className="h-dvh object-cover w-full"
        src="/images/room.jpeg"
        alt="hero"
        loading="eager"
        width={1920}
        height={1080}
      />
      <div className="absolute bottom-0 xl:bottom-1/2 p-5 xl:p-20 space-y-5 xl:translate-y-1/2">
        <h1 className="text-5xl xl:text-7xl text-brand-primary font-bold text-balance">
          Frame Your Moments!
        </h1>
        <button className="btn btn-brand-primary btn-lg rounded-full">
          Shop Now
        </button>
      </div>
    </div>
  );
};

export default Hero;
