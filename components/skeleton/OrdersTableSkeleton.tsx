export const OrdersTableSkeleton = ({
  ITEMS_PER_PAGE,
}: {
  ITEMS_PER_PAGE: number;
}) => (
  <>
    {Array.from({ length: ITEMS_PER_PAGE }).map((_, idx) => (
      <tr key={idx}>
        <td>
          <div className="skeleton h-4 w-4 rounded" />
        </td>
        <td>
          <div className="space-y-1.5">
            <div className="skeleton h-4 w-32" />
            <div className="skeleton h-3 w-20" />
          </div>
        </td>
        <td>
          <div className="space-y-1.5">
            <div className="skeleton h-4 w-28" />
            <div className="skeleton h-3 w-24" />
          </div>
        </td>
        <td>
          <div className="skeleton h-4 w-16" />
        </td>
        <td>
          <div className="skeleton h-4 w-20" />
        </td>
        <td>
          <div className="skeleton h-7 w-24 rounded-full" />
        </td>
        <td>
          <div className="skeleton h-7 w-28 rounded-full" />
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
