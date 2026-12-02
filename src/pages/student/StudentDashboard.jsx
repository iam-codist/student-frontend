import PageLayout from "../../components/common/PageLayout.jsx";
import StudentDetails from "../../components/common/StudentDetails.jsx";
import ProfileLinkRequest from "../../components/student/ProfileLinkRequest.jsx";

export default function StudentDashboard({ account }) {
    return (
        <PageLayout title="Student Dashboard" signedIn>
            {account.academicProfile ? (
                <section className="directory" aria-labelledby="profile-heading">
                    <h2 id="profile-heading">My academic profile</h2>
                    <StudentDetails student={account.academicProfile} />
                </section>
            ) : (
                <ProfileLinkRequest
                    savedRequest={account.linkRequest}
                    onRefresh={() => window.location.reload()}
                />
            )}
        </PageLayout>
    );
}
