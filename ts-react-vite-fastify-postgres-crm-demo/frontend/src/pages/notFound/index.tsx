import { Link } from "react-router-dom";
import styles from "./styles.module.css";

const NotFound = () => {
    return (
        <section aria-labelledby="not-found-title" className={styles.page}>
            <p className={styles.code}>404</p>
            <h1 id="not-found-title">Page not found</h1>
            <p className={styles.message}>
                This page is not part of the CRM demo.
            </p>
            <Link className={styles.link} to="/">
                Back to contacts
            </Link>
        </section>
    );
};

export default NotFound;
