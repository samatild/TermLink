'use client';

import { useState, useCallback, useEffect } from 'react';
import styles from './IconSection.module.css';

interface Project {
  id: string;
  name: string;
  status: string;
  desc: string;
  url?: string;
}

const PROJECTS: Project[] = [
  { id: '01', name: 'SOSParser', status: 'ACTIVE', desc: 'Analyzes Linux sosreport and supportconfig bundles for quick diagnostics.', url: 'https://sosparser-landing.matildes.dev' },
  { id: '02', name: 'LinuxAiO Performance', status: 'ACTIVE', desc: 'Best performance troubleshooting tool for Linux systems.', url: 'https://linuxaio.matildes.dev' },
  { id: '03', name: 'TuxToaster', status: 'ACTIVE', desc: 'Benchmarking tool for Linux.', url: 'https://github.com/samatild/tuxtoaster' },
  { id: '04', name: 'IO Delayer', status: 'ACTIVE', desc: 'Kernel modules to simulate IO wait in different IO layers.', url: 'https://github.com/samatild/io-delayer' },
  { id: '05', name: 'Kdump Tools', status: 'ACTIVE', desc: 'Enabler and helper utilities for kdump crash dump configuration.', url: 'https://github.com/samatild/kdump-enabler' },
  { id: '06', name: 'KB Docs', status: 'ACTIVE', desc: 'Knowledge base and documentation portal for Matildes projects.', url: 'https://docs.matildes.dev' },
  { id: '07', name: 'Portfolio Terminal', status: 'CURRENT', desc: 'This very terminal you are using right now.' },
];

export default function IconSection() {
  const [showProjects, setShowProjects] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const prev = useCallback(() => setActiveIdx(i => (i - 1 + PROJECTS.length) % PROJECTS.length), []);
  const next = useCallback(() => setActiveIdx(i => (i + 1) % PROJECTS.length), []);

  useEffect(() => {
    if (!showProjects) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setShowProjects(false); return; }
      if (e.key === 'ArrowLeft' || e.key === 'a') prev();
      if (e.key === 'ArrowRight' || e.key === 'd') next();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showProjects, prev, next]);

  const p = PROJECTS[activeIdx];

  return (
    <div>
      <div className={styles.nav}>
        <a
          href="https://github.com/samatild"
          title="GITHUB"
          className={styles.navItem}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className={styles.navIcon}>⌥</span>
          <span>GITHUB</span>
        </a>
        <button
          className={styles.navItem}
          onClick={() => { setShowProjects(true); setActiveIdx(0); }}
          title="PROJECTS"
        >
          <span className={styles.navIcon}>◈</span>
          <span>PROJECTS</span>
        </button>
        <a
          href="https://linkedin.com/in/samuelmatildes"
          title="LINKEDIN"
          className={styles.navItem}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className={styles.navIcon}>◉</span>
          <span>LINKEDIN</span>
        </a>
      </div>

      <div className={styles.emailRow}>
        <a href="mailto:samuel@matildes.dev" className={styles.emailLink}>
          samuel@matildes.dev
        </a>
      </div>

      {showProjects && (
        <div className={styles.overlay} onClick={() => setShowProjects(false)}>
          <div className={styles.overlayContent} onClick={e => e.stopPropagation()}>
            <div className={styles.overlayHeader}>
              <span>PROJECT DATABASE</span>
              <button className={styles.overlayClose} onClick={() => setShowProjects(false)}>[ X ]</button>
            </div>
            <div className={styles.carouselWrap}>
              <button className={styles.carouselArrow} onClick={prev}>&lt;</button>
              <div className={styles.card}>
                <div className={styles.cardId}>[{p.id}]</div>
                <div className={styles.cardName}>{p.name}</div>
                <div className={styles.cardStatus}>{p.status}</div>
                <div className={styles.cardDesc}>{p.desc}</div>
                {p.url && (
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className={styles.cardLink}>
                    {p.url}
                  </a>
                )}
              </div>
              <button className={styles.carouselArrow} onClick={next}>&gt;</button>
            </div>
            <div className={styles.carouselDots}>
              {PROJECTS.map((_, i) => (
                <span
                  key={i}
                  className={`${styles.dot2} ${i === activeIdx ? styles.dot2Active : ''}`}
                  onClick={() => setActiveIdx(i)}
                />
              ))}
            </div>
            <div className={styles.overlayHint}>ARROWS / A D to navigate  |  ESC to close</div>
          </div>
        </div>
      )}
    </div>
  );
}
