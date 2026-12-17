import { NavLink } from "react-router-dom";
import styles from "./styles.module.css";

const Header = () => {
    return (
        <header className={styles.header}>
            <div className={styles.inner}>
                <NavLink aria-label="CRM Demo home" className={styles.brand} to="/">
                    <span aria-hidden="true" className={styles.brandMark}>
                        CRM
                    </span>
                    <span className={styles.brandName}>Demo</span>
                </NavLink>

                <nav aria-label="Main navigation" className={styles.navigation}>
                    <NavLink
                        className={({ isActive }) =>
                            `${styles.navLink} ${isActive ? styles.active : ""}`
                        }
                        end
                        to="/"
                    >
                        Contacts
                    </NavLink>
                </nav>
            </div>
        </header>
    );
};

export default Header;
