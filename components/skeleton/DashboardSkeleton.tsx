const BAR_HEIGHTS = [
  "h-20",
  "h-28",
  "h-24",
  "h-36",
  "h-44",
  "h-32",
  "h-40",
  "h-28",
  "h-36",
  "h-24",
];

const DashboardSkeleton = () => {
  return (
    <div
      className="space-y-4"
      aria-busy="true"
      aria-label="Loading dashboard overview"
    >
      {/* Row 1: 2x3 KPIs | Revenue Bar Chart | Success Rate Gauge */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* KPI Grid (6 cards) */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 h-full">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-base-100 rounded-box p-3.5 border border-base-200 flex flex-col justify-between gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="skeleton h-3.5 w-24 rounded" />
                  <div className="skeleton w-8 h-8 rounded-xl shrink-0" />
                </div>

                <div className="skeleton h-7 w-28 rounded" />

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="skeleton h-3 w-24 rounded" />
                  <div className="skeleton h-3 w-12 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Total Revenue Overview Card */}
        <div className="lg:col-span-7 xl:col-span-5">
          <div className="bg-base-100 rounded-box p-5 border border-base-200 flex flex-col justify-between gap-4 h-full">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="skeleton h-5 w-44 rounded" />
                <div className="flex items-center gap-2.5 mt-2">
                  <div className="skeleton h-8 w-36 rounded" />
                  <div className="skeleton h-5 w-16 rounded-full" />
                </div>
              </div>
              <div className="skeleton w-6 h-6 rounded-full shrink-0" />
            </div>

            <div className="flex items-center justify-end gap-4">
              <div className="skeleton h-3 w-20 rounded" />
              <div className="skeleton h-3 w-28 rounded" />
            </div>

            <div className="w-full h-52 min-h-[208px] flex items-end gap-2 pt-4">
              {/* Y-axis ticks */}
              <div className="flex flex-col justify-between h-44 pb-5 pr-1 shrink-0">
                <div className="skeleton h-2.5 w-7 rounded" />
                <div className="skeleton h-2.5 w-7 rounded" />
                <div className="skeleton h-2.5 w-7 rounded" />
                <div className="skeleton h-2.5 w-5 rounded" />
              </div>

              {/* Bars + X-axis */}
              <div className="flex-1 grid grid-cols-10 gap-2 items-end h-full">
                {BAR_HEIGHTS.map((heightClass, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center justify-end gap-2 h-full"
                  >
                    <div
                      className={`skeleton w-full max-w-[34px] ${heightClass} rounded-t-lg rounded-b`}
                    />
                    <div className="skeleton h-2.5 w-6 rounded" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Success Rate Card */}
        <div className="lg:col-span-12 xl:col-span-3">
          <div className="bg-base-100 rounded-box p-5 border border-base-200 flex flex-col justify-between gap-4 h-full">
            <div className="flex items-center justify-between gap-2">
              <div className="skeleton h-5 w-28 rounded" />
              <div className="skeleton w-6 h-6 rounded-full shrink-0" />
            </div>

            <div className="flex flex-col items-center justify-center pt-2 gap-2">
              <div className="skeleton h-6 w-16 rounded-full" />
              <div className="relative w-48 h-28 flex items-end justify-center overflow-hidden">
                <div className="skeleton w-44 h-44 rounded-full translate-y-22" />
                <div className="absolute bottom-0 w-28 h-28 rounded-full bg-base-100 translate-y-14" />
                <div className="absolute bottom-1 flex flex-col items-center gap-1.5">
                  <div className="skeleton h-7 w-16 rounded" />
                  <div className="skeleton h-3 w-20 rounded" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 2 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-base-200/60 rounded-2xl p-3 space-y-2"
                >
                  <div className="skeleton w-7 h-7 rounded-lg" />
                  <div className="skeleton h-3 w-20 rounded" />
                  <div className="flex items-center justify-between gap-1">
                    <div className="skeleton h-5 w-12 rounded" />
                    <div className="skeleton h-4 w-11 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Row 2: Recent Orders Table | Traffic Sources & Top Products */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Recent Orders Card */}
        <div className="lg:col-span-7">
          <div className="bg-base-100 rounded-box p-5 border border-base-200 flex flex-col gap-4 h-full">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="skeleton h-5 w-32 rounded" />
                <div className="skeleton h-3 w-44 rounded" />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="skeleton h-8 w-44 rounded-full" />
                <div className="skeleton h-8 w-32 rounded-full" />
                <div className="skeleton h-8 w-20 rounded-full" />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead>
                  <tr className="border-b border-base-200">
                    <th className="w-8">
                      <div className="skeleton h-4 w-4 rounded" />
                    </th>
                    <th>
                      <div className="skeleton h-3 w-14 rounded" />
                    </th>
                    <th>
                      <div className="skeleton h-3 w-24 rounded" />
                    </th>
                    <th>
                      <div className="skeleton h-3 w-16 rounded" />
                    </th>
                    <th>
                      <div className="skeleton h-3 w-12 rounded" />
                    </th>
                    <th>
                      <div className="skeleton h-3 w-14 rounded" />
                    </th>
                    <th>
                      <div className="skeleton h-3 w-14 rounded" />
                    </th>
                    <th>
                      <div className="skeleton h-3 w-12 rounded" />
                    </th>
                    <th className="text-right">
                      <div className="skeleton h-3 w-10 rounded ml-auto" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-base-200/70 last:border-none"
                    >
                      <td>
                        <div className="skeleton h-4 w-4 rounded" />
                      </td>
                      <td>
                        <div className="skeleton h-3.5 w-16 rounded" />
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5 min-w-40">
                          <div className="skeleton w-8 h-8 rounded-lg shrink-0" />
                          <div className="space-y-1.5">
                            <div className="skeleton h-3.5 w-28 rounded" />
                            <div className="skeleton h-2.5 w-20 rounded" />
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="skeleton h-3.5 w-20 rounded" />
                      </td>
                      <td>
                        <div className="skeleton h-3.5 w-16 rounded" />
                      </td>
                      <td>
                        <div className="skeleton h-3.5 w-12 rounded" />
                      </td>
                      <td>
                        <div className="skeleton h-3.5 w-14 rounded" />
                      </td>
                      <td>
                        <div className="skeleton h-5 w-20 rounded-full" />
                      </td>
                      <td className="text-right">
                        <div className="skeleton w-6 h-6 rounded-full ml-auto" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Traffic & Sales Overview Card */}
        <div className="lg:col-span-5">
          <div className="bg-base-100 rounded-box p-5 border border-base-200 flex flex-col justify-between gap-5 h-full">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="space-y-1.5">
                  <div className="skeleton h-5 w-48 rounded" />
                  <div className="skeleton h-3 w-40 rounded" />
                </div>
                <div className="skeleton w-6 h-6 rounded-full shrink-0" />
              </div>

              {/* 4 Traffic Sources */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <div className="skeleton w-2 h-2 rounded-full shrink-0" />
                      <div className="skeleton h-3 w-14 rounded" />
                    </div>
                    <div className="skeleton h-6 w-12 rounded" />
                    <div className="skeleton h-2.5 w-16 rounded" />
                  </div>
                ))}
              </div>

              {/* Segmented pill bar */}
              <div className="mt-3.5 space-y-2">
                <div className="flex items-center gap-1 h-7">
                  {Array.from({ length: 18 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="skeleton flex-1 h-full rounded-[3px]"
                    />
                  ))}
                </div>
                <div className="skeleton h-3 w-64 rounded" />
              </div>
            </div>

            {/* Top Selling Products */}
            <div className="space-y-2.5">
              <div className="grid grid-cols-12 pb-1.5 border-b border-base-200">
                <div className="col-span-7">
                  <div className="skeleton h-3 w-24 rounded" />
                </div>
                <div className="col-span-2 flex justify-center">
                  <div className="skeleton h-3 w-10 rounded" />
                </div>
                <div className="col-span-3 flex justify-end">
                  <div className="skeleton h-3 w-14 rounded" />
                </div>
              </div>

              <div className="space-y-2.5">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 items-center gap-2"
                  >
                    <div className="col-span-7 flex items-center gap-2.5 min-w-0">
                      <div className="skeleton w-8 h-8 rounded-lg shrink-0" />
                      <div className="skeleton h-3.5 w-32 rounded" />
                    </div>
                    <div className="col-span-2 flex justify-center">
                      <div className="skeleton h-3.5 w-8 rounded" />
                    </div>
                    <div className="col-span-3 flex justify-end">
                      <div className="skeleton h-3.5 w-16 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Row 3: Daily Sales Calendar Heatmap */}
      <section className="bg-base-100 rounded-box p-5 border border-base-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="skeleton w-9 h-9 rounded-xl shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <div className="skeleton h-5 w-52 rounded" />
              <div className="skeleton h-3 w-64 rounded" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="skeleton h-3 w-8 rounded" />
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="skeleton w-3.5 h-3.5 rounded-[4px]" />
              ))}
            </div>
            <div className="skeleton h-3 w-8 rounded" />
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-flex items-start gap-2 min-w-full">
            {/* Day labels */}
            <div className="grid grid-rows-7 gap-1.5 pt-5 pr-1 shrink-0">
              {Array.from({ length: 7 }).map((_, idx) => (
                <div key={idx} className="h-4 flex items-center">
                  {idx % 2 === 1 ? (
                    <div className="skeleton h-2.5 w-6 rounded" />
                  ) : null}
                </div>
              ))}
            </div>

            {/* 16 Weeks grid */}
            <div className="flex-1 grid grid-cols-16 gap-1.5 min-w-[540px]">
              {Array.from({ length: 16 }).map((_, wIdx) => (
                <div key={wIdx} className="space-y-1.5">
                  <div className="h-3.5 flex items-center">
                    {wIdx % 4 === 0 ? (
                      <div className="skeleton h-2.5 w-6 rounded" />
                    ) : null}
                  </div>
                  <div className="grid grid-rows-7 gap-1.5">
                    {Array.from({ length: 7 }).map((_, dIdx) => (
                      <div
                        key={dIdx}
                        className="skeleton h-4 w-full rounded-[4px]"
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-base-200/70">
          <div className="skeleton h-3 w-72 rounded" />
        </div>
      </section>
    </div>
  );
};

export default DashboardSkeleton;
