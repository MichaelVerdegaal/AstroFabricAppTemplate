import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const root = fileURLToPath(new URL("../", import.meta.url));
const template = join(root, "templates", "api-service");
const FRONTEND_RE = /\.(jsx|tsx)$/;
const SOURCE_ID_RE = /\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b/i;
const FORBIDDEN_DEPENDENCY_RE = /react|vega|tailwind|chart/i;
const GENERATED_TOKENS = join("src", "styles", "tokens.css");

function readText(directory, path) {
	return readFileSync(join(directory, path), "utf8");
}

function listFiles(directory) {
	return readdirSync(directory, { withFileTypes: true }).filter((entry) => entry.name !== "node_modules").flatMap((entry) =>
		entry.isDirectory()
			? listFiles(join(directory, entry.name)).map((path) => join(entry.name, path))
			: [entry.name],
	);
}

test("catalog entry resolves to a leaf manifest", () => {
	const catalog = parseYaml(readText(root, "rayfin-template.yml"));
	assert.equal(catalog.apiVersion, "v1");
	assert.deepEqual(catalog.entries, [{ name: "api-service", path: "./templates/api-service" }]);
	const leaf = parseYaml(readText(template, "rayfin-template.yml"));
	assert.deepEqual(leaf.entries, [{ name: "api-service", path: "." }]);
});

test("payload stays clean, source-free and Astro-only", () => {
	const files = listFiles(template);
	for (const file of files) {
		assert.equal(FRONTEND_RE.test(file), false, file);
		assert.equal(file.split(/[\\/]/).some((part) =>
			["dist", ".astro", ".temp"].includes(part) ||
			part === ".env" || (part.startsWith(".env.") && part !== ".env.example"),
		), false, file);
		assert.equal(SOURCE_ID_RE.test(readText(template, file)), false, file);
		assert.notEqual(file, GENERATED_TOKENS, "generated tokens must not ship in the payload");
		assert.doesNotMatch(file, /(^|[\\/])(bun\.lockb?|package-lock\.json)$/, file);
	}
	const manifest = JSON.parse(readText(template, "package.json"));
	for (const [name, version] of Object.entries({ ...manifest.dependencies, ...manifest.devDependencies })) {
		if (name.startsWith("@microsoft/rayfin-")) assert.equal(version, "1.36.2", name);
		assert.doesNotMatch(name, FORBIDDEN_DEPENDENCY_RE);
	}
	for (const script of Object.values(manifest.scripts)) assert.doesNotMatch(script, /\bbunx?\b/);
	assert.match(readText(template, "astro.config.mjs"), /output: "static"/);
});

test("design tokens build before dev, check and build", () => {
	const manifest = JSON.parse(readText(template, "package.json"));
	assert.ok(manifest.devDependencies["style-dictionary"]);
	assert.match(manifest.scripts.tokens, /^style-dictionary build --config style-dictionary.config.json$/);
	for (const script of ["predev", "precheck", "prebuild"]) assert.equal(manifest.scripts[script], "npm run tokens");
	assert.match(manifest.scripts["build:fabric"], /npm run build$/);
	const config = JSON.parse(readText(template, "style-dictionary.config.json"));
	const css = config.platforms.css;
	assert.equal(join(css.buildPath, css.files[0].destination), GENERATED_TOKENS);
	assert.ok(readdirSync(join(template, "tokens")).some((name) => name.endsWith(".json")));
	assert.match(readText(template, ".gitignore"), /^src\/styles\/tokens\.css$/m);
	assert.match(readText(template, "src/pages/index.astro"), /import "\.\.\/styles\/tokens\.css";/);
});

test("auth and hosting are enabled without unused services", () => {
	const config = parseYaml(readText(template, "rayfin/rayfin.yml"));
	assert.equal(config.services.auth.enabled, true);
	assert.equal(config.services.auth.fabric.enabled, true);
	assert.equal(config.services.staticHosting.assetAccess, "protected");
	assert.equal(config.services.staticHosting.buildCommand, "npm run build:fabric");
	assert.equal(config.services.data.enabled, false);
	assert.equal(config.services.functions.enabled, false);
	assert.equal(config.connectors, undefined);
});

for (const directory of (process.env.ASTRO_SMOKE_DIRS ?? "").split(delimiter).filter(Boolean)) {
	test(`generated app contract: ${directory}`, () => {
		const manifest = JSON.parse(readText(directory, "package.json"));
		const config = parseYaml(readText(directory, "rayfin/rayfin.yml"));
		assert.equal(config.name, manifest.name);
		assert.equal(config.id, manifest.name);
		assert.match(readText(directory, "README.md"), new RegExp(`# Build ${manifest.name}`));
		assert.doesNotMatch(readText(directory, "README.md"), /\{\{PROJECT_NAME\}\}/);
		assert.equal(readText(directory, "AGENTS.md"), readText(template, "AGENTS.md"));
		assert.equal(readText(directory, "src/lib/rayfin.ts"), readText(template, "src/lib/rayfin.ts"));
		assert.equal(config.services.staticHosting.assetAccess, "protected");
		for (const skill of ["rayfin", "rayfin-connectors", "rayfin-functions"]) {
			assert.ok(existsSync(join(directory, ".agents", "skills", skill, "SKILL.md")), skill);
		}
		assert.ok(JSON.parse(readText(directory, ".mcp.json")).mcpServers.rayfin);
		for (const excluded of ["rayfin-template.yml", "tests", "notes", ".env", "bun.lock"]) {
			assert.equal(existsSync(join(directory, excluded)), false, excluded);
		}
		assert.ok(existsSync(join(directory, "package-lock.json")));
		assert.equal(readdirSync(directory).some((name) => name.startsWith(".env.") && name !== ".env.example"), false);
		assert.match(readText(directory, GENERATED_TOKENS), /--color-accent-default:/);
		const built = listFiles(join(directory, "dist")).filter((file) => /\.(html|css)$/.test(file));
		assert.ok(built.includes("index.html"));
		assert.ok(built.some((file) => readText(join(directory, "dist"), file).includes("--color-accent-default")), "tokens missing from build output");
	});
}
