// Import the Fabric provider statically. At module load it stores the ?fabricEmbedded=true
// flag in sessionStorage; a dynamic import can run after navigation has removed the flag.
import {
	ensureSignedInWithFabric,
	initEmbeddedAuth,
	signInWithBrokeredToken,
	type FabricAuthOptions,
} from "@microsoft/rayfin-auth-provider-fabric";
import { ConnectorsRayfinClient, resolveRayfinConfig } from "@microsoft/rayfin-client";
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

/** Local development sign-in failed; the message is meant for the developer as-is. */
export class LocalSignInError extends Error {
	override name = "LocalSignInError";
}

let client: AppClient | undefined;
let clientInitialization: Promise<AppClient> | undefined;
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

/**
 * Creates the shared client once. rayfin.config.json, when served (deployed hosting, or the
 * local dev server), overrides the build-time VITE_* values.
 */
export function initRayfinClient(): Promise<AppClient> {
	clientInitialization ??= (async () => {
		const env = import.meta.env;
		const apiUrl = env.VITE_RAYFIN_API_URL;
		const publishableKey = env.VITE_RAYFIN_PUBLISHABLE_KEY;
		if (!apiUrl || !publishableKey) {
			throw new Error("Missing Rayfin public settings. Generate .env.local with rayfin env --framework vite after provisioning an app in an approved workspace.");
		}
		const resolved = await resolveRayfinConfig({
			apiUrl,
			publishableKey,
			workspaceId: env.VITE_FABRIC_WORKSPACE_ID,
			itemId: env.VITE_FABRIC_ITEM_ID,
			portalUrl: env.VITE_FABRIC_PORTAL_URL,
		});
		client = new ConnectorsRayfinClient<AppSchema, AppFunctionsSchema, AppConnectorsSchema>({
			baseUrl: resolved.baseUrl ?? apiUrl,
			publishableKey: resolved.publishableKey ?? publishableKey,
			runtimeConfig: resolved.runtimeConfig,
			authStorage: true,
			connectors: {},
		});
		return client;
	})().catch((error: unknown) => {
		clientInitialization = undefined;
		throw error;
	});
	return clientInitialization;
}

/** The shared client. Available once AuthProvider has finished startup. */
export function getRayfinClient(): AppClient {
	if (!client) throw new Error("The Rayfin client is not ready yet. Use it only inside <AuthGate>, after sign-in.");
	return client;
}

export function getFabricAuthOptions(): FabricAuthOptions {
	const { workspaceId, itemId: projectId, portalUrl: fabricPortalUrl } = getRayfinClient().runtimeConfig ?? {};
	if (!workspaceId || !projectId || !fabricPortalUrl) {
		throw new Error("Missing Fabric SSO settings. Generate the public workspace, item and portal settings before signing in.");
	}
	return { workspaceId, projectId, fabricPortalUrl, returnOrigin: window.location.origin };
}

// Safe on page load: never opens a popup. Runs once per page load, so React StrictMode's second
// effect run reuses the same handoff. Embedded auth runs first, so a stored or local session
// cannot replace the identity the Fabric host hands over.
export function initializeFabricSession(): Promise<boolean> {
	sessionInitialization ??= (async () => {
		const appClient = await initRayfinClient();
		const embedded = await initEmbeddedAuth(appClient.auth, getFabricAuthOptions());
		if (embedded?.isAuthenticated) return true;
		return import.meta.env.DEV ? signInLocally(appClient) : false;
	})().catch((error: unknown) => {
		sessionInitialization = undefined;
		throw error;
	});
	return sessionInitialization;
}

// Development only: the dynamic import inside the DEV check keeps @microsoft/rayfin-local-dev
// and its local session endpoint out of production bundles.
async function signInLocally(appClient: AppClient): Promise<boolean> {
	const localDev = await import("@microsoft/rayfin-local-dev");
	if (!localDev.isRayfinLocalAutoLoginEnabled()) return false;
	try {
		const token = await localDev.fetchRayfinLocalSessionToken();
		if (!token) return false;
		const session = await signInWithBrokeredToken(appClient.auth, token);
		return session.isAuthenticated;
	} catch (error: unknown) {
		const detail = error instanceof Error ? error.message : String(error);
		throw new LocalSignInError(`Local sign-in failed. ${detail} If you are logged in, check that the app is deployed with externalEntraExchange: true, then reload.`);
	}
}

// Call directly from a user gesture so the browser permits the broker popup.
export async function signInWithFabric(): Promise<void> {
	const session = await ensureSignedInWithFabric(getRayfinClient().auth, getFabricAuthOptions());
	if (!session.isAuthenticated) {
		throw new Error("Fabric sign-in did not establish an authenticated session.");
	}
}
