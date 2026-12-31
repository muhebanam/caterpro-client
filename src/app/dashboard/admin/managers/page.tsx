"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, Eye, Loader2, Mail, Plus, Store, UserCheck, UserX } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatBDT, formatDate } from "@/lib/format";
import type { ManagerApplication, User } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import { BookingStatusBadge, EmptyState, Modal, PaymentStatusBadge, Spinner } from "@/components/ui";

type ManagerRow = User & {
  packageCount: number;
  bookingCount: number;
  completedBookings: number;
  revenue: number;
};

type ManagerDetail = {
  manager: User;
  packages: Array<{
    id: string;
    name: string;
    pricePerPerson: number;
    isPublished: boolean;
    menuItems: number;
  }>;
  bookings: Array<{
    id: string;
    code: string;
    customerName: string;
    eventDate: string;
    totalAmount: number;
    status: "pending" | "confirmed" | "preparation" | "in_progress" | "completed" | "rejected" | "cancelled";
    paymentStatus: "unpaid" | "awaiting_payment" | "paid" | "refunded";
  }>;
};

export default function AdminManagersPage() {
  const [tab, setTab] = useState<"managers" | "applications">("managers");
  const [managers, setManagers] = useState<ManagerRow[]>([]);
  const [applications, setApplications] = useState<ManagerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [authorizing, setAuthorizing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [detail, setDetail] = useState<ManagerDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      apiFetch<ManagerRow[]>("/api/admin/managers"),
      apiFetch<ManagerApplication[]>("/api/admin/applications?status=pending"),
    ])
      .then(([managerResponse, applicationResponse]) => {
        setManagers(managerResponse.data);
        setApplications(applicationResponse.data);
      })
      .catch(() => toast.error("Could not load managers"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  async function authorize(event: React.FormEvent) {
    event.preventDefault();
    setAuthorizing(true);
    try {
      const response = await apiFetch<null>("/api/admin/managers", {
        method: "POST",
        body: { email },
      });
      toast.success(response.message ?? "Manager authorised");
      setEmail("");
      load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not authorise manager");
    } finally {
      setAuthorizing(false);
    }
  }

  async function toggleActive(manager: ManagerRow) {
    setBusyId(manager.id);
    try {
      await apiFetch(`/api/admin/users/${manager.id}`, {
        method: "PATCH",
        body: { active: !manager.active },
      });
      toast.success(manager.active ? "Manager deactivated" : "Manager activated");
      load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update manager");
    } finally {
      setBusyId(null);
    }
  }

  async function reviewApplication(application: ManagerApplication, status: "approved" | "rejected") {    setBusyId(application._id);
    try {
      await apiFetch(`/api/admin/applications/${application._id}`, {
        method: "PATCH",
        body: { status, note },
      });
      toast.success(status === "approved" ? "Partner approved" : "Application rejected");
      setNote("");
      load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not review application");
    } finally {
      setBusyId(null);
    }
  }

  async function openDetail(manager: ManagerRow) {
    setDetailLoading(true);
    setDetail(null);
    try {
      const response = await apiFetch<ManagerDetail>(`/api/admin/managers/${manager.id}`);
      setDetail(response.data);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not load manager details");
    } finally {
      setDetailLoading(false);
    }
  }

  return (
    <div>
      <DashboardPageHeader
        title="Catering managers"
        description="Authorise partners, review applications and keep an eye on each business."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("managers")}
          className={cn(
            "rounded-full border px-4 py-1.5 text-xs font-semibold transition",
            tab === "managers" ? "border-ink bg-ink text-cream" : "border-ink/15 hover:border-ink/40",
          )}
        >
          Active managers ({managers.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("applications")}
          className={cn(
            "rounded-full border px-4 py-1.5 text-xs font-semibold transition",
            tab === "applications" ? "border-ink bg-ink text-cream" : "border-ink/15 hover:border-ink/40",
          )}
        >
          Applications ({applications.length})
        </button>
      </div>

      {tab === "managers" ? (
        <>
          <form onSubmit={authorize} className="card-surface mb-5 flex flex-col gap-3 p-4 sm:flex-row">
            <div className="relative flex-1">
              <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                placeholder="Authorise an existing customer by email"
                className="field-input pl-11"
                required
              />
            </div>
            <button type="submit" className="btn-clay shrink-0" disabled={authorizing}>
              {authorizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Authorise manager
            </button>
          </form>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="skeleton h-20 rounded-xl2" />
              ))}
            </div>
          ) : managers.length === 0 ? (
            <EmptyState
              title="No managers yet"
              description="Approve a partner application or authorise an existing customer account."
              icon={<Store className="h-5 w-5" />}
            />
          ) : (
            <div className="table-shell">
              <table>
                <thead>
                  <tr>
                    <th>Manager</th>
                    <th>Business</th>
                    <th>Packages</th>
                    <th>Bookings</th>
                    <th>Revenue</th>
                    <th>Status</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {managers.map((manager) => (
                    <tr key={manager.id}>
                      <td>
                        <p className="font-semibold text-ink">{manager.name}</p>
                        <p className="text-xs text-ink-muted">{manager.email}</p>
                      </td>
                      <td>
                        <p>{manager.businessName || "—"}</p>
                        <p className="text-[11px] text-ink-muted">{manager.phone || ""}</p>
                      </td>
                      <td>{manager.packageCount}</td>
                      <td>
                        {manager.bookingCount}
                        <span className="text-[10px] text-ink-muted"> ({manager.completedBookings} done)</span>
                      </td>
                      <td className="font-semibold text-ink">{formatBDT(manager.revenue)}</td>
                      <td>
                        <span
                          className={cn(
                            "chip",
                            manager.active
                              ? "border-olive-500/30 bg-olive-100 text-olive-700"
                              : "border-red-200 bg-red-50 text-red-700",
                          )}
                        >
                          {manager.active ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td>
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => void openDetail(manager)}
                            className="btn-quiet text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" /> View
                          </button>
                          <button
                            type="button"
                            onClick={() => void toggleActive(manager)}
                            disabled={busyId === manager.id}
                            className="btn-quiet text-xs"
                          >
                            {busyId === manager.id ? (
                              <Spinner />
                            ) : manager.active ? (
                              <UserX className="h-3.5 w-3.5" />
                            ) : (
                              <UserCheck className="h-3.5 w-3.5" />
                            )}
                            {manager.active ? "Deactivate" : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : loading ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="skeleton h-32 rounded-xl2" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          title="No pending applications"
          description="New partner applications will appear here for approval."
          icon={<BadgeCheck className="h-5 w-5" />}
        />
      ) : (
        <div className="space-y-4">
          {applications.map((application) => (
            <div key={application._id} className="rounded-xl2 border border-ink/10 bg-cream-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl">{application.businessName}</h3>
                  <p className="text-xs text-ink-muted">
                    {application.applicantName} · {application.email} · applied{" "}
                    {formatDate(application.createdAt)}
                  </p>
                </div>
                <span className="chip border-saffron-300 bg-saffron-100 text-saffron-600">
                  {application.experienceYears} yrs experience
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{application.description}</p>

              <div className="mt-3 grid gap-2 text-xs text-ink-muted sm:grid-cols-2">
                <p>Contact: {application.contactNumber}</p>
                <p>Address: {application.address}</p>
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Review note (optional)"
                  className="field-input flex-1"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-full bg-olive-500 px-4 py-2.5 text-xs font-semibold text-cream transition hover:bg-olive-700"
                    onClick={() => void reviewApplication(application, "approved")}
                    disabled={busyId === application._id}
                  >
                    {busyId === application._id ? <Spinner /> : <BadgeCheck className="h-3.5 w-3.5" />}
                    Approve
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-full border border-clay-500/40 px-4 py-2.5 text-xs font-semibold text-clay-600 transition hover:bg-clay-50"
                    onClick={() => void reviewApplication(application, "rejected")}
                    disabled={busyId === application._id}
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={detailLoading || Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.manager.businessName || detail?.manager.name || "Manager details"}
        description={detail ? `${detail.manager.email} · ${detail.packages.length} packages` : "Loading…"}
        size="lg"
      >
        {detailLoading ? (
          <div className="space-y-3">
            <div className="skeleton h-6 w-2/3" />
            <div className="skeleton h-24 w-full" />
            <div className="skeleton h-24 w-full" />
          </div>
        ) : detail ? (
          <div className="space-y-5">
            <div className="grid gap-3 text-xs sm:grid-cols-3">
              <div className="rounded-xl bg-cream p-3">
                <p className="text-ink-muted">Packages</p>
                <p className="mt-1 font-display text-xl">{detail.packages.length}</p>
              </div>
              <div className="rounded-xl bg-cream p-3">
                <p className="text-ink-muted">Recent bookings</p>
                <p className="mt-1 font-display text-xl">{detail.bookings.length}</p>
              </div>
              <div className="rounded-xl bg-cream p-3">
                <p className="text-ink-muted">Contact</p>
                <p className="mt-1 font-medium">{detail.manager.phone || "—"}</p>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Packages
              </p>
              {detail.packages.length === 0 ? (
                <p className="mt-2 text-xs text-ink-muted">No packages yet.</p>
              ) : (
                <ul className="mt-2 divide-y divide-ink/5 rounded-xl border border-ink/10">
                  {detail.packages.map((pkg) => (
                    <li key={pkg.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
                      <div>
                        <p className="font-medium">{pkg.name}</p>
                        <p className="text-[11px] text-ink-muted">
                          {pkg.menuItems} items · {pkg.isPublished ? "published" : "hidden"}
                        </p>
                      </div>
                      <span className="font-display">{formatBDT(pkg.pricePerPerson)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Recent bookings
              </p>
              {detail.bookings.length === 0 ? (
                <p className="mt-2 text-xs text-ink-muted">No bookings yet.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {detail.bookings.map((booking) => (
                    <li
                      key={booking.id}
                      className="flex flex-col gap-2 rounded-xl border border-ink/10 px-3 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-medium text-ink">{booking.customerName}</p>
                        <p className="text-ink-muted">
                          {booking.code} · {formatDate(booking.eventDate)} · {formatBDT(booking.totalAmount)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <BookingStatusBadge status={booking.status} />
                        <PaymentStatusBadge status={booking.paymentStatus} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
