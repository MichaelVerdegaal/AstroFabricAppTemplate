import { expect, test } from "bun:test";
import { YAML } from "bun";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const template = join(root, "templates", "api-service");
const FRONTEND_RE = /\.(jsx|tsx)$/;
const SOURCE_ID_RE = /\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b/i;

function readText(directory: string, path: string): string {
	return readFileSync(join(directory, path), "utf8");
}

function listFiles(directory: string): string[] {
	return readdirSync(directory, { withFileTypes: true }).filter((entry) => entry.name !== "node_modules").flatMap((entry) =>
		entry.isDirectory()
			? listFiles(join(directory, entry.name)).map((path) => join(entry.name, path))
			: [entry.name],
	);
}

test("catalog entry resolves to a leaf manifest", (): void => {
	const catalog = YAML.parse(readText(root, "rayfin-template.yml"));
	expect(catalog.apiVersion).toBe("v1");
	expect(catalog.entries).toEqual([{ name: "api-service", path: "./templates/api-service" }]);
	const leaf = YAML.parse(readText(template, "rayfin-template.yml"));
	expect(leaf.entries).toEqual([{ name: "api-service", path: "." }]);
});

test("payload stays clean, source-free and Astro-only", (): void => {
	const files = listFiles(template);
	for (const file of files) {
		expect(FRONTEND_RE.test(file)).toBe(false);
		expect(file.split(/[\\/]/).some((part) =>
			["dist", ".astro", ".temp"].includes(part) ||
			part === ".env" || (part.startsWith(".env.") && part !== ".env.example"),
		)).toBe(false);
		expect(SOURCE_ID_RE.test(readText(template, file))).toBe(false);
	}
	const manifest = JSON.parse(readText(template, "package.json"));
	for (const [name, version] of Object.entries({ ...manifest.dependencies, ...manifest.devDependencies })) {
		if (name.startsWith("@microsoft/rayfin-")) expect(version).toBe("1.36.2");
		expect(name).not.toMatch(/react|vega|tailwind|chart/i);
	}
	expect(readText(template, "astro.config.mjs")).toContain('output: "static"');
});

test("auth and hosting are enabled without unused services", (): void => {
	const config = YAML.parse(readText(template, "rayfin/rayfin.yml"));
	expect(config.services.auth.enabled).toBe(true);
	expect(config.services.auth.fabric.enabled).toBe(true);
	expect(config.services.staticHosting.assetAccess).toBe("protected");
	expect(config.services.data.enabled).toBe(false);
	expect(config.services.functions.enabled).toBe(false);
	expect(config.connectors).toBeUndefined();
});

for (const directory of (process.env.ASTRO_SMOKE_DIRS ?? "").split(delimiter).filter(Boolean)) {
	test(`generated app contract: ${directory}`, (): void => {
		const manifest = JSON.parse(readText(directory, "package.json"));
		const config = YAML.parse(readText(directory, "rayfin/rayfin.yml"));
		expect(config.name).toBe(manifest.name);
		expect(config.id).toBe(manifest.name);
		expect(readText(directory, "README.md")).toContain(`# Build ${manifest.name}`);
		expect(readText(directory, "README.md")).not.toContain("{{PROJECT_NAME}}");
		expect(readText(directory, "AGENTS.md")).toBe(readText(template, "AGENTS.md"));
		expect(readText(directory, "src/lib/rayfin.ts")).toBe(readText(template, "src/lib/rayfin.ts"));
		expect(config.services.staticHosting.assetAccess).toBe("protected");
		for (const skill of ["rayfin", "rayfin-connectors", "rayfin-functions"]) {
			expect(existsSync(join(directory, ".agents", "skills", skill, "SKILL.md"))).toBe(true);
		}
		expect(JSON.parse(readText(directory, ".mcp.json")).mcpServers.rayfin).toBeDefined();
		for (const excluded of ["rayfin-template.yml", "tests", "notes", ".env"]) {
			expect(existsSync(join(directory, excluded))).toBe(false);
		}
		expect(readdirSync(directory).some((name) => name.startsWith(".env.") && name !== ".env.example")).toBe(false);
		expect(existsSync(join(directory, "dist/index.html"))).toBe(true);
	});
}