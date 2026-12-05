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
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Registered Users</h1>
                <p className="text-sm text-slate-500">Activate or suspend attendee and organizer accounts.</p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                            <th className="p-3">Name</th>
                            <th className="p-3">Email</th>
                            <th className="p-3">Organization</th>
                            <th className="p-3">Role</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u) => (
                            <tr key={u.id} className="border-b border-slate-100">
                                <td className="p-3 font-medium">{u.fullName}</td>
                                <td className="p-3 text-slate-600">{u.email}</td>
                                <td className="p-3 text-slate-600">{u.organization}</td>
                                <td className="p-3"><span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold">{u.role}</span></td>
                                <td className="p-3">
                                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                                        u.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                                    }`}>
                                        {u.status}
                                    </span>
                                </td>
                                <td className="p-3">
                                    {u.role !== "ADMIN" && (
                                        <button onClick={() => toggleStatus(u)} className="text-xs font-semibold text-sky-600 hover:underline">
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
