import { currentYear } from "@/logic/currentYear";
import Image from "next/image";
import Link from "next/link";
import { FaFacebook, FaYoutube } from "react-icons/fa6";

const Footer = async () => {
  return (
    <footer className="bg-brand-primary">
      <section className="border-b border-b-brand-secondary relative overflow-hidden">
        <div className="relative max-w-360 mx-auto px-5 py-10 grid grid-cols-2 lg:grid-cols-4 brand-footer gap-5 z-10">
          <div className="max-sm:col-span-2">
            <span
              title="Frmic by Jonaki Studio"
              className="flex items-center gap-3 text-3xl font-bold"
            >
              <Image
                src="/brand/logo-light.svg"
                alt="Frmic Logo"
                width={60}
                height={60}
              />
              <div>
                <h1>Frmic</h1>
                <p className="text-xs font-light">by Jonaki Digital Studio</p>
              </div>
            </span>
            <div className="flex items-center gap-4 mt-5">
              <a
                target="_blank"
                href="https://www.facebook.com/jonakidigitalstudio"
              >
                <FaFacebook className="size-6" />
              </a>
              <a target="_blank" href="#">
                <FaYoutube className="size-6" />
              </a>
            </div>
          </div>
          <div>
            <h2>Quick Links</h2>
            <nav>
              <Link href="#">Shop</Link>
              <Link href="#">Custom Frames</Link>
              <Link href="#">Wall Gallery</Link>
              <Link href="#">Our Story</Link>
              <Link href="#">FAQ</Link>
            </nav>
          </div>
          <div>
            <h2>Customer Care</h2>
            <nav>
              <Link href="#">Contact Us</Link>
              <Link href="#">Shipping Policy</Link>
              <Link href="#">Return & Refund</Link>
              <Link href="#">Track Your Order</Link>
              <Link href="#">Terms & Conditions</Link>
            </nav>
          </div>
          <div className="max-sm:col-span-2">
            <h2>Stay Connected</h2>
            <p className="text-sm opacity-80">
              Get the latest offers and updates.
            </p>
            <div
              className="rounded-full flex bg-white overflow-hidden mt-3"
              data-theme="light"
            >
              <input
                type="text"
                placeholder="username@site.com"
                className="focus:outline-none w-full px-5"
              />
              <button className="btn btn-brand-secondary rounded-full">
                Subscribe
              </button>
            </div>
          </div>
        </div>
        <Image
          src="/images/leaf.svg"
          alt="leaf"
          width={150}
          height={800}
          className="absolute -bottom-30 -right-5 z-0 pointer-events-none"
        />
      </section>
      <section>
        <div className="footer max-sm:gap-3 sm:footer-horizontal items-center max-sm:justify-center p-5 max-w-360 mx-auto text-xs">
          <aside className="grid-flow-col items-center max-sm:order-2">
            <p className="text-center">
              Copyright © {currentYear} Jonaki Digital Studio - All right
              reserved
            </p>
          </aside>
          <nav className="grid-flow-col gap-4 justify-self-center sm:justify-self-end max-sm:order-1">
            <Link href="#">Privacy Policy</Link>
            <Link href="#">Terms & Conditions</Link>
            <Link href="#">Support</Link>
          </nav>
        </div>
      </section>
    </footer>
  );
};

export default Footer;
