import { useState } from "react";
import LinkRequestQueue from "../../components/admin/LinkRequestQueue.jsx";
import PageLayout from "../../components/common/PageLayout.jsx";
import StudentDirectory from "../../components/common/StudentDirectory.jsx";

export default function AdminDashboard() {
    const [showLinkRequests, setShowLinkRequests] = useState(false);

    return (
        <PageLayout
            title="Admin Dashboard"
            signedIn
            accountAction={
                <button
                    className="button-secondary"
                    type="button"
                    aria-expanded={showLinkRequests}
                    onClick={() => setShowLinkRequests((visible) => !visible)}
                >
                    {showLinkRequests ? "Hide link requests" : "Link requests"}
                </button>
            }
        >
            {showLinkRequests && <LinkRequestQueue />}
            <StudentDirectory />
        </PageLayout>
    );
}
