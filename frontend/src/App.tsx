import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "@/components/layout";
import { PublicLayout } from "@/components/public-layout";
import { AboutPage } from "@/pages/about";
import { ManageBookingsPage } from "@/pages/admin/manage-bookings";
import { ManageCategoriesPage } from "@/pages/admin/manage-categories";
import { ManageEventsPage } from "@/pages/admin/manage-events";
import { ManagePaymentsPage } from "@/pages/admin/manage-payments";
import { ManageUsersPage } from "@/pages/admin/manage-users";
import { AdminOverviewPage } from "@/pages/admin/overview";
import { AdminReportsPage } from "@/pages/admin/reports";
import { BookingsPage } from "@/pages/bookings";
import { ContactPage } from "@/pages/contact";
import { DashboardPage } from "@/pages/dashboard";
import { EventDetailPage } from "@/pages/event-detail";
import { EventsPage } from "@/pages/events";
import { HomePage } from "@/pages/home";
import { LoginPage } from "@/pages/login";
import { NotificationsPage } from "@/pages/notifications";
import { PaymentsPage } from "@/pages/payments";
import { ProfilePage } from "@/pages/profile";
import { RegisterPage } from "@/pages/register";
import { ReviewsPage } from "@/pages/reviews";
import { TicketsPage } from "@/pages/tickets";
import { AuthProvider, useAuth } from "@/providers/auth-provider";
import { ThemeProvider } from "@/providers/theme-provider";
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
        <ThemeProvider>
            <ToastProvider>
                <AuthProvider>
                    <BrowserRouter>
                    <Routes>
                        {/* Public Website Routes */}
                        <Route element={<PublicLayout />}>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/contact" element={<ContactPage />} />
                            <Route path="/explore" element={<EventsPage />} />
                            <Route path="/explore/:id" element={<EventDetailPage />} />
                        </Route>

                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />

                        {/* Authenticated User & Staff Dashboard Routes */}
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
                            <Route path="/tickets" element={<TicketsPage />} />
                            <Route path="/payments" element={<PaymentsPage />} />
                            <Route path="/reviews" element={<ReviewsPage />} />
                            <Route path="/notifications" element={<NotificationsPage />} />
                            <Route path="/profile" element={<ProfilePage />} />

                            <Route path="/admin" element={<StaffOnly><AdminOverviewPage /></StaffOnly>} />
                            <Route path="/admin/events" element={<StaffOnly><ManageEventsPage /></StaffOnly>} />
                            <Route path="/admin/categories" element={<StaffOnly><ManageCategoriesPage /></StaffOnly>} />
                            <Route path="/admin/bookings" element={<StaffOnly><ManageBookingsPage /></StaffOnly>} />
                            <Route path="/admin/payments" element={<StaffOnly><ManagePaymentsPage /></StaffOnly>} />
                            <Route path="/admin/reports" element={<StaffOnly><AdminReportsPage /></StaffOnly>} />
                            <Route path="/admin/users" element={<StaffOnly><ManageUsersPage /></StaffOnly>} />
                        </Route>
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </BrowserRouter>
            </AuthProvider>
        </ToastProvider>
        </ThemeProvider>
    );
}
export default App;
