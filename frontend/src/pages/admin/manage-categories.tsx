import { Plus, Tag } from "lucide-react";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import type { CategoryItem } from "@/lib/types";
import { useToast } from "@/providers/toast-provider";

export function ManageCategoriesPage() {
    const [categories, setCategories] = useState<CategoryItem[]>([]);
    const [form, setForm] = useState({ code: "", name: "", description: "", pricingNote: "", active: true });
    const [showForm, setShowForm] = useState(false);
    const { showToast } = useToast();

    const load = () => {
        api.admin.listCategories().then(setCategories);
    };

    useEffect(() => {
        load();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.admin.createCategory(form);
            showToast("Category created!");
            setForm({ code: "", name: "", description: "", pricingNote: "", active: true });
            setShowForm(false);
            load();
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Could not create category", "error");
        }
    };

    const toggleActive = async (cat: CategoryItem) => {
        try {
            await api.admin.updateCategory(cat.id, {
                code: cat.code,
                name: cat.name,
                description: cat.description ?? "",
                pricingNote: cat.pricingNote ?? "",
                active: !cat.active,
            });
            showToast(`${cat.name} ${!cat.active ? "activated" : "paused"}`);
            load();
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Update failed", "error");
        }
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#8A8FA8]">
                    Configure event categories, pricing descriptions, and visibility.
                </p>
                <button
                    onClick={() => setShowForm((s) => !s)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-pink-500/20"
                >
                    <Plus className="h-4 w-4" />
                    {showForm ? "Close" : "Add Category"}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleCreate} className="vx-scale-in grid gap-4 rounded-2xl border border-[#ECEAF6] bg-white p-5 sm:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-xs font-bold text-[#4E5273]">Code</label>
                        <input
                            required
                            placeholder="e.g., MEETUP"
                            value={form.code}
                            onChange={(e) => setForm({ ...form, code: e.target.value })}
                            className="w-full rounded-xl border border-[#ECEAF6] bg-[#F6F5FB] px-3.5 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-bold text-[#4E5273]">Display Name</label>
                        <input
                            required
                            placeholder="e.g., Community Meetup"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className="w-full rounded-xl border border-[#ECEAF6] bg-[#F6F5FB] px-3.5 py-2 text-sm"
                        />
                    </div>
                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-bold text-[#4E5273]">Description</label>
                        <input
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            className="w-full rounded-xl border border-[#ECEAF6] bg-[#F6F5FB] px-3.5 py-2 text-sm"
                        />
                    </div>
                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-bold text-[#4E5273]">Pricing Note</label>
                        <input
                            value={form.pricingNote}
                            onChange={(e) => setForm({ ...form, pricingNote: e.target.value })}
                            className="w-full rounded-xl border border-[#ECEAF6] bg-[#F6F5FB] px-3.5 py-2 text-sm"
                        />
                    </div>
                    <div className="flex justify-end sm:col-span-2">
                        <button className="rounded-full bg-[#262B5C] px-5 py-2 text-xs font-bold text-white">
                            Save Category
                        </button>
                    </div>
                </form>
            )}

            <div className="vx-stagger grid gap-4 md:grid-cols-2">
                {categories.map((c) => (
                    <div key={c.id} className="flex items-start justify-between gap-4 rounded-2xl border border-[#ECEAF6] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,92,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#E255F2]/40 hover:shadow-[0_12px_26px_rgba(226,85,242,0.10)]">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#FBE9FD] px-2.5 py-0.5 text-[11px] font-bold text-[#CD3CE0]">
                                    <Tag className="h-3 w-3" />
                                    {c.code}
                                </span>
                                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${c.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                                    {c.active ? "ACTIVE" : "PAUSED"}
                                </span>
                            </div>
                            <h2 className="mt-2 text-base font-extrabold text-[#1B1B3A]">{c.name}</h2>
                            <p className="mt-1 text-xs text-[#4E5273]">{c.description || "—"}</p>
                            {c.pricingNote && <div className="mt-1.5 text-[11px] font-semibold text-[#262B5C]">{c.pricingNote}</div>}
                        </div>
                        <button
                            onClick={() => toggleActive(c)}
                            className="rounded-full bg-[#F3F2FA] px-3 py-1.5 text-[11px] font-bold text-[#262B5C] hover:bg-[#E7E5F4]"
                        >
                            {c.active ? "Pause" : "Activate"}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
