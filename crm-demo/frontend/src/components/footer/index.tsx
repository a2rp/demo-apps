import styles from "./styles.module.css";

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.copyright}>
          <span aria-hidden="true">©</span>
          {new Date().getFullYear()} All rights reserved.
        </p>
        <p className={styles.credit}>
          Built by{" "}
          <a
            href="https://www.ashishranjan.net"
            rel="noreferrer"
            target="_blank"
          >
            Ashish Ranjan
          </a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
