import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import Button from "../../components/common/Button";
import Table from "../../components/common/Table";
import StatusBadge from "../../components/common/StatusBadge";
import SearchBar from "../../components/common/SearchBar";
import Pagination from "../../components/common/Pagination";
import InputField from "../../components/common/InputField";
import {
  CUSTOMER_SEGMENTS,
  deleteCustomer,
  fetchCustomers,
  saveCustomer,
} from "../../services/customerService";

const PAGE_SIZE = 4;

function createEmptyDraft() {
  return {
    id: null,
    fullName: "",
    phone: "",
    email: "",
    ordersCount: 0,
    lifetimeSpend: 0,
    loyaltyTier: "Silver",
    loyaltyPoints: 0,
    recentOrders: [],
  };
}

function toDraft(customer) {
  return {
    id: customer.id,
    fullName: customer.fullName ?? "",
    phone: customer.phone ?? "",
    email: customer.email ?? "",
    ordersCount: customer.ordersCount ?? 0,
    lifetimeSpend: customer.lifetimeSpend ?? 0,
    loyaltyTier: customer.loyaltyTier ?? "Silver",
    loyaltyPoints: customer.loyaltyPoints ?? 0,
    recentOrders: Array.isArray(customer.recentOrders)
      ? customer.recentOrders
      : [],
  };
}

function getTierVariant(tier) {
  if (tier === "VIP") return "info";
  if (tier === "Gold") return "warning";
  return "neutral";
}

export default function CustomerManagementPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [activeSegment, setActiveSegment] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("fullName");
  const [sortDirection, setSortDirection] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(createEmptyDraft);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchCustomers()
      .then((rows) => {
        if (!active) return;
        setCustomers(rows);
        if (rows.length > 0) {
          setSelectedId(rows[0].id);
          setDraft(toDraft(rows[0]));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = customers.filter((row) => {
      const matchesSegment =
        activeSegment === "all" ||
        (activeSegment === "vip" &&
          (row.loyaltyTier === "VIP" || row.loyaltyTier === "Gold")) ||
        (activeSegment === "new" && (row.isNew || row.ordersCount <= 5));

      const matchesQuery =
        !q ||
        row.fullName.toLowerCase().includes(q) ||
        row.phone.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q);

      return matchesSegment && matchesQuery;
    });

    return [...list].sort((a, b) => {
      const dir = sortDirection === "asc" ? 1 : -1;
      if (sortBy === "ordersCount") {
        return (Number(a.ordersCount) - Number(b.ordersCount)) * dir;
      }
      if (sortBy === "lifetimeSpend") {
        return (Number(a.lifetimeSpend) - Number(b.lifetimeSpend)) * dir;
      }
      return String(a.fullName).localeCompare(String(b.fullName)) * dir;
    });
  }, [customers, activeSegment, searchQuery, sortBy, sortDirection]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / PAGE_SIZE),
  );
  const paginatedCustomers = useMemo(() => {
    const safePage = Math.min(currentPage, totalPages);
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredCustomers.slice(start, start + PAGE_SIZE);
  }, [filteredCustomers, currentPage, totalPages]);

  function handleSort(columnKey) {
    if (sortBy === columnKey) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(columnKey);
      setSortDirection("asc");
    }
  }

  function handleSelectRow(row) {
    setSelectedId(row.id);
    setDraft(toDraft(row));
    setFormError("");
  }

  function handleStartCreate() {
    setSelectedId(null);
    setDraft(createEmptyDraft());
    setFormError("");
  }

  async function handleSave(e) {
    e.preventDefault();
    const fullName = draft.fullName.trim();
    const phone = draft.phone.trim();
    const email = draft.email.trim();

    if (!fullName) {
      setFormError("Full name is required.");
      return;
    }
    if (!phone) {
      setFormError("Phone number is required.");
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Enter a valid email address.");
      return;
    }

    setSaving(true);
    setFormError("");
    try {
      const saved = await saveCustomer({
        id: draft.id,
        fullName,
        phone,
        email,
      });

      setCustomers((prev) => {
        const exists = prev.some((r) => r.id === saved.id);
        return exists
          ? prev.map((r) => (r.id === saved.id ? saved : r))
          : [saved, ...prev];
      });
      setSelectedId(saved.id);
      setDraft(toDraft(saved));
      setToast({
        message: draft.id
          ? "Customer profile updated."
          : "Customer registered successfully.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    await deleteCustomer(targetId);
    const remaining = customers.filter((r) => r.id !== targetId);
    setCustomers(remaining);
    setDeleteTarget(null);

    if (selectedId === targetId) {
      if (remaining.length > 0) {
        setSelectedId(remaining[0].id);
        setDraft(toDraft(remaining[0]));
      } else {
        handleStartCreate();
      }
    }
    setToast({ message: "Customer removed." });
  }

  const columns = [
    {
      key: "fullName",
      label: "CUSTOMER",
      sortable: true,
      render: (row) => (
        <span className="text-[13px] font-medium text-[#0F172A]">
          {row.fullName}
        </span>
      ),
    },
    {
      key: "contact",
      label: "CONTACT",
      render: (row) => (
        <div className="min-w-0 leading-tight">
          <p className="text-[13px] text-[#334155]">{row.phone}</p>
          <p className="truncate text-[12px] text-[#64748B]">{row.email}</p>
        </div>
      ),
    },
    {
      key: "ordersCount",
      label: "ORDERS",
      sortable: true,
      render: (row) => (
        <span className="text-[13px] text-[#334155]">{row.ordersCount}</span>
      ),
    },
    {
      key: "lifetimeSpend",
      label: "SPENT",
      sortable: true,
      render: (row) => (
        <span className="text-[13px] font-medium text-[#0F172A]">
          LKR {Number(row.lifetimeSpend).toLocaleString()}
        </span>
      ),
    },
    {
      key: "loyalty",
      label: "LOYALTY",
      render: (row) => (
        <div className="flex flex-col items-start gap-1">
          <StatusBadge
            label={row.loyaltyTier}
            variant={getTierVariant(row.loyaltyTier)}
            showDot={false}
          />
          <span className="text-[11px] text-[#64748B]">
            {Number(row.loyaltyPoints).toLocaleString()} pts
          </span>
        </div>
      ),
    },
    {
      key: "actions",
      label: "ACTIONS",
      render: (row) => (
        <div
          className="flex items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="secondary"
            onClick={() => handleSelectRow(row)}
            aria-label={`Edit ${row.fullName}`}
            className="h-8 px-2.5"
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            variant="secondary"
            onClick={() => setDeleteTarget(row)}
            aria-label={`Delete ${row.fullName}`}
            className="h-8 px-2.5 text-[#DC2626]"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  const startIndex =
    filteredCustomers.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(currentPage * PAGE_SIZE, filteredCustomers.length);

  return (
    <div className="space-y-5">
      {/* Top Segment Tabs + Add Customer Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-[8px] border border-[#E2E8F0] bg-white p-1">
          {CUSTOMER_SEGMENTS.map((segment) => {
            const active = activeSegment === segment.key;
            return (
              <button
                key={segment.key}
                type="button"
                onClick={() => {
                  setActiveSegment(segment.key);
                  setCurrentPage(1);
                }}
                className={`h-[34px] rounded-[6px] px-3.5 text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#2563EB] text-white"
                    : "text-[#334155] hover:bg-[#F1F5F9]"
                }`}
              >
                {segment.label}
              </button>
            );
          })}
        </div>

        <Button variant="primary" icon={<Plus />} onClick={handleStartCreate}>
          Add Customer
        </Button>
      </div>

      {/* Split Workspace: Customer Table + Profile Panel */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#E2E8F0] bg-white p-4">
            <div className="w-full sm:w-72">
              <SearchBar
                value={searchQuery}
                onChange={(val) => {
                  setSearchQuery(val);
                  setCurrentPage(1);
                }}
                placeholder="Search name, phone, or email..."
              />
            </div>
            <span className="text-[12px] text-[#64748B]">
              {filteredCustomers.length.toLocaleString()} customers
            </span>
          </div>

          <Table
            columns={columns}
            data={paginatedCustomers}
            rowKey="id"
            selectedRowKey={selectedId}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSort={handleSort}
            onRowClick={handleSelectRow}
            loading={loading}
            emptyTitle="No customers found"
            emptyDescription="Try searching with another name, phone number, or email."
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[12px] text-[#64748B]">
              Showing {startIndex}–{endIndex} of {filteredCustomers.length}
            </span>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>

        {/* Right Side: Customer Profile / Registration Form */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-5 xl:col-span-5"
        >
          <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                {draft.id ? "Customer Profile" : "Add Customer"}
              </h2>
              <p className="text-[12px] text-[#64748B]">
                {draft.id
                  ? "Edit details & review recent orders"
                  : "Register a new customer for orders and loyalty rewards"}
              </p>
            </div>
            {draft.id && (
              <StatusBadge
                label={`${draft.loyaltyTier} Tier`}
                variant={getTierVariant(draft.loyaltyTier)}
                showDot={false}
              />
            )}
          </div>

          {formError && (
            <div className="rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[13px] text-[#B91C1C]">
              {formError}
            </div>
          )}

          <InputField
            label="Full Name"
            value={draft.fullName}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, fullName: e.target.value }))
            }
            placeholder="Nethmi Perera"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField
              label="Phone Number"
              value={draft.phone}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, phone: e.target.value }))
              }
              placeholder="+94 77 412 8890"
            />
            <InputField
              label="Email Address"
              type="email"
              value={draft.email}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, email: e.target.value }))
              }
              placeholder="nethmi.p@gmail.com"
            />
          </div>

          {/* Loyalty Balance & Lifetime Spend Summary */}
          {draft.id && (
            <div className="grid grid-cols-2 gap-3 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-[#64748B]">
                  LOYALTY BALANCE
                </p>
                <p className="mt-1 text-[18px] font-semibold text-[#2563EB]">
                  {Number(draft.loyaltyPoints).toLocaleString()} pts
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-[#64748B]">
                  LIFETIME SPEND
                </p>
                <p className="mt-1 text-[18px] font-semibold text-[#0F172A]">
                  LKR {Number(draft.lifetimeSpend).toLocaleString()}
                </p>
              </div>
            </div>
          )}

          {/* Recent Order History */}
          {draft.id && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold uppercase tracking-wide text-[#334155]">
                  RECENT ORDER HISTORY
                </span>
                <span className="text-[12px] text-[#64748B]">
                  {draft.ordersCount} total orders
                </span>
              </div>

              {draft.recentOrders.length === 0 ? (
                <div className="rounded-[8px] border border-dashed border-[#CBD5E1] p-4 text-center text-[13px] text-[#64748B]">
                  No orders placed yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {draft.recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-[8px] border border-[#E2E8F0] bg-white p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] font-semibold text-[#0F172A]">
                            {order.id}
                          </span>
                          <StatusBadge
                            label={order.status}
                            variant="success"
                            showDot={false}
                          />
                        </div>
                        <span className="text-[13px] font-semibold text-[#0F172A]">
                          LKR {Number(order.amount).toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] text-[#334155]">
                        {order.items}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">
                        {order.date} · {order.orderType}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-4">
            {draft.id ? (
              <Button
                variant="danger"
                onClick={() =>
                  setDeleteTarget({ id: draft.id, fullName: draft.fullName })
                }
              >
                Delete
              </Button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={handleStartCreate}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                Save Customer
              </Button>
            </div>
          </div>
        </form>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-[10px] border border-[#E2E8F0] bg-white p-6 shadow-lg">
            <h3 className="text-[16px] font-semibold text-[#0F172A]">
              Delete Customer
            </h3>
            <p className="mt-2 text-[14px] text-[#64748B]">
              Are you sure you want to remove &quot;{deleteTarget.fullName}
              &quot; from customer records?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleConfirmDelete}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-[8px] border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-3 text-[13px] font-medium text-[#15803D] shadow-md">
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[#15803D] hover:opacity-75 cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
