import { useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/providers/toast-provider";

export function ProfilePage() {
    const { user, refreshUser } = useAuth();
    const { showToast } = useToast();
    const [fullName, setFullName] = useState(user?.fullName ?? "");
    const [phone, setPhone] = useState(user?.phone ?? "");
    const [organization, setOrganization] = useState(user?.organization ?? "");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");

    const saveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.updateProfile({ fullName, phone, organization });
            await refreshUser();
            showToast("Profile updated.");
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Update failed", "error");
        }
    };

    const savePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.changePassword(currentPassword, newPassword);
            setCurrentPassword("");
            setNewPassword("");
            showToast("Password changed.");
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Could not change password", "error");
        }
    };

    return (
        <div className="grid gap-6 md:grid-cols-2">
            <form onSubmit={saveProfile} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
                <h1 className="text-lg font-bold text-slate-900">Profile Details</h1>
                <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Full Name</label>
                    <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Phone</label>
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Organization</label>
                    <input value={organization} onChange={(e) => setOrganization(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <button className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700">
                    Save Changes
                </button>
            </form>

            <form onSubmit={savePassword} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
                <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Current Password</label>
                    <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">New Password</label>
                    <input type="password" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
                    Update Password
                </button>
            </form>
        </div>
    );
}
