import styles from "./App.module.css";
import { useAuth } from "./auth/auth-context";
import { AuthGate } from "./auth/AuthGate";
import { AuthProvider } from "./auth/AuthProvider";

const APP_NAME = "Fabric app";

export default function App() {
	return (
		<AuthProvider>
			<AuthGate appName={APP_NAME}>
				<Home />
			</AuthGate>
		</AuthProvider>
	);
}

function Home() {
	const { state, signOut } = useAuth();
	const userLabel = state.status === "signedIn" ? state.user.email : "Local preview (not signed in)";

	return (
		<>
			<header className={styles.header}>
				<span className={styles.appName}>{APP_NAME}</span>
				<span className={styles.user}>{userLabel}</span>
				<button type="button" className={styles.signOut} onClick={() => void signOut()}>
					Sign out
				</button>
			</header>
			<main className={styles.page}>
				<h1>{APP_NAME}</h1>
				<p className={styles.lead}>Build your frontend in src/App.tsx. Everything inside AuthGate is shown only to signed-in users.</p>
			</main>
		</>
	);
}
