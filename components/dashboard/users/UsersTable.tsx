"use client";

import { useEffect, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import moment from "moment";
import { LuTrash2 } from "react-icons/lu";
import {
  getAllUsers,
  type CustomerType,
  type DashboardUser,
  type UserRole,
} from "@/api/users";
import Pagination from "@/components/layout/Pagination";
import UserDeleteModal from "./UserDeleteModal";
import { UsersTableSkeleton } from "@/components/skeleton/UsersTableSkeleton";

interface UsersTableProps {
  search?: string;
  customerType?: CustomerType;
}

const ITEMS_PER_PAGE = 10;

const ROLE_BADGE_CLASSES: Record<UserRole | "guest", string> = {
  admin: "badge-error",
  member: "badge-info",
  customer: "badge-ghost",
  guest: "badge-warning",
};

const formatJoinedDate = (isoDate: string) => {
  const parsed = moment(isoDate);
  return parsed.isValid() ? parsed.format("Do MMM, YYYY") : "—";
};

const UsersTable = ({
  search = "",
  customerType = "registered",
}: UsersTableProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [userToDelete, setUserToDelete] = useState<DashboardUser | null>(null);
  const deleteModalRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, customerType]);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["users", customerType, currentPage, ITEMS_PER_PAGE, search],
    queryFn: () =>
      getAllUsers({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        search,
        type: customerType,
      }),
    placeholderData: keepPreviousData,
  });

  const openDeleteModal = (user: DashboardUser) => {
    setUserToDelete(user);
    deleteModalRef.current?.showModal();
  };

  const handleUserDeleted = () => {
    setUserToDelete(null);
    if (data?.users.length === 1 && currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const users = data?.users ?? [];
  const pagination = data?.pagination;
  const totalPages = Math.max(pagination?.totalPages ?? 1, 1);

  return (
    <div>
      <div className="overflow-x-auto rounded-box">
        <table className="table">
          <thead className="bg-base-200">
            <tr>
              <th>SL</th>
              <th>Customer</th>
              <th>Phone</th>
              <th>{customerType === "guest" ? "Type" : "Role"}</th>
              <th>{customerType === "guest" ? "Location" : "Verified"}</th>
              <th>Orders</th>
              <th>{customerType === "guest" ? "Last Order" : "Joined"}</th>
              <th className="text-right">Total Spend</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody
            className={
              isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
            }
          >
            {isLoading ? (
              <UsersTableSkeleton ITEMS_PER_PAGE={ITEMS_PER_PAGE} />
            ) : isError ? (
              <tr>
                <td colSpan={9} className="py-10 text-center">
                  <div className="space-y-3">
                    <p className="text-error text-sm">
                      {(error as any)?.response?.data?.message ||
                        "Failed to load users."}
                    </p>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => refetch()}
                    >
                      Retry
                    </button>
                  </div>
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-10 text-center text-sm opacity-70"
                >
                  {search.trim()
                    ? `No users found matching "${search.trim()}".`
                    : "No users found."}
                </td>
              </tr>
            ) : (
              users.map((user, index) => {
                const serial = (pagination?.from ?? 1) + index;
                const isGuest = customerType === "guest" || Boolean(user.isGuest);
                const locationText = [user.thana, user.district]
                  .filter(Boolean)
                  .join(", ");

                return (
                  <tr key={user._id}>
                    <td className="font-medium opacity-70">{serial}</td>
                    <td>
                      <div className="font-medium">{user.name}</div>
                      {user.email ? (
                        <div className="text-xs opacity-60">{user.email}</div>
                      ) : user.companyName ? (
                        <div className="text-xs opacity-60">{user.companyName}</div>
                      ) : null}
                    </td>
                    <td>{user.phone || "—"}</td>
                    <td>
                      <span
                        className={`badge badge-sm capitalize ${ROLE_BADGE_CLASSES[user.role]}`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td>
                      {isGuest ? (
                        <span className="text-sm opacity-80">
                          {locationText || "—"}
                        </span>
                      ) : (
                        <span
                          className={`badge badge-sm ${
                            user.emailVerified ? "badge-success" : "badge-warning"
                          }`}
                        >
                          {user.emailVerified ? "Verified" : "Unverified"}
                        </span>
                      )}
                    </td>
                    <td>{user.orders ?? 0}</td>
                    <td>
                      {formatJoinedDate(
                        isGuest ? user.lastOrderAt || user.createdAt : user.createdAt,
                      )}
                    </td>
                    <td className="text-right">
                      <span className="font-hind-siliguri">৳</span>
                      {(user.totalSpend ?? 0).toLocaleString()}
                    </td>
                    <td className="text-right">
                      {isGuest ? (
                        <span className="text-xs opacity-40">—</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-square btn-error btn-sm"
                          aria-label={`Delete ${user.name}`}
                          onClick={() => openDeleteModal(user)}
                        >
                          <LuTrash2 />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
        <span className="text-sm opacity-70">
          {pagination
            ? pagination.totalUsers > 0
              ? `Showing ${pagination.from} to ${pagination.to} of ${pagination.totalUsers} Users`
              : "Showing 0 Users"
            : "Loading users..."}
        </span>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          disabled={isLoading || isFetching}
        />
      </div>

      <UserDeleteModal
        ref={deleteModalRef}
        user={userToDelete}
        onDeleted={handleUserDeleted}
        onCancel={() => setUserToDelete(null)}
      />
    </div>
  );
};

export default UsersTable;
