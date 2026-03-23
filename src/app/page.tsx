import Terminal from '@/components/Terminal';
import IconSection from '@/components/IconSection';
import styles from './page.module.css';

export default function Home() {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <span className={styles.headerBrand}>UNAUTHORIZED ACCESS DETECTED</span>
      </header>

      <div className={styles.container}>
        <Terminal />
        <div className={styles.navWrapper}>
          <IconSection />
        </div>
      </div>

      <footer className={styles.footer}>
        <span className={styles.footerText}>// MATILDES TERMLINK — ALL SYSTEMS NOMINAL</span>
      </footer>
    </main>
  );
}
