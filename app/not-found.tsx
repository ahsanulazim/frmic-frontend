import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import Link from "next/link";

const notFound = () => {
  return (
    <>
      <Navbar />
      <main
        data-theme="light"
        className="min-h-dvh bg-base-300 flex items-center justify-center"
      >
        <section className="text-center space-y-5 px-5">
          <h1 className="text-5xl sm:text-7xl font-bold">Oops, 404!</h1>
          <p>Looks like the page you were looking for doesn't exist.</p>
          <div className="flex items-center gap-3 flex-wrap justify-center">
            <Link href="/">
              <button className="btn btn-brand-primary">
                Return to Homepage
              </button>
            </Link>
            <Link href="/frames">
              <button className="btn btn-outline">Browse All Frames</button>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default notFound;
