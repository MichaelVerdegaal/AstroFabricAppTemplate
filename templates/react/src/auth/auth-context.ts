import { createContext, useContext } from "react";
import type { AppUser } from "../lib/rayfin";

export type AuthState =
	| { status: "unconfigured" }
	| { status: "initializing" }
	| { status: "signedOut"; message?: string }
	| { status: "signingIn" }
	| { status: "signedIn"; user: AppUser }
	| { status: "localPreview" };

export interface AuthContextValue {
	state: AuthState;
	/** Call directly from a click handler: the popup needs the user gesture. */
	signIn: () => void;
	signOut: () => Promise<void>;
	/** Development builds only, and only while Rayfin is not configured. */
	startLocalPreview: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
	const context = useContext(AuthContext);
	if (!context) throw new Error("useAuth must be used inside <AuthProvider>.");
	return context;
}
