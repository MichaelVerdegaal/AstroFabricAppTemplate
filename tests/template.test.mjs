import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const root = fileURLToPath(new URL("../", import.meta.url));
const template = join(root, "templates", "react");
const SOURCE_ID_RE = /\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b/i;
const FORBIDDEN_DEPENDENCY_RE = /tailwind|postcss|astro|styled-components|emotion/i;
const TAILWIND_RE = /@tailwind|@import\s+["']tailwindcss/;
const SKILL_PATH = join(".github", "skills", "rayfin", "SKILL.md");
const ACTION_PIN_RE = /^\s*-?\s*uses:\s*(\S+)/gm;
const FULL_SHA_RE = /@[0-9a-f]{40}$/;
const RELEASE_REF_RE = /AstroFabricAppTemplate\.git#(v\d+\.\d+\.\d+)/;
const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FRONTMATTER_RE = /^---\n([\s\S]*?)\n---\n/;
const PROJECT_SKILLS = ["fabric-auth", "dfg-design-system"];
const ORGANIZATION_SKILLS = ["app-intake", "approved-data-use", "solution-review", "release-request", "handoff-and-support"];
const SKILL_VERSION_RE = /^\s*version:\s*"?([\d.]+)"?\s*$/m;
const GENERATED_TOKENS = join("src", "styles", "tokens.css");
const DFG_STYLESHEETS = ["dfg.css", "dfg-dark.css"].map((name) => join("src", "styles", name));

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
	assert.deepEqual(catalog.entries, [{ name: "react", path: "./templates/react" }]);
	const leaf = parseYaml(readText(template, "rayfin-template.yml"));
	assert.deepEqual(leaf.entries, [{ name: "react", path: "." }]);
});

test("payload stays clean, source-free and Tailwind-free", () => {
	const files = listFiles(template);
	for (const file of files) {
		assert.doesNotMatch(file, /\.astro$/, file);
		assert.equal(file.split(/[\\/]/).some((part) =>
			["dist", ".astro", ".temp"].includes(part) ||
			part === ".env" || (part.startsWith(".env.") && part !== ".env.example"),
		), false, file);
		const text = readText(template, file);
		assert.equal(SOURCE_ID_RE.test(text), false, file);
		if (file.endsWith(".css")) assert.doesNotMatch(text, TAILWIND_RE, file);
		assert.notEqual(file, GENERATED_TOKENS, "generated tokens must not ship in the payload");
		assert.doesNotMatch(file, /(^|[\\/])(bun\.lockb?|yarn\.lock|pnpm-lock\.yaml)$/, file);
	}
	const manifest = JSON.parse(readText(template, "package.json"));
	for (const [name, version] of Object.entries({ ...manifest.dependencies, ...manifest.devDependencies })) {
		if (name.startsWith("@microsoft/rayfin-")) assert.equal(version, "1.36.2", name);
		assert.doesNotMatch(name, FORBIDDEN_DEPENDENCY_RE);
	}
	for (const script of Object.values(manifest.scripts)) assert.doesNotMatch(script, /\bbunx?\b/);
	assert.equal(manifest.dependencies.react, manifest.dependencies["react-dom"]);
	assert.ok(existsSync(join(template, "vite.config.ts")));
	assert.match(readText(template, "rayfin/rayfin.yml"), /^\s*folder: dist$/m);
});

test("app-local design tokens build before dev, check and build", () => {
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
	assert.match(readText(template, "src/main.tsx"), /import "\.\/styles\/tokens\.css";/);
});

test("the light DFG export defines the color and spacing used by the starter styles", () => {
	const light = readText(template, DFG_STYLESHEETS[0]);
	for (const file of ["src/styles/global.css", "src/App.module.css", "src/auth/AuthGate.module.css"]) {
		const css = readText(template, file);
		assert.match(css, /var\(--dfg-(?:color|space)-/);
		assert.doesNotMatch(css, /var\(--(?:color|space)-/);
		for (const [, token] of css.matchAll(/var\((--dfg-[\w-]+)\)/g)) {
			assert.ok(light.includes(`${token}:`), `${file}: missing ${token} in the light export`);
		}
	}
});

test("Copilot skill matches the Rayfin CLI's bundled skill version", () => {
	const shipped = readText(template, SKILL_PATH);
	const bundled = readText(root, "node_modules/@microsoft/rayfin-cli/assets/agent-files/skills/rayfin/SKILL.md");
	assert.match(shipped, /^rayfin-managed: true$/m);
	assert.equal(shipped.match(SKILL_VERSION_RE)?.[1], bundled.match(SKILL_VERSION_RE)?.[1], "update .github/skills/rayfin/SKILL.md after a CLI upgrade");
});

test("Copilot skills follow the Agent Skills spec and are listed in AGENTS.md", () => {
	const skillsDirectory = join(template, ".github", "skills");
	const names = readdirSync(skillsDirectory).sort();
	assert.deepEqual(names, ["rayfin", ...PROJECT_SKILLS, ...ORGANIZATION_SKILLS].sort());
	const agents = readText(template, "AGENTS.md");
	for (const name of names) {
		const text = readText(skillsDirectory, join(name, "SKILL.md")).replaceAll("\r\n", "\n");
		const frontmatter = parseYaml(text.match(FRONTMATTER_RE)?.[1] ?? "");
		assert.equal(frontmatter.name, name, `${name}: name must match its directory`);
		assert.ok(text.replace(FRONTMATTER_RE, "").trim(), `${name}: missing skill instructions`);
		assert.match(name, SKILL_NAME_RE);
		assert.ok(name.length <= 64, name);
		assert.ok(frontmatter.description?.length > 0 && frontmatter.description.length <= 1024, `${name}: description length`);
		assert.ok(text.split("\n").length < 500, `${name}: keep SKILL.md under 500 lines`);
		if (name !== "rayfin") assert.match(agents, new RegExp("`" + name + "`"), `${name} missing from AGENTS.md`);
	}
	assert.ok(existsSync(join(skillsDirectory, "app-intake", "assets", "app-profile.md")));
});

test("protected content renders inside the auth gate", () => {
	const app = readText(template, "src/App.tsx");
	assert.match(app, /<AuthProvider>[\s\S]*<AuthGate[\s\S]*<\/AuthGate>[\s\S]*<\/AuthProvider>/);
	const rayfin = readText(template, "src/lib/rayfin.ts");
	assert.match(rayfin, /^import \{[^}]*initEmbeddedAuth[^}]*\} from "@microsoft\/rayfin-auth-provider-fabric";$/m, "provider must be imported statically");
	for (const file of listFiles(join(template, "src"))) {
		const text = readText(join(template, "src"), file);
		assert.doesNotMatch(text, /import\(\s*["']@microsoft\/rayfin-auth-provider-fabric/, `${file}: no lazy provider import`);
		assert.doesNotMatch(text, /onAuthStateChange|@azure\/msal/, file);
	}
	assert.match(rayfin, /import\.meta\.env\.DEV \? signInLocally/, "local sign-in must stay development-only");
	assert.match(rayfin, /await import\("@microsoft\/rayfin-local-dev"\)/, "local-dev helpers must be loaded with a dynamic import");
	assert.doesNotMatch(rayfin, /^import[^;]*from "@microsoft\/rayfin-local-dev"/m, "no static import of local-dev helpers");
	assert.match(readText(template, "vite.config.ts"), /plugins: \[react\(\), rayfinLocalDev\(\)\]/);
	const gate = readText(template, "src/auth/AuthProvider.tsx");
	assert.match(gate, /import\.meta\.env\.DEV && !isRayfinConfigured\(\)/, "local preview must stay development-only");
});

test("lockfile matches the template's package.json", () => {
	const manifest = JSON.parse(readText(template, "package.json"));
	const lock = JSON.parse(readText(template, "package-lock.json"));
	const locked = lock.packages[""];
	assert.deepEqual(locked.dependencies, manifest.dependencies, "run npm run lock:template");
	assert.deepEqual(locked.devDependencies, manifest.devDependencies, "run npm run lock:template");
	for (const [name, version] of Object.entries({ ...manifest.dependencies, ...manifest.devDependencies })) {
		assert.equal(lock.packages[`node_modules/${name}`]?.version, version, `${name} in package-lock.json`);
	}
});

test("GitHub workflows use locked installs, pinned actions and serialized deploys", () => {
	for (const name of ["ci.yml", "deploy.yml"]) {
		const text = readText(template, join(".github", "workflows", name));
		parseYaml(text);
		assert.match(text, /run: npm ci$/m, name);
		assert.doesNotMatch(text, /npm install -g|@microsoft\/rayfin-cli@latest/, name);
		for (const [, action] of text.matchAll(ACTION_PIN_RE)) assert.match(action, FULL_SHA_RE, `${name}: ${action}`);
	}
	const deploy = parseYaml(readText(template, ".github/workflows/deploy.yml"));
	const job = deploy.jobs.deploy;
	assert.equal(job.concurrency["cancel-in-progress"], false);
	assert.match(job.environment, /inputs\.environment/);
	assert.deepEqual(deploy.on.workflow_dispatch.inputs.environment.options, ["development", "production"]);
	assert.match(job.if, /refs\/heads\/main/);
	assert.deepEqual(deploy.permissions, { contents: "read" });
});

test("registry entry and README pin the same release", () => {
	const registry = parseYaml(readText(root, "registry/template-registries.yml"));
	const [entry] = registry.registries;
	const pinned = readText(root, "README.md").match(RELEASE_REF_RE)?.[1];
	assert.ok(pinned, "README scaffold command must pin a release tag");
	assert.equal(entry.ref, pinned);
	assert.equal(entry.url, "https://github.com/MichaelVerdegaal/AstroFabricAppTemplate.git");
});

test("auth and hosting are enabled without unused services", () => {
	const config = parseYaml(readText(template, "rayfin/rayfin.yml"));
	assert.equal(config.services.auth.enabled, true);
	assert.equal(config.services.auth.fabric.enabled, true);
	assert.equal(config.services.auth.fabric.externalEntraExchange, true, "needed for local sign-in");
	assert.equal(config.services.auth.password.enabled, false);
	assert.equal(config.services.staticHosting.assetAccess, "protected");
	assert.equal(config.services.staticHosting.buildCommand, "npm run build:fabric");
	assert.equal(config.services.data.enabled, false);
	assert.equal(config.services.functions.enabled, false);
	assert.equal(config.connectors, undefined);
});

for (const directory of (process.env.SMOKE_DIRS ?? "").split(delimiter).filter(Boolean)) {
	test(`generated app contract: ${directory}`, () => {
		const manifest = JSON.parse(readText(directory, "package.json"));
		const config = parseYaml(readText(directory, "rayfin/rayfin.yml"));
		assert.equal(config.name, manifest.name);
		assert.equal(config.id, manifest.name);
		assert.match(readText(directory, "README.md"), new RegExp(`# Build ${manifest.name}`));
		assert.doesNotMatch(readText(directory, "README.md"), /\{\{PROJECT_NAME\}\}/);
		assert.equal(readText(directory, "AGENTS.md"), readText(template, "AGENTS.md"));
		assert.equal(readText(directory, "src/lib/rayfin.ts"), readText(template, "src/lib/rayfin.ts"));
		assert.equal(readText(directory, SKILL_PATH), readText(directory, join(".agents", "skills", "rayfin", "SKILL.md")), "Copilot skill drifted from the CLI-installed skill");
		assert.equal(config.services.staticHosting.assetAccess, "protected");
		for (const skill of ["rayfin", "rayfin-connectors", "rayfin-functions"]) {
			assert.ok(existsSync(join(directory, ".agents", "skills", skill, "SKILL.md")), skill);
		}
		assert.ok(JSON.parse(readText(directory, ".mcp.json")).mcpServers.rayfin);
		for (const excluded of ["rayfin-template.yml", "tests", "notes", ".env", "bun.lock"]) {
			assert.equal(existsSync(join(directory, excluded)), false, excluded);
		}
		assert.ok(existsSync(join(directory, "package-lock.json")));
		assert.ok(existsSync(join(directory, ".github", "workflows", "deploy.yml")));
		for (const name of [...PROJECT_SKILLS, ...ORGANIZATION_SKILLS]) assert.ok(existsSync(join(directory, ".github", "skills", name, "SKILL.md")), name);
		assert.equal(readdirSync(directory).some((name) => name.startsWith(".env.") && name !== ".env.example"), false);
		assert.match(readText(directory, GENERATED_TOKENS), /--font-family-heading:/);
		for (const file of DFG_STYLESHEETS) assert.equal(readText(directory, file), readText(template, file));
		const dist = join(directory, "dist");
		const built = listFiles(dist);
		assert.ok(built.includes("index.html"));
		const css = built.filter((file) => file.endsWith(".css")).map((file) => readText(dist, file)).join("\n");
		assert.match(css, /--font-family-heading:/);
		assert.match(css, /:root\s*\{[^}]*--dfg-space-4:/);
		assert.match(css, /:root\s*\{[^}]*--dfg-color-surface-page:/);
		assert.match(css, /\[data-theme=["']?dark["']?\]\s*\{[^}]*--dfg-color-surface-page:/);
		for (const file of built.filter((name) => name.endsWith(".js"))) {
			assert.doesNotMatch(readText(dist, file), /\/\.rayfin\/dev\/session-token|isRayfinLocalAutoLoginEnabled/, `${file}: local-dev code in production build`);
		}
	});
}
