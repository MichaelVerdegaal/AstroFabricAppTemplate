import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
	getRayfinClient,
	initializeFabricSession,
	initRayfinClient,
	isRayfinConfigured,
	signInWithFabric,
	type AppSession,
} from "../lib/rayfin";
import { AuthContext, type AuthContextValue, type AuthState } from "./auth-context";
import { describeAuthError } from "./auth-errors";

function stateFromSession(session: AppSession | null): AuthState {
	return session?.isAuthenticated && session.user
		? { status: "signedIn", user: session.user }
		: { status: "signedOut" };
}

export function AuthProvider({ children }: { children: ReactNode }) {
	const [state, setState] = useState<AuthState>(() =>
		isRayfinConfigured() ? { status: "initializing" } : { status: "unconfigured" },
	);

	useEffect(() => {
		if (!isRayfinConfigured()) return;
		let active = true;
		let initialized = false;
		let unsubscribe: (() => void) | undefined;

		initRayfinClient()
			.then(async (client) => {
				if (!active) return;
				// Ignore session events until startup sign-in has finished: a stored session must
				// not be shown before the embedded handoff has checked who is signed in.
				unsubscribe = client.auth.onSessionChange((session) => {
					if (!active || !initialized) return;
					const next = stateFromSession(session);
					setState((previous) => {
						if (next.status === "signedIn") return next;
						if (previous.status === "signingIn") return previous;
						if (previous.status === "signedIn") return { status: "signedOut", message: "Your session ended. Sign in again." };
						return previous;
					});
				});
				await initializeFabricSession();
				initialized = true;
				if (active) setState(stateFromSession(client.auth.getSession()));
			})
			.catch((error: unknown) => {
				initialized = true;
				if (active) setState({ status: "signedOut", message: describeAuthError(error) });
			});

		return () => {
			active = false;
			unsubscribe?.();
		};
	}, []);

	// A closed popup is only reported after the SDK's 5-minute timeout, so users can start a new
	// attempt meanwhile. Only the latest attempt may change the state.
	const latestAttempt = useRef(0);
	const signIn = useCallback(() => {
		const attempt = ++latestAttempt.current;
		setState({ status: "signingIn" });
		signInWithFabric()
			.then(() => {
				if (attempt === latestAttempt.current) setState(stateFromSession(getRayfinClient().auth.getSession()));
			})
			.catch((error: unknown) => {
				if (attempt === latestAttempt.current) setState({ status: "signedOut", message: describeAuthError(error) });
			});
	}, []);

	const signOut = useCallback(async () => {
		if (!isRayfinConfigured()) {
			setState({ status: "unconfigured" });
			return;
		}
		try {
			await getRayfinClient().auth.signOut();
			setState({ status: "signedOut" });
		} catch (error: unknown) {
			const detail = error instanceof Error ? error.message : String(error);
			setState({ status: "signedOut", message: `Sign-out may not have completed. Close the browser tab to be sure. (${detail})` });
		}
	}, []);

	const startLocalPreview = useCallback(() => {
		if (import.meta.env.DEV && !isRayfinConfigured()) setState({ status: "localPreview" });
	}, []);

	const value = useMemo<AuthContextValue>(
		() => ({ state, signIn, signOut, startLocalPreview }),
		[state, signIn, signOut, startLocalPreview],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
