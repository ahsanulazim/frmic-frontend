import Link from "next/link";

const FAQ = () => {
  return (
    <div className="max-w-360 mx-auto p-5">
      <div className="text-center mb-5">
        <h2 className="text-2xl sm:text-3xl font-bold text-brand-primary">
          FAQ
        </h2>
        <p className="text-xs sm:text-sm opacity-70 text-balance">
          Questions? Look Here.
        </p>
      </div>
      <div className="flex max-lg:flex-col justify-between gap-5">
        <div className="lg:flex-2/3 xl:flex-3/4 space-y-2">
          <details
            className="collapse collapse-arrow bg-base-100 border border-base-300"
            name="my-accordion-det-1"
            open
          >
            <summary className="collapse-title font-semibold">
              Can I upload my own photo for a custom frame?
            </summary>
            <div className="collapse-content text-sm">
              Yes! You can upload your own photo for a custom frame. Click on
              the &quot;Customize&quot; or &quot;Design Your Own&quot; button on
              the product page to get started.
            </div>
          </details>
          <details
            className="collapse collapse-arrow bg-base-100 border border-base-300"
            name="my-accordion-det-1"
          >
            <summary className="collapse-title font-semibold">
              Can I request a custom frame size?
            </summary>
            <div className="collapse-content text-sm">
              Custom sizes may be available depending on the frame design and
              material. Contact us before placing your order to confirm
              availability.
            </div>
          </details>
          <details
            className="collapse collapse-arrow bg-base-100 border border-base-300"
            name="my-accordion-det-1"
          >
            <summary className="collapse-title font-semibold">
              Can I add custom text, names, or dates?
            </summary>
            <div className="collapse-content text-sm">
              Yes! You can add any custom text, names or dates to make it feel
              more personalized.
            </div>
          </details>
          <details
            className="collapse collapse-arrow bg-base-100 border border-base-300"
            name="my-accordion-det-1"
          >
            <summary className="collapse-title font-semibold">
              Will the actual product look exactly like the website images?
            </summary>
            <div className="collapse-content text-sm">
              A subtle color difference you may find with the website image but
              everything else is 100% exact!
            </div>
          </details>
          <details
            className="collapse collapse-arrow bg-base-100 border border-base-300"
            name="my-accordion-det-1"
          >
            <summary className="collapse-title font-semibold">
              Do you deliver all over Bangladesh?
            </summary>
            <div className="collapse-content text-sm">
              We deliver all over Bangladesh. You can order from anywhere.
            </div>
          </details>
          <details
            className="collapse collapse-arrow bg-base-100 border border-base-300"
            name="my-accordion-det-1"
          >
            <summary className="collapse-title font-semibold">
              How long does delivery take?
            </summary>
            <div className="collapse-content text-sm">
              Usually it takes 48 hours for Dhaka and 2-3 days for outside
              Dhaka.
            </div>
          </details>
          <details
            className="collapse collapse-arrow bg-base-100 border border-base-300"
            name="my-accordion-det-1"
          >
            <summary className="collapse-title font-semibold">
              How much does shipping cost?
            </summary>
            <div className="collapse-content text-sm">
              An 1kg parcel within Dhaka costs 75tk and outside Dhaka it costs
              135tk. It may increase according to parcel weight. It will cost
              20tk for each additional kg.
            </div>
          </details>
        </div>
        <div className="lg:flex-1/3 xl:flex-1/4">
          <div className="card bg-base-100">
            <div className="flex justify-center items-center pt-6">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="size-20"
              >
                <path
                  fill="#7b1f12"
                  d="M4.913 2.658c2.075-.27 4.19-.408 6.337-.408 2.147 0 4.262.139 6.337.408 1.922.25 3.291 1.861 3.405 3.727a4.403 4.403 0 0 0-1.032-.211 50.89 50.89 0 0 0-8.42 0c-2.358.196-4.04 2.19-4.04 4.434v4.286a4.47 4.47 0 0 0 2.433 3.984L7.28 21.53A.75.75 0 0 1 6 21v-4.03a48.527 48.527 0 0 1-1.087-.128C2.905 16.58 1.5 14.833 1.5 12.862V6.638c0-1.97 1.405-3.718 3.413-3.979Z"
                />
                <path
                  fill="#c89b6d"
                  d="M15.75 7.5c-1.376 0-2.739.057-4.086.169C10.124 7.797 9 9.103 9 10.609v4.285c0 1.507 1.128 2.814 2.67 2.94 1.243.102 2.5.157 3.768.165l2.782 2.781a.75.75 0 0 0 1.28-.53v-2.39l.33-.026c1.542-.125 2.67-1.433 2.67-2.94v-4.286c0-1.505-1.125-2.811-2.664-2.94A49.392 49.392 0 0 0 15.75 7.5Z"
                />
              </svg>
            </div>

            <div className="card-body items-center text-center">
              <h2 className="card-title">You have different questions?</h2>
              <p className="text-balance">
                Our team will answer all your questions. We ensure a quick
                response.
              </p>
              <div className="card-actions">
                <Link
                  href="/contact-us"
                  className="btn btn-brand-primary rounded-full"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
