"use client";

import { useState } from "react";
import Pagination from "@/components/layout/Pagination";
import { LuTrash2 } from "react-icons/lu";

const UsersTable = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 10;
  return (
    <div>
      <div className="overflow-x-auto rounded-box">
        <table className="table">
          {/* head */}
          <thead className="bg-base-200">
            <tr>
              <th>Customer</th>
              <th>Orders</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Last Login</th>
              <th className="text-right">Total Spend</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {/* row 1 */}
            <tr>
              <td>Cy Ganderton</td>
              <td>10</td>
              <td>
                <div className="badge badge-success badge-soft">Active</div>
              </td>
              <td>09th Sept, 2026</td>
              <td>10th Sept, 2026</td>
              <td className="text-right">$1000</td>
              <td className="text-right">
                <button className="btn btn-square btn-error btn-sm">
                  <LuTrash2 />
                </button>
              </td>
            </tr>
            {/* row 2 */}
            <tr>
              <td>Hart Hagerty</td>
              <td>20</td>
              <td>
                <div className="badge badge-success badge-soft">Active</div>
              </td>
              <td>19th Oct, 2026</td>
              <td>20th Oct, 2026</td>
              <td className="text-right">$550</td>
              <td className="text-right">
                <button className="btn btn-square btn-error btn-sm">
                  <LuTrash2 />
                </button>
              </td>
            </tr>
            {/* row 3 */}
            <tr>
              <td>Brice Swyre</td>
              <td>15</td>
              <td>
                <div className="badge badge-error badge-soft">Banned</div>
              </td>
              <td>01th Nov, 2026</td>
              <td>01th Nov, 2026</td>
              <td className="text-right">$850</td>
              <td className="text-right">
                <button className="btn btn-square btn-error btn-sm">
                  <LuTrash2 />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
        <span className="text-sm opacity-70">Showing 1 to 7 of 1280 Users</span>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
};

export default UsersTable;
