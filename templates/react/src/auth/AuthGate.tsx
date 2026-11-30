import type { ReactNode } from "react";
import { useAuth } from "./auth-context";
import styles from "./AuthGate.module.css";

interface AuthGateProps {
	appName: string;
	/** Rendered only for signed-in users (or in a development-only local preview). */
	children: ReactNode;
}

export function AuthGate({ appName, children }: AuthGateProps) {
	const { state, signIn, startLocalPreview } = useAuth();

	switch (state.status) {
		case "signedIn":
		case "localPreview":
			return <>{children}</>;

		case "initializing":
			return (
				<Screen title={appName} busy>
					<p role="status">Checking your Fabric session…</p>
				</Screen>
			);

		case "unconfigured":
			return (
				<Screen title={appName}>
					{import.meta.env.DEV ? (
						<>
							<p>This app is not connected to a Fabric app yet, so sign-in and data are unavailable.</p>
							<p className={styles.hint}>
								Deploy the app once to a development workspace, run <code>npx rayfin env --framework vite</code> and{" "}
								<code>npx rayfin login</code>, then restart <code>npm run dev</code>. The dev server then signs you in
								with your <code>rayfin login</code> account.
							</p>
							<button type="button" className={styles.secondaryButton} onClick={startLocalPreview}>
								Continue in local preview
							</button>
						</>
					) : (
						<p role="alert">This app is not configured correctly. Contact the app owner.</p>
					)}
				</Screen>
			);

		case "signedOut":
		case "signingIn": {
			const busy = state.status === "signingIn";
			return (
				<Screen title={appName} busy={busy}>
					<p>Sign in with your work account to continue.</p>
					<button type="button" className={styles.primaryButton} onClick={signIn} disabled={busy}>
						{busy ? "Waiting for Fabric sign-in…" : "Sign in with Microsoft"}
					</button>
					{busy && (
						<p className={styles.hint}>
							Complete sign-in in the Fabric window.{" "}
							<button type="button" className={styles.linkButton} onClick={signIn}>
								Window closed? Try again
							</button>
						</p>
					)}
					{state.status === "signedOut" && state.message && (
						<p role="alert" className={styles.error}>
							{state.message}
						</p>
					)}
				</Screen>
			);
		}
	}
}

function Screen({ title, busy = false, children }: { title: string; busy?: boolean; children: ReactNode }) {
	return (
		<main className={styles.screen} aria-busy={busy}>
			<section className={styles.card} aria-labelledby="auth-title">
				<h1 id="auth-title" className={styles.title}>
					{title}
				</h1>
				{children}
			</section>
		</main>
	);
}
