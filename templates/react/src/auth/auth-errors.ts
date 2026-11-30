import { LocalSignInError } from "../lib/rayfin";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
	TAB_BLOCKED: "Your browser blocked the sign-in window. Allow pop-ups for this site, then try again.",
	FABRIC_AUTH_TIMEOUT: "Sign-in took too long and was stopped. Try again.",
	INSUFFICIENT_PERMISSIONS: "Your account has no access to this app. Ask the app owner to share it with you.",
	STATE_MISMATCH: "Sign-in was interrupted. Try again.",
};

/** Turns a Rayfin AuthError (or anything else thrown) into a message for the sign-in screen. */
export function describeAuthError(error: unknown): string {
	if (error instanceof LocalSignInError) return error.message;
	const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : undefined;
	if (code && AUTH_ERROR_MESSAGES[code]) return AUTH_ERROR_MESSAGES[code];
	const detail = error instanceof Error ? error.message : String(error);
	return `Sign-in failed. Try again, or contact the app owner if it keeps happening. (${detail})`;
}
