import { useState } from "react";
import { loginWithCredentials, registerAccount } from "../studentApi";

const inputClass =
    "mt-1.5 w-full rounded-lg border border-[#cfd9d2] bg-white px-3.5 py-2.5 text-sm text-[#142d23] placeholder:text-[#7a8d82] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#124a39]";

const primaryButtonClass =
    "inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#124a39] px-4 text-sm font-semibold text-white transition hover:bg-[#0a3629] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#124a39]";

function LoginPage({ onSuccess }) {
    const [mode, setMode] = useState("login"); // "login" | "register"
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    function switchMode(nextMode) {
        setMode(nextMode);
        setError("");
        setNotice("");
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setNotice("");

        const trimmedUser = username.trim();
        if (!trimmedUser || !password) {
            setError("Please enter both your username and password.");
            return;
        }

        if (mode === "register") {
            if (trimmedUser.length < 3 || trimmedUser.length > 50) {
                setError("Username must be between 3 and 50 characters.");
                return;
            }
            if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
                setError("Please enter a valid email address.");
                return;
            }
            if (password.length < 8) {
                setError("Password must be at least 8 characters long.");
                return;
            }
        }

        setSubmitting(true);
        try {
            if (mode === "login") {
                const account = await loginWithCredentials(trimmedUser, password);
                onSuccess(account);
                return;
            }

            await registerAccount({ username: trimmedUser, email, password });
            const account = await loginWithCredentials(trimmedUser, password);
            onSuccess(account);
        } catch (err) {
            setError(err.message || "Authentication failed. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[1.05fr_1fr] lg:items-stretch">
            <section className="directory-banner relative isolate flex flex-col justify-between overflow-hidden rounded-2xl p-7 text-white sm:p-9">
                <div>
                    <p className="inline-flex items-center rounded-full border border-white/25 bg-[#143e33] px-3 py-1 text-xs font-semibold tracking-wide text-[#d9f3e6] uppercase">
                        Secure Portal
                    </p>
                    <h1 className="mt-5 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                        Student Management System
                    </h1>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-[#d9f3e6]/90">
                        Sign in with your institution credentials. Administrators, faculty, and students are routed
                        automatically based on their assigned role.
                    </p>
                </div>

                <dl className="mt-8 grid gap-3 border-t border-white/15 pt-6 text-xs text-[#d9f3e6]/90 sm:grid-cols-3">
                    <div>
                        <dt className="font-semibold text-white">Administrators</dt>
                        <dd className="mt-0.5">Onboarding, offboarding &amp; roles</dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-white">Faculty</dt>
                        <dd className="mt-0.5">Student directory access</dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-white">Students</dt>
                        <dd className="mt-0.5">Personal academic profile</dd>
                    </div>
                </dl>
            </section>

            <section className="rounded-2xl border border-[#dfe7e1] bg-white p-6 shadow-sm shadow-[#193d28]/5 sm:p-8">
                <div className="flex rounded-xl bg-[#f1f5f2] p-1" role="tablist" aria-label="Authentication mode">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "login"}
                        onClick={() => switchMode("login")}
                        className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                            mode === "login" ? "bg-white text-[#142d23] shadow-xs" : "text-[#506358] hover:text-[#142d23]"
                        }`}
                    >
                        Sign in
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "register"}
                        onClick={() => switchMode("register")}
                        className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                            mode === "register" ? "bg-white text-[#142d23] shadow-xs" : "text-[#506358] hover:text-[#142d23]"
                        }`}
                    >
                        Register student
                    </button>
                </div>

                <h2 className="mt-6 text-xl font-bold tracking-tight text-[#142d23]">
                    {mode === "login" ? "Sign in to your account" : "Create a student account"}
                </h2>
                <p className="mt-1 text-sm text-[#506358]">
                    {mode === "login"
                        ? "Enter your username and password to continue."
                        : "New accounts receive the Student role. An administrator can link your academic record."}
                </p>

                {error && (
                    <div
                        role="alert"
                        className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                    >
                        {error}
                    </div>
                )}

                {notice && (
                    <div
                        role="status"
                        className="mt-4 rounded-xl border border-[#c7e4d3] bg-[#eef8f2] px-4 py-3 text-sm text-[#124a39]"
                    >
                        {notice}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                    <div>
                        <label htmlFor="auth-username" className="block text-sm font-semibold text-[#142d23]">
                            Username
                        </label>
                        <input
                            id="auth-username"
                            name="username"
                            type="text"
                            autoComplete="username"
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="e.g. admin or aarav.sharma"
                            className={inputClass}
                        />
                    </div>

                    {mode === "register" && (
                        <div>
                            <label htmlFor="auth-email" className="block text-sm font-semibold text-[#142d23]">
                                Email address
                            </label>
                            <input
                                id="auth-email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="student@university.edu"
                                className={inputClass}
                            />
                        </div>
                    )}

                    <div>
                        <div className="flex items-center justify-between">
                            <label htmlFor="auth-password" className="block text-sm font-semibold text-[#142d23]">
                                Password
                            </label>
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="text-xs font-semibold text-[#124a39] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#124a39]"
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                        <input
                            id="auth-password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            autoComplete={mode === "login" ? "current-password" : "new-password"}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"}
                            className={inputClass}
                        />
                    </div>

                    <button type="submit" disabled={submitting} className={primaryButtonClass}>
                        {submitting
                            ? mode === "login"
                                ? "Signing in…"
                                : "Creating account…"
                            : mode === "login"
                              ? "Sign in"
                              : "Create account & sign in"}
                    </button>
                </form>
            </section>
        </div>
    );
}

export default LoginPage;
