import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import Button from "../../components/common/Button";
import Table from "../../components/common/Table";
import Toggle from "../../components/common/Toggle";
import StatusBadge from "../../components/common/StatusBadge";
import SearchBar from "../../components/common/SearchBar";
import Pagination from "../../components/common/Pagination";
import InputField from "../../components/common/InputField";
import {
  deletePromotion,
  fetchPromotions,
  PROMOTION_FILTERS,
  savePromotion,
} from "../../services/promotionService";

const PAGE_SIZE = 4;

function createEmptyDraft() {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: null,
    name: "",
    code: "",
    discountType: "percentage",
    discountValue: "",
    startDate: today,
    endDate: "",
    isActive: true,
  };
}

function toDraft(promo) {
  return {
    id: promo.id,
    name: promo.name ?? "",
    code: promo.code ?? "",
    discountType: promo.discountType ?? "percentage",
    discountValue: String(promo.discountValue ?? ""),
    startDate: promo.startDate ?? "",
    endDate: promo.endDate ?? "",
    isActive: promo.isActive ?? promo.status === "active",
  };
}

function formatDateShort(dateStr) {
  if (!dateStr) return "—";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
  });
}

function generatePromoCode() {
  const prefixes = ["DINE", "FLOW", "SAVE", "VIP", "FEAST"];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const suffix = Math.floor(10 + Math.random() * 89);
  return `${prefix}${suffix}`;
}

export default function DiscountManagementPage() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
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
    fetchPromotions()
      .then((rows) => {
        if (!active) return;
        setPromotions(rows);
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

  const filteredPromotions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = promotions.filter((row) => {
      const matchesFilter =
        activeFilter === "all" || row.status === activeFilter;
      const matchesQuery =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.code.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });

    return [...list].sort((a, b) => {
      const dir = sortDirection === "asc" ? 1 : -1;
      if (sortBy === "discountValue") {
        return (Number(a.discountValue) - Number(b.discountValue)) * dir;
      }
      return String(a.name).localeCompare(String(b.name)) * dir;
    });
  }, [promotions, activeFilter, searchQuery, sortBy, sortDirection]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPromotions.length / PAGE_SIZE),
  );
  const paginatedPromotions = useMemo(() => {
    const safePage = Math.min(currentPage, totalPages);
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPromotions.slice(start, start + PAGE_SIZE);
  }, [filteredPromotions, currentPage, totalPages]);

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
    const name = draft.name.trim();
    const code = draft.code.trim().toUpperCase();
    const value = Number(draft.discountValue);

    if (!name) {
      setFormError("Promotion name is required.");
      return;
    }
    if (!code) {
      setFormError("Promo code is required.");
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      setFormError("Enter a valid discount value greater than 0.");
      return;
    }
    if (draft.discountType === "percentage" && value > 100) {
      setFormError("Percentage discount cannot exceed 100%.");
      return;
    }
    if (!draft.startDate || !draft.endDate) {
      setFormError("Start date and end date are required.");
      return;
    }
    if (draft.endDate < draft.startDate) {
      setFormError("End date must be on or after the start date.");
      return;
    }

    setSaving(true);
    setFormError("");
    try {
      const saved = await savePromotion({
        id: draft.id,
        name,
        code,
        discountType: draft.discountType,
        discountValue: value,
        startDate: draft.startDate,
        endDate: draft.endDate,
        isActive: draft.isActive,
      });

      setPromotions((prev) => {
        const exists = prev.some((r) => r.id === saved.id);
        return exists
          ? prev.map((r) => (r.id === saved.id ? saved : r))
          : [saved, ...prev];
      });
      setSelectedId(saved.id);
      setDraft(toDraft(saved));
      setToast({
        message: draft.id
          ? "Promotion updated."
          : "Promotion created successfully.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    await deletePromotion(targetId);
    const remaining = promotions.filter((r) => r.id !== targetId);
    setPromotions(remaining);
    setDeleteTarget(null);

    if (selectedId === targetId) {
      if (remaining.length > 0) {
        setSelectedId(remaining[0].id);
        setDraft(toDraft(remaining[0]));
      } else {
        handleStartCreate();
      }
    }
    setToast({ message: "Promotion deleted." });
  }

  const columns = [
    {
      key: "name",
      label: "PROMOTION",
      sortable: true,
      render: (row) => (
        <div className="space-y-1">
          <p className="text-[13px] font-medium text-[#0F172A]">{row.name}</p>
          <span className="inline-block rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#334155]">
            {row.code}
          </span>
        </div>
      ),
    },
    {
      key: "discountValue",
      label: "DISCOUNT",
      sortable: true,
      render: (row) => (
        <span className="text-[13px] font-semibold text-[#0F172A]">
          {row.discountType === "percentage"
            ? `${row.discountValue}% OFF`
            : `LKR ${Number(row.discountValue).toLocaleString()} OFF`}
        </span>
      ),
    },
    {
      key: "validity",
      label: "VALIDITY",
      render: (row) => (
        <span className="text-[12px] text-[#475569]">
          {formatDateShort(row.startDate)} – {formatDateShort(row.endDate)}
        </span>
      ),
    },
    {
      key: "usage",
      label: "USAGE",
      render: (row) => (
        <span className="text-[12px] text-[#334155]">
          {row.usedCount} / {row.usageLimit}
        </span>
      ),
    },
    {
      key: "status",
      label: "STATUS",
      render: (row) => <StatusBadge status={row.status} showDot={false} />,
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
            aria-label={`Edit ${row.name}`}
            className="h-8 px-2.5"
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            variant="secondary"
            onClick={() => setDeleteTarget(row)}
            aria-label={`Delete ${row.name}`}
            className="h-8 px-2.5 text-[#DC2626]"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  const startIndex =
    filteredPromotions.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(currentPage * PAGE_SIZE, filteredPromotions.length);

  return (
    <div className="space-y-5">
      {/* Top Filter Tabs + Add Promotion Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-[8px] border border-[#E2E8F0] bg-white p-1">
          {PROMOTION_FILTERS.map((filter) => {
            const active = activeFilter === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => {
                  setActiveFilter(filter.key);
                  setCurrentPage(1);
                }}
                className={`h-[34px] rounded-[6px] px-3.5 text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#2563EB] text-white"
                    : "text-[#334155] hover:bg-[#F1F5F9]"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <Button variant="primary" icon={<Plus />} onClick={handleStartCreate}>
          Add Promotion
        </Button>
      </div>

      {/* Split Workspace: Promotions Table + Edit/Create Panel */}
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
                placeholder="Search promo code or title..."
              />
            </div>
            <span className="text-[12px] text-[#64748B]">
              {filteredPromotions.length} promotions
            </span>
          </div>

          <Table
            columns={columns}
            data={paginatedPromotions}
            rowKey="id"
            selectedRowKey={selectedId}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSort={handleSort}
            onRowClick={handleSelectRow}
            loading={loading}
            emptyTitle="No promotions found"
            emptyDescription="Try another filter or create a new promotional offer."
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[12px] text-[#64748B]">
              Showing {startIndex}–{endIndex} of {filteredPromotions.length}
            </span>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>

        {/* Right Side: Edit / Create Promotion Card */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-5 xl:col-span-5"
        >
          <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                {draft.id ? "Edit Promotion" : "Add Promotion"}
              </h2>
              <p className="text-[12px] text-[#64748B]">
                Configure discount rules and dates
              </p>
            </div>
            <Toggle
              checked={draft.isActive}
              onChange={(checked) =>
                setDraft((prev) => ({ ...prev, isActive: checked }))
              }
              label="Active"
            />
          </div>

          {formError && (
            <div className="rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[13px] text-[#B91C1C]">
              {formError}
            </div>
          )}

          <InputField
            label="Promotion Name"
            value={draft.name}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder="Weekend Dine-In Special"
          />

          {/* Promo Code + Generate Button */}
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <InputField
                label="Promo Code"
                value={draft.code}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    code: e.target.value.toUpperCase(),
                  }))
                }
                placeholder="WEEKEND20"
              />
            </div>
            <Button
              variant="secondary"
              onClick={() =>
                setDraft((prev) => ({ ...prev, code: generatePromoCode() }))
              }
            >
              Generate
            </Button>
          </div>

          {/* Discount Type Segmented Toggle */}
          <div className="space-y-1.5">
            <span className="block text-[13px] font-medium text-[#334155]">
              Discount Type
            </span>
            <div className="grid grid-cols-2 rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] p-1">
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({ ...prev, discountType: "percentage" }))
                }
                className={`h-[36px] rounded-[5px] text-[13px] font-medium transition-colors cursor-pointer ${
                  draft.discountType === "percentage"
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "text-[#334155] hover:bg-white"
                }`}
              >
                Percentage
              </button>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({ ...prev, discountType: "fixed" }))
                }
                className={`h-[36px] rounded-[5px] text-[13px] font-medium transition-colors cursor-pointer ${
                  draft.discountType === "fixed"
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "text-[#334155] hover:bg-white"
                }`}
              >
                Fixed Amount
              </button>
            </div>
          </div>

          <InputField
            label={
              draft.discountType === "percentage"
                ? "Discount Value (%)"
                : "Discount Value (LKR)"
            }
            type="number"
            value={draft.discountValue}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, discountValue: e.target.value }))
            }
            placeholder={draft.discountType === "percentage" ? "20" : "500"}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField
              label="Start Date"
              type="date"
              value={draft.startDate}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, startDate: e.target.value }))
              }
            />
            <InputField
              label="End Date"
              type="date"
              value={draft.endDate}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, endDate: e.target.value }))
              }
            />
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-4">
            {draft.id ? (
              <Button
                variant="danger"
                onClick={() =>
                  setDeleteTarget({ id: draft.id, name: draft.name })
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
                Save Promotion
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
              Delete Promotion
            </h3>
            <p className="mt-2 text-[14px] text-[#64748B]">
              Are you sure you want to delete &quot;{deleteTarget.name}&quot;?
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
