"use client";
import Marquee from "react-fast-marquee";

const LovelyMarquee = () => {
  return (
    <Marquee autoFill={true}>
      <h2 className="mx-5 text-xl">Made With Care</h2>
      <button className="btn btn-brand-secondary rounded-full">Shop Now</button>
      <h2 className="mx-5 text-xl">Handpicked Materials</h2>
      <button className="btn btn-brand-secondary rounded-full">Shop Now</button>
      <h2 className="mx-5 text-xl">Designed for Comfort</h2>
      <button className="btn btn-brand-secondary rounded-full">Shop Now</button>
    </Marquee>
  );
};

export default LovelyMarquee;
