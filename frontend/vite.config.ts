import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: {
            "@": "/src",
        },
    },
    server: {
        port: 5173,
        proxy: {
            "/api": {
                target: "http://localhost:8080",
                configure: (proxy) => {
                    proxy.on("proxyReq", (proxyReq) => proxyReq.removeHeader("cookie"));
                },
            },
        },
    },
});
