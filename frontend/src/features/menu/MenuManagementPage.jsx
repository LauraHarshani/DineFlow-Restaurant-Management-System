import { useEffect, useMemo, useRef, useState } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import Button from "../../components/common/Button";
import Table from "../../components/common/Table";
import Toggle from "../../components/common/Toggle";
import StatusBadge from "../../components/common/StatusBadge";
import SearchBar from "../../components/common/SearchBar";
import Pagination from "../../components/common/Pagination";
import InputField from "../../components/common/InputField";
import Textarea from "../../components/common/Textarea";
import Checkbox from "../../components/common/Checkbox";
import {
  deleteMenuItem,
  DIETARY_TAG_OPTIONS,
  fetchMenuItems,
  MENU_CATEGORIES,
  saveMenuItem,
  toggleMenuAvailability,
} from "../../services/menuService";

const PAGE_SIZE = 4;

function createEmptyDraft() {
  return {
    id: null,
    name: "",
    category: "Burgers & Mains",
    basePrice: "",
    status: "available",
    description: "",
    image: "",
    sizes: [{ id: `sz-${Date.now()}`, name: "Standard", priceDelta: 0 }],
    addOns: [],
    dietaryTags: [],
  };
}

function toDraft(item) {
  return {
    id: item.id,
    name: item.name ?? "",
    category: item.category ?? "Burgers & Mains",
    basePrice: String(item.basePrice ?? ""),
    status: item.status ?? "available",
    description: item.description ?? "",
    image: item.image ?? "",
    sizes: Array.isArray(item.sizes) && item.sizes.length > 0 ? item.sizes : [],
    addOns: Array.isArray(item.addOns) ? item.addOns : [],
    dietaryTags: Array.isArray(item.dietaryTags) ? item.dietaryTags : [],
  };
}

export default function MenuManagementPage() {
  const fileInputRef = useRef(null);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [activeCategory, setActiveCategory] = useState("All Items");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(createEmptyDraft);
  const [formError, setFormError] = useState("");
  const [newAddOnName, setNewAddOnName] = useState("");
  const [newAddOnPrice, setNewAddOnPrice] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchMenuItems()
      .then((rows) => {
        if (!active) return;
        setItems(rows);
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

  const categoryCounts = useMemo(() => {
    const map = { "All Items": items.length };
    for (const cat of MENU_CATEGORIES.slice(1)) {
      map[cat] = items.filter((row) => row.category === cat).length;
    }
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((row) => {
      const matchesCat =
        activeCategory === "All Items" || row.category === activeCategory;
      const matchesQuery =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q) ||
        row.dietaryTags?.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });

    return [...list].sort((a, b) => {
      const dir = sortDirection === "asc" ? 1 : -1;
      if (sortBy === "basePrice") {
        return (Number(a.basePrice) - Number(b.basePrice)) * dir;
      }
      return String(a.name).localeCompare(String(b.name)) * dir;
    });
  }, [items, activeCategory, searchQuery, sortBy, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const paginatedItems = useMemo(() => {
    const safePage = Math.min(currentPage, totalPages);
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, currentPage, totalPages]);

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

  async function handleToggleAvailability(row, checked) {
    const updated = await toggleMenuAvailability(row.id, checked);
    setItems((prev) => prev.map((r) => (r.id === row.id ? updated : r)));
    if (draft.id === row.id) {
      setDraft((prev) => ({ ...prev, status: updated.status }));
    }
    setToast({
      variant: "success",
      message: `${row.name} marked as ${checked ? "Available" : "Sold Out"}.`,
    });
  }

  function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image must be 5MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((prev) => ({ ...prev, image: String(reader.result || "") }));
      setFormError("");
    };
    reader.readAsDataURL(file);
  }

  function handleAddSize() {
    setDraft((prev) => ({
      ...prev,
      sizes: [
        ...prev.sizes,
        {
          id: `sz-${Date.now()}-${prev.sizes.length}`,
          name: "",
          priceDelta: 0,
        },
      ],
    }));
  }

  function handleSizeChange(id, field, value) {
    setDraft((prev) => ({
      ...prev,
      sizes: prev.sizes.map((s) =>
        s.id === id
          ? {
              ...s,
              [field]: field === "priceDelta" ? Number(value) || 0 : value,
            }
          : s,
      ),
    }));
  }

  function handleRemoveSize(id) {
    setDraft((prev) => ({
      ...prev,
      sizes: prev.sizes.filter((s) => s.id !== id),
    }));
  }

  function handleAddCustomAddOn() {
    const name = newAddOnName.trim();
    if (!name) return;
    setDraft((prev) => ({
      ...prev,
      addOns: [
        ...prev.addOns,
        {
          id: `ao-${Date.now()}`,
          name,
          price: Number(newAddOnPrice) || 0,
          selected: true,
        },
      ],
    }));
    setNewAddOnName("");
    setNewAddOnPrice("");
  }

  function handleToggleAddOn(id) {
    setDraft((prev) => ({
      ...prev,
      addOns: prev.addOns.map((a) =>
        a.id === id ? { ...a, selected: !a.selected } : a,
      ),
    }));
  }

  function handleToggleDietary(tag) {
    setDraft((prev) => {
      const exists = prev.dietaryTags.includes(tag);
      return {
        ...prev,
        dietaryTags: exists
          ? prev.dietaryTags.filter((t) => t !== tag)
          : [...prev.dietaryTags, tag],
      };
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    const numericPrice = Number(draft.basePrice);
    if (!draft.name.trim()) {
      setFormError("Item name is required.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormError("Enter a valid base price greater than 0.");
      return;
    }

    setSaving(true);
    setFormError("");
    try {
      const payload = {
        ...draft,
        name: draft.name.trim(),
        basePrice: numericPrice,
        sizes: draft.sizes.filter((s) => s.name.trim()),
      };
      const saved = await saveMenuItem(payload);
      setItems((prev) => {
        const exists = prev.some((r) => r.id === saved.id);
        return exists
          ? prev.map((r) => (r.id === saved.id ? saved : r))
          : [saved, ...prev];
      });
      setSelectedId(saved.id);
      setDraft(toDraft(saved));
      setToast({
        variant: "success",
        message: payload.id ? "Menu item updated." : "Menu item added.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    await deleteMenuItem(targetId);
    const remaining = items.filter((r) => r.id !== targetId);
    setItems(remaining);
    setDeleteTarget(null);

    if (selectedId === targetId) {
      if (remaining.length > 0) {
        setSelectedId(remaining[0].id);
        setDraft(toDraft(remaining[0]));
      } else {
        handleStartCreate();
      }
    }
    setToast({ variant: "success", message: "Menu item deleted." });
  }

  const columns = [
    {
      key: "name",
      label: "DISH",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={
              row.image ||
              "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80"
            }
            alt={row.name}
            className="size-10 shrink-0 rounded-[6px] border border-[#E2E8F0] object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-[#0F172A]">
              {row.name}
            </p>
            <p className="truncate text-[12px] text-[#64748B]">
              {row.category} · {row.sizes?.length || 1} sizes
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "basePrice",
      label: "PRICE",
      sortable: true,
      render: (row) => (
        <span className="text-[13px] font-medium text-[#0F172A]">
          LKR {Number(row.basePrice).toLocaleString()}
        </span>
      ),
    },
    {
      key: "dietaryTags",
      label: "DIETARY",
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {(row.dietaryTags ?? []).slice(0, 2).map((tag) => (
            <StatusBadge
              key={tag}
              label={tag}
              variant={tag === "Vegetarian" ? "success" : "neutral"}
              showDot={false}
            />
          ))}
        </div>
      ),
    },
    {
      key: "available",
      label: "AVAILABLE",
      render: (row) => (
        <div onClick={(e) => e.stopPropagation()}>
          <Toggle
            checked={row.status !== "sold-out"}
            onChange={(checked) => handleToggleAvailability(row, checked)}
            aria-label={`Toggle availability for ${row.name}`}
          />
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

  const isInStock = draft.status !== "sold-out";

  return (
    <div className="space-y-5">
      {/* Top Category Tabs + Add Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {MENU_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setActiveCategory(category);
                  setCurrentPage(1);
                }}
                className={`h-[36px] rounded-[6px] border px-3.5 text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F1F5F9]"
                }`}
              >
                {category === "All Items"
                  ? `All Items (${categoryCounts["All Items"] ?? 0})`
                  : category}
              </button>
            );
          })}
        </div>

        <Button variant="primary" icon={<Plus />} onClick={handleStartCreate}>
          Add Menu Item
        </Button>
      </div>

      {/* Split Workspace: Table + Edit/Create Panel */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
        <div className="space-y-3 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#E2E8F0] bg-white p-4">
            <div className="w-full sm:w-72">
              <SearchBar
                value={searchQuery}
                onChange={(val) => {
                  setSearchQuery(val);
                  setCurrentPage(1);
                }}
                placeholder="Filter menu items..."
              />
            </div>
            <span className="text-[12px] text-[#64748B]">
              Showing {filteredItems.length} dishes
            </span>
          </div>

          <Table
            columns={columns}
            data={paginatedItems}
            rowKey="id"
            selectedRowKey={selectedId}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSort={handleSort}
            onRowClick={handleSelectRow}
            loading={loading}
            emptyTitle="No menu items found"
            emptyDescription="Try a different search keyword or add a new dish."
          />

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>

        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-5 xl:col-span-5"
        >
          <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                {draft.id ? "Edit Menu Item" : "Add Menu Item"}
              </h2>
              <p className="text-[12px] text-[#64748B]">
                Update pricing, variations, and dietary tags.
              </p>
            </div>
            <Toggle
              checked={isInStock}
              onChange={(checked) =>
                setDraft((prev) => ({
                  ...prev,
                  status: checked ? "available" : "sold-out",
                }))
              }
              label={isInStock ? "In Stock" : "Sold Out"}
            />
          </div>

          {formError && (
            <div className="rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[13px] text-[#B91C1C]">
              {formError}
            </div>
          )}

          {/* Dish Photography Upload */}
          <div className="flex items-center justify-between gap-3 rounded-[8px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={
                  draft.image ||
                  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80"
                }
                alt="Dish preview"
                className="size-12 shrink-0 rounded-[6px] object-cover border border-[#E2E8F0]"
              />
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-[#0F172A]">
                  Dish Photography
                </p>
                <p className="text-[11px] text-[#64748B]">
                  JPG or PNG, max 5MB (1:1 recommended)
                </p>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageUpload}
              className="hidden"
            />
            <Button
              variant="secondary"
              icon={<Upload />}
              onClick={() => fileInputRef.current?.click()}
            >
              Upload
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField
              label="Item Name"
              value={draft.name}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Truffle Mushroom Burger"
            />
            <InputField
              label="Base Price (LKR)"
              type="number"
              value={draft.basePrice}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, basePrice: e.target.value }))
              }
              placeholder="2400"
            />
          </div>

          <Textarea
            label="Description"
            rows={2}
            value={draft.description}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, description: e.target.value }))
            }
            placeholder="Short description for menu and QR ordering..."
          />

          {/* Sizes & Variations */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#334155]">
                Sizes & Variations
              </span>
              <button
                type="button"
                onClick={handleAddSize}
                className="text-[12px] font-medium text-[#2563EB] hover:underline cursor-pointer"
              >
                + Add Size
              </button>
            </div>
            {draft.sizes.map((size) => (
              <div key={size.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={size.name}
                  onChange={(e) =>
                    handleSizeChange(size.id, "name", e.target.value)
                  }
                  placeholder="Size name"
                  className="h-[38px] flex-1 rounded-[6px] border border-[#CBD5E1] px-3 text-[13px]"
                />
                <input
                  type="number"
                  value={size.priceDelta}
                  onChange={(e) =>
                    handleSizeChange(size.id, "priceDelta", e.target.value)
                  }
                  placeholder="+0"
                  className="h-[38px] w-24 rounded-[6px] border border-[#CBD5E1] px-2.5 text-[13px]"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveSize(size.id)}
                  aria-label="Remove size"
                  className="p-2 text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Optional Add-ons */}
          <div className="space-y-2">
            <span className="text-[13px] font-medium text-[#334155]">
              Optional Add-ons
            </span>
            <div className="flex flex-wrap gap-2">
              {draft.addOns.map((addon) => (
                <button
                  key={addon.id}
                  type="button"
                  onClick={() => handleToggleAddOn(addon.id)}
                  className={`rounded-[6px] border px-3 py-1.5 text-[12px] cursor-pointer ${
                    addon.selected
                      ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                      : "border-[#E2E8F0] bg-white text-[#475569]"
                  }`}
                >
                  {addon.name} (+LKR {addon.price})
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={newAddOnName}
                onChange={(e) => setNewAddOnName(e.target.value)}
                placeholder="New add-on name"
                className="h-[36px] flex-1 rounded-[6px] border border-[#CBD5E1] px-3 text-[12px]"
              />
              <input
                type="number"
                value={newAddOnPrice}
                onChange={(e) => setNewAddOnPrice(e.target.value)}
                placeholder="Price"
                className="h-[36px] w-24 rounded-[6px] border border-[#CBD5E1] px-2.5 text-[12px]"
              />
              <Button variant="secondary" onClick={handleAddCustomAddOn}>
                Add
              </Button>
            </div>
          </div>

          {/* Dietary & Allergen Tags */}
          <div className="space-y-2">
            <span className="text-[13px] font-medium text-[#334155]">
              Dietary & Allergen Tags
            </span>
            <div className="flex flex-wrap gap-2">
              {DIETARY_TAG_OPTIONS.map((tag) => (
                <Checkbox
                  key={tag}
                  label={tag}
                  checked={draft.dietaryTags.includes(tag)}
                  onChange={() => handleToggleDietary(tag)}
                />
              ))}
            </div>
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
                Delete Item
              </Button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={handleStartCreate}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                Save Menu Item
              </Button>
            </div>
          </div>
        </form>
      </div>

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-[10px] border border-[#E2E8F0] bg-white p-6 shadow-lg">
            <h3 className="text-[16px] font-semibold text-[#0F172A]">
              Delete Menu Item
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
