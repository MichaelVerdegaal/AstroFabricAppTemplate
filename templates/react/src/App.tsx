import styles from "./App.module.css";
import { useAuth } from "./auth/auth-context";
import { AuthGate } from "./auth/AuthGate";
import { AuthProvider } from "./auth/AuthProvider";
import colorLogo from "./styles/assets/logo.png";
import whiteLogo from "./styles/assets/logo-white.png";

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
				<img className={styles.colorLogo} src={colorLogo} width={48} height={48} alt="Dutch Flower Group" />
				<img className={styles.whiteLogo} src={whiteLogo} width={48} height={48} alt="Dutch Flower Group" />
				<span className={styles.appName}>{APP_NAME}</span>
				<span className={styles.user}>{userLabel}</span>
				<button type="button" className={styles.signOut} onClick={() => void signOut()}>
					Sign out
				</button>
			</header>
			<main className={styles.page}>
				<h1>{APP_NAME}</h1>
				<p className={styles.lead}>Build your frontend in <code>src/App.tsx</code>. In production, everything inside AuthGate is shown only to signed-in users.</p>
			</main>
		</>
	);
}
