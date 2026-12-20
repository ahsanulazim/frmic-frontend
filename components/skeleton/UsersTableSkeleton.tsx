export const UsersTableSkeleton = ({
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
          <div className="space-y-1.5">
            <div className="skeleton h-4 w-32" />
            <div className="skeleton h-3 w-44" />
          </div>
        </td>
        <td>
          <div className="skeleton h-4 w-24" />
        </td>
        <td>
          <div className="skeleton h-5 w-16 rounded-full" />
        </td>
        <td>
          <div className="skeleton h-5 w-16 rounded-full" />
        </td>
        <td>
          <div className="skeleton h-4 w-8" />
        </td>
        <td>
          <div className="skeleton h-4 w-24" />
        </td>
        <td className="text-right">
          <div className="skeleton ml-auto h-4 w-16" />
        </td>
        <td className="text-right">
          <div className="skeleton ml-auto h-8 w-8 rounded-btn" />
        </td>
      </tr>
    ))}
  </>
);
