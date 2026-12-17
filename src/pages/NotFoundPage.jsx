import { Link } from "react-router-dom";

function NotFoundPage() {
    return (
        <main className="contentPage">
            <section className="pagePanel">
                <p className="eyebrow">Page not found</p>
                <h1>That page does not exist.</h1>

                <Link className="pageButton" to="/">
                    Back home
                </Link>
            </section>
        </main>
    );
}

export default NotFoundPage;
