import { defineConfig } from "astro/config";

export default defineConfig({
	output: "static",
	vite: {
		envPrefix: ["PUBLIC_", "VITE_RAYFIN_", "VITE_FABRIC_"],
		server: { strictPort: true },
	},
	server: { host: "127.0.0.1", port: 5173 },
});