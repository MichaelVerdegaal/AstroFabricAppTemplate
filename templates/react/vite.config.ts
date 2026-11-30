import { rayfinLocalDev } from "@microsoft/rayfin-local-dev/vite";
import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";

export default defineConfig({
	// rayfinLocalDev only runs on the dev server: it serves rayfin.config.json, proxies API calls to the
	// Rayfin backend and signs in with your `rayfin login` account. Production builds are unaffected.
	plugins: [react(), rayfinLocalDev()],
	server: { host: "127.0.0.1", port: 5173, strictPort: true },
	preview: { host: "127.0.0.1", port: 5173, strictPort: true },
	build: { target: "es2022" },
});
