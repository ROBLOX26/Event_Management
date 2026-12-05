import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "@/components/layout";
import { AdminOverviewPage } from "@/pages/admin/overview";
import { ManageBookingsPage } from "@/pages/admin/manage-bookings";
import { ManageEventsPage } from "@/pages/admin/manage-events";
import { ManageUsersPage } from "@/pages/admin/manage-users";
import { BookingsPage } from "@/pages/bookings";
import { DashboardPage } from "@/pages/dashboard";
import { EventDetailPage } from "@/pages/event-detail";
import { EventsPage } from "@/pages/events";
import { LoginPage } from "@/pages/login";
import { NotificationsPage } from "@/pages/notifications";
import { ProfilePage } from "@/pages/profile";
import { RegisterPage } from "@/pages/register";
import { AuthProvider, useAuth } from "@/providers/auth-provider";
import { ToastProvider } from "@/providers/toast-provider";

function Protected({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();
    if (loading) return <div className="p-8 text-sm text-slate-500">Loading...</div>;
    if (!user) return <Navigate to="/login" replace />;
    return <>{children}</>;
}

function StaffOnly({ children }: { children: React.ReactNode }) {
    const { user } = useAuth();
    if (!user || (user.role !== "ADMIN" && user.role !== "ORGANIZER")) {
        return <Navigate to="/dashboard" replace />;
    }
    return <>{children}</>;
}

export function App() {
    return (
        <ToastProvider>
            <AuthProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route
                            element={
                                <Protected>
                                    <AppLayout />
                                </Protected>
                            }
                        >
                            <Route path="/dashboard" element={<DashboardPage />} />
                            <Route path="/events" element={<EventsPage />} />
                            <Route path="/events/:id" element={<EventDetailPage />} />
                            <Route path="/bookings" element={<BookingsPage />} />
                            <Route path="/notifications" element={<NotificationsPage />} />
                            <Route path="/profile" element={<ProfilePage />} />

                            <Route path="/admin" element={<StaffOnly><AdminOverviewPage /></StaffOnly>} />
                            <Route path="/admin/events" element={<StaffOnly><ManageEventsPage /></StaffOnly>} />
                            <Route path="/admin/bookings" element={<StaffOnly><ManageBookingsPage /></StaffOnly>} />
                            <Route path="/admin/users" element={<StaffOnly><ManageUsersPage /></StaffOnly>} />
                        </Route>
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                </BrowserRouter>
            </AuthProvider>
        </ToastProvider>
    );
}
export default App;
