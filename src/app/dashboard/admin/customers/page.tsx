"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Search, Users } from "lucide-react";
import { apiFetch, ApiError, buildQuery } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import type { PaginationMeta, Role, User } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import { EmptyState, Pagination, Spinner } from "@/components/ui";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<User[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const handle = setTimeout(() => setDebounced(search), 400);
    return () => clearTimeout(handle);
  }, [search]);

  const load = () => {
    setLoading(true);
    apiFetch<User[]>(`/api/admin/users${buildQuery({ role: "customer", q: debounced, page, limit: 10 })}`)
      .then((response) => {
        setCustomers(response.data);
        setMeta(response.meta ?? null);
      })
      .catch(() => toast.error("Could not load customers"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced, page]);

  async function updateUser(user: User, patch: { role?: Role; active?: boolean }) {
    setBusyId(user.id);
    try {
      await apiFetch(`/api/admin/users/${user.id}`, { method: "PATCH", body: patch });
      toast.success("Customer updated");
      load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update customer");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <DashboardPageHeader
        title="Customers"
        description="Search hosts, review their accounts and promote trusted customers to manager or admin."
      />

      <div className="card-surface mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email…"
            className="field-input pl-11"
            aria-label="Search customers"
          />
        </div>
        <span className="self-center text-xs text-ink-muted">{meta?.total ?? 0} customers</span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="skeleton h-16 rounded-xl2" />
          ))}
        </div>
      ) : customers.length === 0 ? (
        <EmptyState
          title="No customers found"
          description="Try a different search term, or check back after new accounts register."
          icon={<Users className="h-5 w-5" />}
        />
      ) : (
        <>
          <div className="table-shell">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th>Role</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-cream-deep text-xs font-bold">
                          {customer.image ? (
                            <img src={customer.image} alt="" className="h-full w-full object-cover" />
                          ) : (
                            customer.name.slice(0, 1).toUpperCase()
                          )}
                        </span>
                        <div>
                          <p className="font-semibold text-ink">{customer.name}</p>
                          <p className="text-[11px] text-ink-muted">{customer.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="text-xs">{customer.phone || "—"}</p>
                      <p className="text-[11px] text-ink-muted">{customer.address || ""}</p>
                    </td>
                    <td className="text-xs">{formatDate(customer.createdAt)}</td>
                    <td>
                      <span
                        className={cn(
                          "chip",
                          customer.active
                            ? "border-olive-500/30 bg-olive-100 text-olive-700"
                            : "border-red-200 bg-red-50 text-red-700",
                        )}
                      >
                        {customer.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <select
                        value={customer.role}
                        onChange={(event) => void updateUser(customer, { role: event.target.value as Role })}
                        disabled={busyId === customer.id}
                        className="rounded-lg border border-ink/15 bg-cream-card px-2 py-1 text-xs"
                        aria-label={`Change role for ${customer.name}`}
                      >
                        <option value="customer">Customer</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => void updateUser(customer, { active: !customer.active })}
                          disabled={busyId === customer.id}
                          className="btn-quiet text-xs"
                        >
                          {busyId === customer.id ? <Spinner /> : null}
                          {customer.active ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination page={meta?.page ?? 1} totalPages={meta?.totalPages ?? 1} onChange={setPage} />
        </>
      )}
    </div>
  );
}
