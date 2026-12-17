import styles from "./styles.module.css";

const Footer = () => {
    return (
        <footer className={styles.footer}>
            <div className={styles.inner}>
                <div className={styles.brand}>
                    <strong>CRM Demo</strong>
                    <span>A small full-stack contacts app</span>
                </div>
                <p>Built with React, Fastify, PostgreSQL, and TypeScript.</p>
            </div>
        </footer>
    );
};

export default Footer;
