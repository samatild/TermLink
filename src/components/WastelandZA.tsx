'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import styles from './WastelandZA.module.css';

// ===== CONSTANTS =====
const CELL_W = 12;
const CELL_H = 14;
const GRID_W = 60;
const GRID_H = 25;
const GAME_W = GRID_W * CELL_W;  // 720px
const GAME_H = GRID_H * CELL_H;  // 350px
const PLAYER_X = Math.floor(GRID_W / 2) * CELL_W + CELL_W / 2;
const PLAYER_Y = Math.floor(GRID_H / 2) * CELL_H + CELL_H / 2;
const ENEMY_SIZE = 28;
const CROSSHAIR_SIZE = 32;
const POWERUP_SIZE = 26;
const MAX_LIVES = 3;
const BOOST_DURATION = 10; // seconds
const FIRE_COOLDOWN_NORMAL = 200; // ms
const FIRE_COOLDOWN_BOOST = 100; // ms

// ===== TYPES =====
type EnemyKind = 'ghoul' | 'mutant' | 'drone' | 'rad-beast';
type PowerUpKind = 'health' | 'boost';
type GameScreen = 'title' | 'playing' | 'paused' | 'gameover';

interface Enemy {
  id: number; gx: number; gy: number;
  kind: EnemyKind; hp: number;
  speed: number; points: number; moveTimer: number;
}
interface Bullet { id: number; x: number; y: number; dx: number; dy: number; }
interface Boom { id: number; x: number; y: number; age: number; maxAge: number; }
interface PowerUp { id: number; gx: number; gy: number; kind: PowerUpKind; speed: number; moveTimer: number; }
interface Game {
  state: GameScreen; score: number; highScore: number; lives: number; wave: number;
  enemies: Enemy[]; bullets: Bullet[]; booms: Boom[]; powerups: PowerUp[];
  cx: number; cy: number;
  spawnTimer: number; spawnInterval: number; waveCount: number;
  powerupTimer: number;
  boostActive: boolean; boostTimer: number;
}

const ENEMY_DEF: Record<EnemyKind, { svg: string; spd: number; hp: number; pts: number; w: number }> = {
  ghoul:      { svg: '/wasteland/svgs/ghoul.svg',      spd: 0.7, hp: 1, pts: 10, w: 1 },
  mutant:     { svg: '/wasteland/svgs/mutant.svg',     spd: 0.4, hp: 2, pts: 25, w: 2 },
  drone:      { svg: '/wasteland/svgs/drone.svg',      spd: 1.1, hp: 1, pts: 15, w: 3 },
  'rad-beast':{ svg: '/wasteland/svgs/rad-beast.svg',  spd: 0.9, hp: 1, pts: 20, w: 4 },
};

const POWERUP_DEF: Record<PowerUpKind, { svg: string; label: string }> = {
  health: { svg: '/wasteland/svgs/health.svg', label: '+1 LIFE' },
  boost:  { svg: '/wasteland/svgs/boost.svg',  label: 'x2 SHOT' },
};

let _id = 1;
const id = () => _id++;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

function mkEnemy(wave: number): Enemy | null {
  const ok = (Object.keys(ENEMY_DEF) as EnemyKind[]).filter(k => ENEMY_DEF[k].w <= wave);
  if (!ok.length) return null;
  const k = ok[Math.floor(Math.random() * ok.length)];
  const d = ENEMY_DEF[k];
  const side = Math.floor(rnd(0, 4));
  let gx: number, gy: number;
  if (side === 0)      { gx = rnd(0, GAME_W); gy = -ENEMY_SIZE; }
  else if (side === 1) { gx = GAME_W + ENEMY_SIZE; gy = rnd(0, GAME_H); }
  else if (side === 2) { gx = rnd(0, GAME_W); gy = GAME_H + ENEMY_SIZE; }
  else                 { gx = -ENEMY_SIZE; gy = rnd(0, GAME_H); }
  return { id: id(), gx, gy, kind: k, hp: d.hp, speed: d.spd, points: d.pts, moveTimer: 0 };
}

function mkPowerUp(): PowerUp {
  const kind: PowerUpKind = Math.random() < 0.5 ? 'health' : 'boost';
  // Spawn from a random edge, heading toward player
  const side = Math.floor(rnd(0, 4));
  let gx: number, gy: number;
  if (side === 0)      { gx = rnd(0, GAME_W); gy = -POWERUP_SIZE; }
  else if (side === 1) { gx = GAME_W + POWERUP_SIZE; gy = rnd(0, GAME_H); }
  else if (side === 2) { gx = rnd(0, GAME_W); gy = GAME_H + POWERUP_SIZE; }
  else                  { gx = -POWERUP_SIZE; gy = rnd(0, GAME_H); }
  return { id: id(), gx, gy, kind, speed: 0.6 + Math.random() * 0.3, moveTimer: 0 };
}

export default function WastelandZA() {
  const [screen, setScreen] = useState<GameScreen>('title');
  const [score, setScore] = useState(0);
  const [hs, setHs] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [wave, setWave] = useState(1);
  const [booms, setBooms] = useState<Boom[]>([]);
  const [bullets, setBullets] = useState<Bullet[]>([]);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [powerups, setPowerups] = useState<PowerUp[]>([]);
  const [cx, setCx] = useState(PLAYER_X);
  const [cy, setCy] = useState(PLAYER_Y);
  const [boostActive, setBoostActive] = useState(false);
  const [boostTimeLeft, setBoostTimeLeft] = useState(0);

  const game = useRef<Game | null>(null);
  const keys = useRef<Set<string>>(new Set());
  const lastT = useRef(0);
  const rafId = useRef(0);
  const titleRef = useRef<HTMLDivElement>(null);
  const lastFireRef = useRef(0);

  const startGame = useCallback(() => {
    game.current = {
      state: 'playing', score: 0, highScore: hs,
      lives: MAX_LIVES, wave: 1, enemies: [], bullets: [], booms: [], powerups: [],
      cx: PLAYER_X, cy: PLAYER_Y,
      spawnTimer: 0, spawnInterval: 80, waveCount: 0, powerupTimer: 0,
      boostActive: false, boostTimer: 0,
    };
    lastT.current = performance.now();
    lastFireRef.current = 0;
    setScreen('playing');
    setScore(0); setLives(MAX_LIVES); setWave(1);
    setBooms([]); setBullets([]); setEnemies([]); setPowerups([]);
    setCx(PLAYER_X); setCy(PLAYER_Y);
    setBoostActive(false); setBoostTimeLeft(0);
    titleRef.current?.focus();
  }, [hs]);

  // ---- LOOP ----
  useEffect(() => {
    const loop = (ts: number) => {
      const g = game.current;
      if (!g || g.state !== 'playing') { rafId.current = requestAnimationFrame(loop); return; }
      const dt = Math.min((ts - lastT.current) / 16.67, 3);
      lastT.current = ts;
      const k = keys.current;
      const spd = 4 * dt;

      // Move crosshair
      if (k.has('arrowleft') || k.has('a')) g.cx = clamp(g.cx - spd, 10, GAME_W - 10);
      if (k.has('arrowright') || k.has('d')) g.cx = clamp(g.cx + spd, 10, GAME_W - 10);
      if (k.has('arrowup') || k.has('w')) g.cy = clamp(g.cy - spd, 10, GAME_H - 10);
      if (k.has('arrowdown') || k.has('s')) g.cy = clamp(g.cy + spd, 10, GAME_H - 10);
      setCx(g.cx); setCy(g.cy);

      // Spawn enemies
      g.spawnTimer += dt;
      if (g.spawnTimer >= g.spawnInterval) {
        g.spawnTimer = 0;
        const e = mkEnemy(g.wave);
        if (e) g.enemies.push(e);
        g.waveCount++;
        if (g.waveCount >= 6 + g.wave * 3) {
          g.wave++; g.waveCount = 0;
          g.spawnInterval = Math.max(25, g.spawnInterval - 4);
          setWave(g.wave);
        }
      }

      // Spawn power-ups (every ~8 seconds)
      g.powerupTimer += dt;
      if (g.powerupTimer >= 480) {
        g.powerupTimer = 0;
        if (g.powerups.length < 2) {
          g.powerups.push(mkPowerUp());
        }
      }

      // Move power-ups toward player
      for (const p of g.powerups) {
        p.moveTimer += p.speed * dt;
        if (p.moveTimer >= 1) {
          p.moveTimer = 0;
          const dx = PLAYER_X - p.gx, dy = PLAYER_Y - p.gy;
          const d = Math.sqrt(dx*dx + dy*dy) || 1;
          p.gx += (dx/d) * 1.2 * dt;
          p.gy += (dy/d) * 1.2 * dt;
        }
      }

      // Power-up pickup (walk over to collect)
      for (const p of g.powerups) {
        const dx = PLAYER_X - p.gx, dy = PLAYER_Y - p.gy;
        if (Math.sqrt(dx*dx + dy*dy) < POWERUP_SIZE + 12) {
          if (p.kind === 'health' && g.lives < MAX_LIVES) {
            g.lives++;
            setLives(g.lives);
            g.booms.push({ id: id(), x: p.gx, y: p.gy, age: 0, maxAge: 10 });
          } else if (p.kind === 'boost') {
            g.boostActive = true;
            g.boostTimer = BOOST_DURATION;
            setBoostActive(true);
            setBoostTimeLeft(BOOST_DURATION);
            g.booms.push({ id: id(), x: p.gx, y: p.gy, age: 0, maxAge: 10 });
          }
          p.gx = -9999; // mark for removal
        }
      }
      g.powerups = g.powerups.filter(p => p.gx !== -9999);

      // Boost timer
      if (g.boostActive) {
        g.boostTimer -= dt / 60; // roughly seconds
        if (g.boostTimer <= 0) {
          g.boostActive = false;
          setBoostActive(false); setBoostTimeLeft(0);
        } else {
          setBoostTimeLeft(Math.ceil(g.boostTimer));
        }
      }

      // Move enemies
      for (const e of g.enemies) {
        e.moveTimer += e.speed * dt;
        if (e.moveTimer >= 1) {
          e.moveTimer = 0;
          const dx = PLAYER_X - e.gx, dy = PLAYER_Y - e.gy;
          const d = Math.sqrt(dx*dx + dy*dy) || 1;
          e.gx += (dx/d) * 1.5 * dt;
          e.gy += (dy/d) * 1.5 * dt;
        }
      }

      // Move bullets
      for (const b of g.bullets) {
        b.x += b.dx * 8 * dt;
        b.y += b.dy * 8 * dt;
        if (b.x < -10 || b.x > GAME_W + 10 || b.y < -10 || b.y > GAME_H + 10) b.dx = 999;
      }
      g.bullets = g.bullets.filter(b => b.dx !== 999);

      // Bullet-powerup hit (shoot = destroyed, wasted shot)
      for (const b of g.bullets) {
        for (const p of g.powerups) {
          const dx = b.x - p.gx, dy = b.y - p.gy;
          if (Math.sqrt(dx*dx + dy*dy) < POWERUP_SIZE * 0.8) {
            b.dx = 999;
            g.booms.push({ id: id(), x: p.gx, y: p.gy, age: 0, maxAge: 8 });
            p.gx = -9999;
          }
        }
      }
      g.powerups = g.powerups.filter(p => p.gx !== -9999);

      // Hit detection
      for (const b of g.bullets) {
        for (const e of g.enemies) {
          const dx = b.x - e.gx, dy = b.y - e.gy;
          if (Math.sqrt(dx*dx + dy*dy) < ENEMY_SIZE * 0.8) {
            b.dx = 999; e.hp--;
            g.booms.push({ id: id(), x: b.x, y: b.y, age: 0, maxAge: 6 });
            if (e.hp <= 0) {
              g.booms.push({ id: id(), x: e.gx, y: e.gy, age: 0, maxAge: 12 });
              g.score += e.points; g.waveCount++;
              setScore(g.score);
            }
          }
        }
      }
      g.enemies = g.enemies.filter(e => e.hp > 0);

      // Power-up pickup
      for (const p of g.powerups) {
        const dx = PLAYER_X - p.gx, dy = PLAYER_Y - p.gy;
        if (Math.sqrt(dx*dx + dy*dy) < POWERUP_SIZE + 10) {
          if (p.kind === 'health' && g.lives < MAX_LIVES) {
            g.lives++;
            setLives(g.lives);
            g.booms.push({ id: id(), x: p.gx, y: p.gy, age: 0, maxAge: 10 });
          } else if (p.kind === 'boost') {
            g.boostActive = true;
            g.boostTimer = BOOST_DURATION;
            setBoostActive(true);
            setBoostTimeLeft(BOOST_DURATION);
            g.booms.push({ id: id(), x: p.gx, y: p.gy, age: 0, maxAge: 10 });
          }
          p.gx = -9999; // mark for removal
        }
      }
      g.powerups = g.powerups.filter(p => p.gx !== -9999);

      // Enemy reaches player
      for (const e of g.enemies) {
        const dx = PLAYER_X - e.gx, dy = PLAYER_Y - e.gy;
        if (Math.sqrt(dx*dx + dy*dy) < ENEMY_SIZE) {
          e.hp = 0;
          g.lives--;
          g.enemies = g.enemies.filter(e2 => e2.hp > 0);
          g.booms.push({ id: id(), x: PLAYER_X, y: PLAYER_Y, age: 0, maxAge: 20 });
          setLives(g.lives);
          if (g.lives <= 0) {
            g.state = 'gameover';
            const h = Math.max(g.score, g.highScore);
            g.highScore = h; setHs(h);
            setScreen('gameover');
          }
        }
      }

      // Age booms
      for (const b of g.booms) b.age += dt;
      g.booms = g.booms.filter(b => b.age < b.maxAge);

      // Sync state
      setEnemies([...g.enemies]);
      setBullets([...g.bullets]);
      setBooms([...g.booms]);
      setPowerups([...g.powerups]);

      rafId.current = requestAnimationFrame(loop);
    };
    rafId.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId.current);
  }, []);

  // ---- FIRE ----
  const tryFire = useCallback(() => {
    const g = game.current;
    if (!g || g.state !== 'playing') return;
    const now = performance.now();
    const cooldown = g.boostActive ? FIRE_COOLDOWN_BOOST : FIRE_COOLDOWN_NORMAL;
    if (now - lastFireRef.current < cooldown) return;
    lastFireRef.current = now;
    const dx = g.cx - PLAYER_X, dy = g.cy - PLAYER_Y;
    const d = Math.sqrt(dx*dx + dy*dy) || 1;
    // Boost = double shot (spread)
    const spread = g.boostActive ? 0.15 : 0;
    if (spread > 0) {
      const angle = Math.atan2(dy, dx);
      [-spread, 0, spread].forEach(offset => {
        const a = angle + offset;
        g.bullets.push({ id: id(), x: PLAYER_X, y: PLAYER_Y, dx: Math.cos(a), dy: Math.sin(a) });
      });
    } else {
      g.bullets.push({ id: id(), x: PLAYER_X, y: PLAYER_Y, dx: dx/d, dy: dy/d });
    }
    setBullets([...g.bullets]);
  }, []);

  // ---- KEYS ----
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const g = game.current;
      const k = e.key.toLowerCase();
      keys.current.add(k);

      if (screen === 'title' && k === ' ') { e.preventDefault(); startGame(); return; }
      if (screen === 'gameover' && k === ' ') { e.preventDefault(); startGame(); return; }
      if (screen === 'playing' && k === ' ') { e.preventDefault(); tryFire(); return; }
      if (screen === 'playing' && k === 'p') {
        g!.state = 'paused'; setScreen('paused');
      } else if (screen === 'paused' && k === 'p') {
        g!.state = 'playing'; lastT.current = performance.now(); setScreen('playing');
      }
      if ([' ', 'arrowup','arrowdown','arrowleft','arrowright'].includes(k)) e.preventDefault();
    };
    const onUp = (e: KeyboardEvent) => { keys.current.delete(e.key.toLowerCase()); };
    document.addEventListener('keydown', onDown);
    document.addEventListener('keyup', onUp);
    return () => { document.removeEventListener('keydown', onDown); document.removeEventListener('keyup', onUp); };
  }, [screen, startGame, tryFire]);

  // ===== TITLE =====
  if (screen === 'title') {
    return (
      <div className={styles.monitor} ref={titleRef} tabIndex={0}>
        <div className={styles.powerLed}></div>
        <div className={styles.crtScreen}>
          <div className={styles.wrapper}>
            <div className={styles.terminalHeader}>
              <div className={styles.dots}>
                <div className={`${styles.dot} ${styles.dotRed}`}></div>
                <div className={`${styles.dot} ${styles.dotYellow}`}></div>
                <div className={`${styles.dot} ${styles.dotGreen}`}></div>
              </div>
              <div className={styles.headerTitle}>MATILDES // WASTELAND ZA</div>
              <div style={{ width: 54 }}></div>
            </div>
            <div className={styles.titleArea}>
              <div className={styles.titleArt}>
  <span className={styles.w}> ██╗   ██╗ ██████╗ ██╗██████╗     ███████╗██╗ ██████╗ ███╗   ██╗</span>
  <span className={styles.w}> ██║   ██║██╔═══██╗██║██╔══██╗    ██╔════╝██║██╔════╝ ████╗  ██║</span>
  <span className={styles.w}> ██║   ██║██║   ██║██║██║  ██║    ███████╗██║██║  ███╗██╔██╗ ██║</span>
  <span className={styles.w}> ╚██╗ ██╔╝██║   ██║██║██║  ██║    ╚════██║██║██║   ██║██║╚██╗██║</span>
  <span className={styles.w}>  ╚████╔╝ ╚██████╔╝██║██████╔╝    ███████║██║╚██████╔╝██║ ╚████║</span>
  <span className={styles.w}>   ╚═══╝   ╚═════╝ ╚═╝╚═════╝     ╚══════╝╚═╝ ╚═════╝ ╚═╝  ╚═══╝</span>
              </div>
              <div className={styles.titleSub}>DEFEND THE WASTELAND</div>
              <div className={styles.titleEnemyShowcase}>
                <img src="/wasteland/svgs/ghoul.svg" className={styles.enemyShowcaseImg} alt="" />
                <img src="/wasteland/svgs/drone.svg" className={styles.enemyShowcaseImg} alt="" />
                <img src="/wasteland/svgs/rad-beast.svg" className={styles.enemyShowcaseImg} alt="" />
                <img src="/wasteland/svgs/mutant.svg" className={styles.enemyShowcaseImg} alt="" />
              </div>
              <div className={styles.titleControls}>
                <div className={styles.ctrl}><span className={styles.k}>WASD</span>/<span className={styles.k}>ARROWS</span> Move</div>
                <div className={styles.ctrl}><span className={styles.k}>SPACE</span> Shoot</div>
                <div className={styles.ctrl}><span className={styles.k}>P</span> Pause</div>
              </div>
              <div className={styles.titleStart} onClick={startGame}>[ CLICK OR PRESS SPACE ]</div>
            </div>
          </div>
          <div className={styles.scanlines}></div>
          <div className={styles.scanlineBeam}></div>
          <div className={styles.vignette}></div>
        </div>
      </div>
    );
  }

  // ===== GAME OVER =====
  if (screen === 'gameover') {
    return (
      <div className={styles.monitor}>
        <div className={styles.powerLed}></div>
        <div className={styles.crtScreen}>
          <div className={styles.wrapper}>
            <div className={styles.terminalHeader}>
              <div className={styles.dots}>
                <div className={`${styles.dot} ${styles.dotRed}`}></div>
                <div className={`${styles.dot} ${styles.dotYellow}`}></div>
                <div className={`${styles.dot} ${styles.dotGreen}`}></div>
              </div>
              <div className={styles.headerTitle}>MATILDES // WASTELAND ZA</div>
              <div style={{ width: 54 }}></div>
            </div>
            <div className={styles.gameOverArea}>
              <div className={styles.goArt}>
  <span className={styles.goR}>  ██╗   ██╗ ██████╗ ██╗   ██╗    ██████╗ ███████╗███████╗██████╗ ███████╗██╗███████╗</span>
  <span className={styles.goR}>  ╚██╗ ██╔╝██╔═══██╗██║   ██║    ██╔══██╗██╔════╝██╔════╝██╔══██╗██╔════╝██║██╔════╝</span>
  <span className={styles.goR}>   ╚████╔╝ ██║   ██║██║   ██║    ██║  ██║█████╗  █████╗  ██████╔╝███████╗██║███████╗</span>
  <span className={styles.goR}>    ╚██╔╝  ██║   ██║██║   ██║    ██║  ██║██╔══╝  ██╔══╝  ██╔══██╗╚════██║██║╚════██║</span>
  <span className={styles.goR}>     ██║   ╚██████╔╝╚██████╔╝    ██████╔╝███████╗███████╗██║  ██║███████║██║███████║</span>
  <span className={styles.goR}>     ╚═╝    ╚═════╝  ╚═════╝     ╚═════╝ ╚══════╝╚══════╝╚═╝  ╚═╝╚══════╝╚═╝╚══════╝</span>
              </div>
              <div className={styles.goScore}>SCORE: <strong>{score}</strong> &nbsp; WAVE: <strong>{wave}</strong></div>
              {score >= hs && score > 0 && <div className={styles.newHs}>// NEW HIGH SCORE //</div>}
              <div className={styles.goRestart} onClick={startGame}>[ CLICK OR PRESS SPACE ]</div>
            </div>
          </div>
          <div className={styles.scanlines}></div>
          <div className={styles.scanlineBeam}></div>
          <div className={styles.vignette}></div>
        </div>
      </div>
    );
  }

  // ===== PLAYING / PAUSED =====
  return (
    <div className={styles.monitor}>
      <div className={styles.powerLed}></div>
      <div className={styles.crtScreen}>
        <div className={styles.wrapper}>
          <div className={styles.terminalHeader}>
            <div className={styles.dots}>
              <div className={`${styles.dot} ${styles.dotRed}`}></div>
              <div className={`${styles.dot} ${styles.dotYellow}`}></div>
              <div className={`${styles.dot} ${styles.dotGreen}`}></div>
            </div>
            <div className={styles.headerTitle}>MATILDES // WASTELAND ZA</div>
            <div style={{ width: 54 }}></div>
          </div>
          <div className={styles.hud}>
            <span>SCORE: <strong>{String(score).padStart(6,'0')}</strong></span>
            <span>WAVE: <strong>{wave}</strong></span>
            <span>LIVES: <strong>{'♥'.repeat(lives)}</strong></span>
            {boostActive && <span className={styles.boostTag}>[ BOOST: {boostTimeLeft}s ]</span>}
            {screen === 'paused' && <span className={styles.pauseTag}>[ PAUSED — P ]</span>}
          </div>
          <div className={styles.gameAreaWithSbar}>
            {/* Game canvas */}
            <div className={styles.gameArea}>
              {enemies.map(e => (
                <img
                  key={e.id}
                  src={`/wasteland/svgs/${e.kind}.svg`}
                  className={styles.enemy}
                  style={{ left: e.gx - ENEMY_SIZE/2, top: e.gy - ENEMY_SIZE/2, width: ENEMY_SIZE, height: ENEMY_SIZE }}
                  alt=""
                />
              ))}
              {powerups.map(p => (
                <img
                  key={p.id}
                  src={POWERUP_DEF[p.kind].svg}
                  className={p.kind === 'boost' ? styles.powerupBoost : styles.powerupHealth}
                  style={{ left: p.gx - POWERUP_SIZE/2, top: p.gy - POWERUP_SIZE/2, width: POWERUP_SIZE, height: POWERUP_SIZE }}
                  alt=""
                />
              ))}
              {bullets.map(b => (
                <div key={b.id} className={styles.bullet} style={{ left: b.x - 3, top: b.y - 3 }} />
              ))}
              {booms.map(b => (
                <div
                  key={b.id}
                  className={b.age < b.maxAge * 0.5 ? styles.boomF : styles.boomE}
                  style={{ left: b.x - 12, top: b.y - 12 }}
                />
              ))}
              <img
                src="/wasteland/svgs/mainchar.svg"
                className={styles.player}
                style={{ left: PLAYER_X - 16, top: PLAYER_Y - 16 }}
                alt=""
              />
              <img
                src="/wasteland/svgs/crosshair.svg"
                className={styles.crosshair}
                style={{ left: cx - CROSSHAIR_SIZE/2, top: cy - CROSSHAIR_SIZE/2, width: CROSSHAIR_SIZE, height: CROSSHAIR_SIZE }}
                alt=""
              />
            </div>
            {/* Scoreboard sidebar */}
            <div className={styles.scoreboard}>
              <div className={styles.sbTitle}>TARGETS</div>
              {([
                { kind: 'ghoul',      label: 'GHOUL',      pts: 10 },
                { kind: 'mutant',     label: 'MUTANT',     pts: 25 },
                { kind: 'drone',      label: 'DRONE',      pts: 15 },
                { kind: 'rad-beast',  label: 'RAD-BEAST',  pts: 20 },
              ] as const).map(item => (
                <div key={item.kind} className={styles.sbRow}>
                  <img src={`/wasteland/svgs/${item.kind}.svg`} className={styles.sbImg} alt="" />
                  <span className={styles.sbName}>{item.label}</span>
                  <span className={styles.sbPts}>+{item.pts}</span>
                </div>
              ))}
              <div className={styles.sbDivider}></div>
              <div className={styles.sbTitle}>POWER-UPS</div>
              {([
                { kind: 'health' as PowerUpKind, label: '+1 LIFE', pts: '' },
                { kind: 'boost' as PowerUpKind,  label: 'x2 SHOT',  pts: '10s' },
              ]).map(item => (
                <div key={item.kind} className={styles.sbRow}>
                  <img src={POWERUP_DEF[item.kind].svg} className={styles.sbImg} alt="" />
                  <span className={styles.sbName}>{item.label}</span>
                  <span className={item.kind === 'boost' ? styles.sbPtsBoost : styles.sbPts}>{item.pts}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={styles.scanlines}></div>
        <div className={styles.scanlineBeam}></div>
        <div className={styles.vignette}></div>
      </div>
    </div>
  );
}
