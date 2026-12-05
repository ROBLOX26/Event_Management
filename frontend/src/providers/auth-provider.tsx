import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, setUnauthorizedHandler, tokenStore } from "@/lib/api";
import type { User } from "@/lib/types";

interface AuthContextValue {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<User>;
    register: (payload: { fullName: string; email: string; phone: string; password: string; organization?: string }) => Promise<User>;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const logout = useCallback(() => {
        tokenStore.clear();
        setUser(null);
    }, []);

    useEffect(() => {
        setUnauthorizedHandler(logout);
        if (!tokenStore.get()) {
            setLoading(false);
            return;
        }
        api.getProfile()
            .then(setUser)
            .catch(() => {
                tokenStore.clear();
                setUser(null);
            })
            .finally(() => setLoading(false));
    }, [logout]);

    const login = async (email: string, password: string) => {
        const res = await api.login(email, password);
        tokenStore.set(res.token);
        setUser(res.user);
        return res.user;
    };

    const register = async (payload: { fullName: string; email: string; phone: string; password: string; organization?: string }) => {
        const res = await api.register(payload);
        tokenStore.set(res.token);
        setUser(res.user);
        return res.user;
    };

    const refreshUser = async () => {
        const profile = await api.getProfile();
        setUser(profile);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
    return ctx;
}
