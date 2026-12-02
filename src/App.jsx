import { useEffect, useState } from "react";
import { getSession } from "./api/accountApi.js";
import PageLayout from "./components/common/PageLayout.jsx";
import StudentDirectory from "./components/common/StudentDirectory.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import SignInPage from "./pages/common/SignInPage.jsx";
import StudentDashboard from "./pages/student/StudentDashboard.jsx";
import TeacherDashboard from "./pages/teacher/TeacherDashboard.jsx";

export default function App() {
    const [session, setSession] = useState({ status: "loading" });

    useEffect(() => {
        const controller = new AbortController();

        getSession(controller.signal)
            .then((result) => {
                if (!controller.signal.aborted) setSession(result);
            })
            .catch(() => {
                if (!controller.signal.aborted) setSession({ status: "error" });
            });

        return () => controller.abort();
    }, []);

    if (session.status === "loading") {
        return <PageLayout title="Student Portal"><p role="status">Loading account…</p></PageLayout>;
    }

    if (session.status === "error") {
        return (
            <PageLayout title="Student Portal">
                <div className="notice">
                    <p role="alert">Could not load your account. Check that Spring Boot is running, then try again.</p>
                    <button type="button" onClick={() => window.location.reload()}>Try again</button>
                </div>
            </PageLayout>
        );
    }

    if (session.status === "sign-in") return <SignInPage />;

    const { account } = session;
    const roles = [account?.role, ...(account?.roles ?? [])];
    const admin = roles.includes("ADMIN");
    const teacher = roles.includes("TEACHER");
    const student = roles.includes("STUDENT");

    if (student && (account.canReadDirectory === false || (!admin && !teacher))) {
        return <StudentDashboard account={account} />;
    }

    if (admin) return <AdminDashboard />;
    if (teacher) return <TeacherDashboard />;

    return (
        <PageLayout title="Student Portal" signedIn>
            <StudentDirectory />
        </PageLayout>
    );
}
