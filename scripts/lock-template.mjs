// Regenerates templates/react/package-lock.json without installing inside the payload,
// because local template copies would pick up node_modules and other artifacts.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const template = fileURLToPath(new URL("../templates/react/", import.meta.url));
const workDirectory = mkdtempSync(join(tmpdir(), "template-lock-"));
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

try {
	copyFileSync(join(template, "package.json"), join(workDirectory, "package.json"));
	execFileSync(npm, ["install", "--package-lock-only", "--ignore-scripts", "--no-audit", "--no-fund"], {
		cwd: workDirectory,
		stdio: "inherit",
		shell: process.platform === "win32",
	});
	copyFileSync(join(workDirectory, "package-lock.json"), join(template, "package-lock.json"));
	console.log("Updated templates/react/package-lock.json");
} finally {
	rmSync(workDirectory, { recursive: true, force: true });
}
