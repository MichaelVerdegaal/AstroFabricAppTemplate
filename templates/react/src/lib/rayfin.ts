// Import the Fabric provider statically. At module load it stores the ?fabricEmbedded=true
// flag in sessionStorage; a dynamic import can run after navigation has removed the flag.
import {
	ensureSignedInWithFabric,
	initEmbeddedAuth,
	type FabricAuthOptions,
} from "@microsoft/rayfin-auth-provider-fabric";
import { ConnectorsRayfinClient } from "@microsoft/rayfin-client";
import type { AppSchema } from "../../rayfin/data/schema.js";

type AppFunctionsSchema = Record<string, never>;
type AppConnectorsSchema = Record<string, never>;

export type AppClient = ConnectorsRayfinClient<
	AppSchema,
	AppFunctionsSchema,
	AppConnectorsSchema
>;
export type AppSession = ReturnType<AppClient["auth"]["getSession"]>;
export type AppUser = NonNullable<AppSession["user"]>;

let client: AppClient | undefined;
let sessionInitialization: Promise<boolean> | undefined;

/** True when all five public Rayfin and Fabric settings are present in the build. */
export function isRayfinConfigured(): boolean {
	const env = import.meta.env;
	return Boolean(
		env.VITE_RAYFIN_API_URL &&
			env.VITE_RAYFIN_PUBLISHABLE_KEY &&
			env.VITE_FABRIC_WORKSPACE_ID &&
			env.VITE_FABRIC_ITEM_ID &&
			env.VITE_FABRIC_PORTAL_URL,
	);
}

export function getRayfinClient(): AppClient {
	if (client) return client;
	const baseUrl = import.meta.env.VITE_RAYFIN_API_URL;
	const publishableKey = import.meta.env.VITE_RAYFIN_PUBLISHABLE_KEY;
	if (!baseUrl || !publishableKey) {
		throw new Error("Missing Rayfin public settings. Generate .env.local with rayfin env --framework vite after provisioning an app in an approved workspace.");
	}
	client = new ConnectorsRayfinClient<AppSchema, AppFunctionsSchema, AppConnectorsSchema>({
		baseUrl,
		publishableKey,
		authStorage: true,
		connectors: {},
	});
	return client;
}

export function getFabricAuthOptions(): FabricAuthOptions {
	const workspaceId = import.meta.env.VITE_FABRIC_WORKSPACE_ID;
	const projectId = import.meta.env.VITE_FABRIC_ITEM_ID;
	const fabricPortalUrl = import.meta.env.VITE_FABRIC_PORTAL_URL;
	if (!workspaceId || !projectId || !fabricPortalUrl) {
		throw new Error("Missing Fabric SSO settings. Generate the public workspace, item and portal settings before signing in.");
	}
	return { workspaceId, projectId, fabricPortalUrl, returnOrigin: window.location.origin };
}

// Safe on page load: embedded handoff never opens a popup. Standalone may return false.
// Runs once per page load, so React StrictMode's second effect run reuses the same handoff.
export function initializeFabricSession(): Promise<boolean> {
	sessionInitialization ??= initEmbeddedAuth(getRayfinClient().auth, getFabricAuthOptions())
		.then((session) => session?.isAuthenticated === true)
		.catch((error: unknown) => {
			sessionInitialization = undefined;
			throw error;
		});
	return sessionInitialization;
}

// Call directly from a user gesture so the browser permits the broker popup.
export async function signInWithFabric(): Promise<void> {
	const session = await ensureSignedInWithFabric(getRayfinClient().auth, getFabricAuthOptions());
	if (!session.isAuthenticated) {
		throw new Error("Fabric sign-in did not establish an authenticated session.");
	}
}
