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

let client: AppClient | undefined;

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
export async function initializeFabricSession(): Promise<boolean> {
	const session = await initEmbeddedAuth(getRayfinClient().auth, getFabricAuthOptions());
	return session?.isAuthenticated === true;
}

// Call directly from a user gesture so the browser permits the broker popup.
export async function signInWithFabric(): Promise<void> {
	const session = await ensureSignedInWithFabric(getRayfinClient().auth, getFabricAuthOptions());
	if (!session.isAuthenticated) {
		throw new Error("Fabric sign-in did not establish an authenticated session.");
	}
}