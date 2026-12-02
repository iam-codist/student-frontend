import PageLayout from "../../components/common/PageLayout.jsx";
import StudentDirectory from "../../components/common/StudentDirectory.jsx";

export default function TeacherDashboard() {
    return (
        <PageLayout title="Teacher Dashboard" signedIn>
            <StudentDirectory />
        </PageLayout>
    );
}
