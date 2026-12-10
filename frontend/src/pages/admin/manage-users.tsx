import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import type { User, UserStatus } from "@/lib/types";
import { useToast } from "@/providers/toast-provider";

export function ManageUsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const { showToast } = useToast();

    const load = () => {
        api.admin.listUsers().then(setUsers);
    };

    useEffect(() => {
        load();
    }, []);

    const toggleStatus = async (u: User) => {
        const next: UserStatus = u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
        try {
            await api.admin.updateUserStatus(u.id, next);
            showToast(`${u.fullName} is now ${next}`);
            load();
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Update failed", "error");
        }
    };

    return (
        <div className="space-y-5">
            <p className="text-xs font-medium text-[#8B8FA8]">
                Activate or suspend attendee and organizer accounts.
            </p>

            <div className="vx-scale-in overflow-x-auto rounded-2xl border border-[#EFEFF7] bg-white shadow-[0_6px_22px_rgba(37,43,97,0.04)]">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#F2F1FA] bg-[#F8F7FC] text-xs font-bold text-[#5B5E7D]">
                        <tr>
                            <th className="p-3.5">Name</th>
                            <th className="p-3.5">Email</th>
                            <th className="p-3.5">Organization</th>
                            <th className="p-3.5">Role</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u) => (
                            <tr key={u.id} className="border-b border-[#F4F3FA] hover:bg-[#FCFBFF]">
                                <td className="p-3.5 font-bold text-[#1C214C]">{u.fullName}</td>
                                <td className="p-3.5 text-xs text-[#6E7292]">{u.email}</td>
                                <td className="p-3.5 text-xs text-[#6E7292]">{u.organization}</td>
                                <td className="p-3.5">
                                    <span className="rounded-full bg-[#F3F2FA] px-2.5 py-1 text-[11px] font-bold text-[#3B3F6B]">
                                        {u.role}
                                    </span>
                                </td>
                                <td className="p-3.5">
                                    <span
                                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                            u.status === "ACTIVE"
                                                ? "bg-emerald-50 text-emerald-700"
                                                : "bg-rose-50 text-rose-600"
                                        }`}
                                    >
                                        {u.status}
                                    </span>
                                </td>
                                <td className="p-3.5">
                                    {u.role !== "ADMIN" && (
                                        <button
                                            onClick={() => toggleStatus(u)}
                                            className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                                                u.status === "ACTIVE"
                                                    ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                                                    : "bg-[#FDF2FA] text-[#EA47C8] hover:bg-[#FCE7F3]"
                                            }`}
                                        >
                                            {u.status === "ACTIVE" ? "Suspend" : "Activate"}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
