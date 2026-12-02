import PageLayout from "../../components/common/PageLayout.jsx";

export default function SignInPage() {
    return (
        <PageLayout title="Student Portal">
            <section className="notice">
                <p>Sign in to open your dashboard.</p>
                <a className="button" href="/login">Sign in</a>
            </section>
        </PageLayout>
    );
}
