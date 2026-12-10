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
        <div className="vx-stagger grid gap-6 md:grid-cols-2">
            <form
                onSubmit={saveProfile}
                className="space-y-4 rounded-2xl border border-[#EFEFF7] bg-white p-6 shadow-[0_6px_22px_rgba(37,43,97,0.04)] transition duration-200 hover:shadow-[0_12px_28px_rgba(38,43,92,0.08)]"
            >
                <h2 className="text-base font-extrabold text-[#1C214C]">Profile Details</h2>
                <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Full Name</label>
                    <input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                    />
                </div>
                <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Phone</label>
                    <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                    />
                </div>
                <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Organization</label>
                    <input
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                    />
                </div>
                <button className="rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-pink-500/20">
                    Save Changes
                </button>
            </form>

            <form
                onSubmit={savePassword}
                className="space-y-4 rounded-2xl border border-[#EFEFF7] bg-white p-6 shadow-[0_6px_22px_rgba(37,43,97,0.04)]"
            >
                <h2 className="text-base font-extrabold text-[#1C214C]">Change Password</h2>
                <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Current Password</label>
                    <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                    />
                </div>
                <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">New Password</label>
                    <input
                        type="password"
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                    />
                </div>
                <button className="rounded-full bg-[#252B61] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#1C214C]">
                    Update Password
                </button>
            </form>
        </div>
    );
}
