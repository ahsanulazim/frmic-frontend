"use client";
import Link from "next/link";
import Marquee from "react-fast-marquee";

const LovelyMarquee = () => {
  return (
    <Marquee autoFill={true}>
      <span className="mx-5 text-xl">Made With Care</span>
      <Link href="/frames">
        <button className="btn btn-brand-secondary rounded-full">
          Shop Now
        </button>
      </Link>
      <span className="mx-5 text-xl">Handpicked Materials</span>
      <Link href="/frames">
        <button className="btn btn-brand-secondary rounded-full">
          Shop Now
        </button>
      </Link>
      <span className="mx-5 text-xl">Designed for Comfort</span>
      <Link href="/frames">
        <button className="btn btn-brand-secondary rounded-full">
          Shop Now
        </button>
      </Link>
    </Marquee>
  );
};

export default LovelyMarquee;
