export const ProductsTableSkeleton = ({
  ITEMS_PER_PAGE,
}: {
  ITEMS_PER_PAGE: number;
}) => (
  <>
    {Array.from({ length: ITEMS_PER_PAGE }).map((_, idx) => (
      <tr key={idx}>
        <td>
          <div className="skeleton h-4 w-6" />
        </td>
        <td>
          <div className="flex items-center gap-3">
            <div className="skeleton h-11 w-11 shrink-0 rounded-lg" />
            <div className="space-y-1.5">
              <div className="skeleton h-4 w-36" />
              <div className="skeleton h-3 w-24" />
            </div>
          </div>
        </td>
        <td>
          <div className="space-y-1.5">
            <div className="skeleton h-4 w-24" />
            <div className="skeleton h-3 w-16" />
          </div>
        </td>
        <td>
          <div className="skeleton h-4 w-20" />
        </td>
        <td>
          <div className="skeleton h-5 w-16 rounded-full" />
        </td>
        <td>
          <div className="skeleton h-5 w-20 rounded-full" />
        </td>
        <td>
          <div className="skeleton h-4 w-24" />
        </td>
        <td className="text-right">
          <div className="flex justify-end gap-2">
            <div className="skeleton h-8 w-8 rounded-btn" />
            <div className="skeleton h-8 w-8 rounded-btn" />
          </div>
        </td>
      </tr>
    ))}
  </>
);
