import react from "@vitejs/plugin-react";
import { env } from "node:process";
import { defineConfig } from "vite";

const springBoot = env.SPRING_BOOT_ORIGIN || "http://localhost:8081";

export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            "/api": springBoot,
            "/login": springBoot,
            "/logout": springBoot,
            "/default-ui.css": springBoot,
        },
    },
});
