import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Header.module.css';

export default function Header() {
  const { isAuthenticated, logout } = useAuth();

  return (
    <header className={styles.chHeader} role="banner">
      <div className={`${styles.container} ${styles.chHeaderInner}`}>
        <div className={styles.brand}>
          <Link className={styles.logoLink} to="/" aria-label="EduOS home">
            <div className={styles.logoMark} aria-hidden="true">
              <img src="/eduos.svg" width="38" height="38" alt="" />
            </div>
            <div className={styles.logoText}>EduOS</div>
          </Link>

          <nav className={styles.nav} aria-label="Main navigation">
            <a href="/#how" className={styles.navLink}>
              How it works
            </a>
            <a href="/#features" className={styles.navLink}>
              Features
            </a>
          </nav>
        </div>

        <div className={styles.actions}>
          <Link to="/roles">🚀 Roadmap Generator</Link>
          <Link to="/copilot">Copilot</Link>
          <Link to="/view-best">Get Resources</Link>

          <Link to="/dashboard">Career Insights</Link>
          {!isAuthenticated && (
            <Link to="/login" className={styles.link}>
              Login
            </Link>
          )}

          {isAuthenticated && (
            <button type="button" onClick={logout} className={styles.logoutBtn}>
              Logout
            </button>
          )}

          {!isAuthenticated && <Link className={styles.link} to="/signup">
            Get started
          </Link>}
        </div>
      </div>
    </header>
  );
}
