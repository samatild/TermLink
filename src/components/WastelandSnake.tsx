'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import styles from './WastelandSnake.module.css';
import type { SoundAPI } from './useSound';

// ===== CONSTANTS =====
const COLS = 40;
const ROWS = 25;
const CELL = 16; // px per cell
const TICK_MS = 120; // base speed
const BOARD_W = COLS * CELL;
const BOARD_H = ROWS * CELL;

// ===== TYPES =====
type Dir = 'up' | 'down' | 'left' | 'right';
type GameScreen = 'title' | 'playing' | 'gameover';
type CellKind = 'empty' | 'snake-head' | 'snake-body' | 'cap' | 'battery' | 'barrier';

interface Pos { x: number; y: number; }

// ===== HELPERS =====
const eq = (a: Pos, b: Pos) => a.x === b.x && a.y === b.y;
const rndInt = (max: number) => Math.floor(Math.random() * max);

function randomFreePos(snake: Pos[], barriers: Pos[], food: Pos | null, battery: Pos | null): Pos {
  for (let tries = 0; tries < 500; tries++) {
    const p = { x: rndInt(COLS), y: rndInt(ROWS) };
    if (snake.some(s => eq(s, p))) continue;
    if (barriers.some(b => eq(b, p))) continue;
    if (food && eq(food, p)) continue;
    if (battery && eq(battery, p)) continue;
    return p;
  }
  return { x: 0, y: 0 };
}

function generateBarriers(wave: number): Pos[] {
  const count = Math.min(wave * 3, 30);
  const barriers: Pos[] = [];
  const center = { x: Math.floor(COLS / 2), y: Math.floor(ROWS / 2) };
  for (let i = 0; i < count; i++) {
    for (let tries = 0; tries < 50; tries++) {
      const p = { x: rndInt(COLS), y: rndInt(ROWS) };
      // Keep center area clear for spawn
      if (Math.abs(p.x - center.x) < 4 && Math.abs(p.y - center.y) < 4) continue;
      if (barriers.some(b => eq(b, p))) continue;
      barriers.push(p);
      break;
    }
  }
  return barriers;
}

// ===== COMPONENT =====
interface WastelandSnakeProps {
  embedded?: boolean;
  onExit?: () => void;
  sound?: SoundAPI;
}

export default function WastelandSnake({ embedded = false, onExit, sound }: WastelandSnakeProps) {
  const [screen, setScreen] = useState<GameScreen>('title');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [length, setLength] = useState(3);

  // Game state in refs (mutated in interval, synced to render)
  const snakeRef = useRef<Pos[]>([]);
  const dirRef = useRef<Dir>('right');
  const nextDirRef = useRef<Dir>('right');
  const foodRef = useRef<Pos | null>(null);
  const batteryRef = useRef<Pos | null>(null);
  const barriersRef = useRef<Pos[]>([]);
  const scoreRef = useRef(0);
  const growRef = useRef(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const soundRef = useRef(sound);
  soundRef.current = sound;

  // Render grid
  const [grid, setGrid] = useState<CellKind[][]>([]);

  const buildGrid = useCallback(() => {
    const g: CellKind[][] = Array.from({ length: ROWS }, () => Array(COLS).fill('empty'));
    for (const b of barriersRef.current) {
      if (b.y >= 0 && b.y < ROWS && b.x >= 0 && b.x < COLS) g[b.y][b.x] = 'barrier';
    }
    if (foodRef.current) g[foodRef.current.y][foodRef.current.x] = 'cap';
    if (batteryRef.current) g[batteryRef.current.y][batteryRef.current.x] = 'battery';
    const snake = snakeRef.current;
    for (let i = snake.length - 1; i >= 0; i--) {
      const s = snake[i];
      if (s.y >= 0 && s.y < ROWS && s.x >= 0 && s.x < COLS) {
        g[s.y][s.x] = i === 0 ? 'snake-head' : 'snake-body';
      }
    }
    setGrid(g);
  }, []);

  const stopTick = useCallback(() => {
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
  }, []);

  const gameOver = useCallback(() => {
    stopTick();
    soundRef.current?.playPlayerHit();
    soundRef.current?.stopBgMusic();
    const s = scoreRef.current;
    setHighScore(prev => Math.max(prev, s));
    setScreen('gameover');
  }, [stopTick]);

  const tick = useCallback(() => {
    const snake = snakeRef.current;
    if (!snake.length) return;

    dirRef.current = nextDirRef.current;
    const head = snake[0];
    const d = dirRef.current;
    const next: Pos = {
      x: head.x + (d === 'left' ? -1 : d === 'right' ? 1 : 0),
      y: head.y + (d === 'up' ? -1 : d === 'down' ? 1 : 0),
    };

    // Wall collision
    if (next.x < 0 || next.x >= COLS || next.y < 0 || next.y >= ROWS) { gameOver(); return; }
    // Self collision
    if (snake.some(s => eq(s, next))) { gameOver(); return; }
    // Barrier collision
    if (barriersRef.current.some(b => eq(b, next))) { gameOver(); return; }

    // Move
    const newSnake = [next, ...snake];
    if (growRef.current > 0) {
      growRef.current--;
    } else {
      newSnake.pop();
    }
    snakeRef.current = newSnake;

    // Eat cap
    if (foodRef.current && eq(next, foodRef.current)) {
      scoreRef.current += 10;
      growRef.current += 1;
      setScore(scoreRef.current);
      setLength(newSnake.length + growRef.current);
      soundRef.current?.playPowerup();
      foodRef.current = randomFreePos(newSnake, barriersRef.current, null, batteryRef.current);
      // Chance to spawn battery
      if (!batteryRef.current && Math.random() < 0.15) {
        batteryRef.current = randomFreePos(newSnake, barriersRef.current, foodRef.current, null);
      }
    }

    // Eat battery
    if (batteryRef.current && eq(next, batteryRef.current)) {
      scoreRef.current += 25;
      growRef.current += 2;
      setScore(scoreRef.current);
      setLength(newSnake.length + growRef.current);
      soundRef.current?.playPowerup();
      batteryRef.current = null;
    }

    buildGrid();
  }, [buildGrid, gameOver]);

  const startGame = useCallback(() => {
    stopTick();
    const cx = Math.floor(COLS / 2);
    const cy = Math.floor(ROWS / 2);
    snakeRef.current = [
      { x: cx, y: cy },
      { x: cx - 1, y: cy },
      { x: cx - 2, y: cy },
    ];
    dirRef.current = 'right';
    nextDirRef.current = 'right';
    scoreRef.current = 0;
    growRef.current = 0;
    barriersRef.current = generateBarriers(1);
    foodRef.current = randomFreePos(snakeRef.current, barriersRef.current, null, null);
    batteryRef.current = null;

    setScore(0);
    setLength(3);
    setScreen('playing');
    buildGrid();

    soundRef.current?.playSnakeMusic();
    tickRef.current = setInterval(tick, TICK_MS);
    containerRef.current?.focus();
  }, [stopTick, buildGrid, tick]);

  // Cleanup on unmount
  useEffect(() => () => { stopTick(); soundRef.current?.stopBgMusic(); }, [stopTick]);

  // Key handler
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();

      if (k === 'escape' && embedded && onExit) { e.preventDefault(); stopTick(); soundRef.current?.stopBgMusic(); onExit(); return; }

      if (screen === 'title' && (k === ' ' || k === 'enter')) { e.preventDefault(); startGame(); return; }
      if (screen === 'gameover' && (k === ' ' || k === 'enter')) { e.preventDefault(); startGame(); return; }

      if (screen === 'playing') {
        const cur = dirRef.current;
        if ((k === 'arrowup' || k === 'w') && cur !== 'down') { nextDirRef.current = 'up'; }
        else if ((k === 'arrowdown' || k === 's') && cur !== 'up') { nextDirRef.current = 'down'; }
        else if ((k === 'arrowleft' || k === 'a') && cur !== 'right') { nextDirRef.current = 'left'; }
        else if ((k === 'arrowright' || k === 'd') && cur !== 'left') { nextDirRef.current = 'right'; }
      }

      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [screen, startGame, embedded, onExit, stopTick]);

  // ===== RENDER HELPERS =====
  const cellChar = (kind: CellKind): string => {
    switch (kind) {
      case 'snake-head': return 'v';
      case 'snake-body': return '-';
      case 'cap': return '*';
      case 'battery': return '+';
      case 'barrier': return '#';
      default: return '\u00B7'; // middle dot
    }
  };

  const cellClass = (kind: CellKind): string => {
    switch (kind) {
      case 'snake-head': return styles.snakeHead;
      case 'snake-body': return styles.snakeBody;
      case 'cap': return styles.cap;
      case 'battery': return styles.battery;
      case 'barrier': return styles.barrier;
      default: return styles.empty;
    }
  };

  // ===== CHROME WRAPPER =====
  const wrapChrome = (content: React.ReactNode, ref?: React.Ref<HTMLDivElement>) => {
    if (embedded) {
      return (
        <div className={styles.embeddedRoot} ref={ref as React.Ref<HTMLDivElement>} tabIndex={0}>
          {content}
        </div>
      );
    }
    return (
      <div className={styles.monitor} ref={ref as React.Ref<HTMLDivElement>} tabIndex={0}>
        <div className={styles.powerLed}></div>
        <div className={styles.crtScreen}>
          <div className={styles.wrapper}>
            <div className={styles.terminalHeader}>
              <div className={styles.dots}>
                <div className={`${styles.dot} ${styles.dotRed}`}></div>
                <div className={`${styles.dot} ${styles.dotYellow}`}></div>
                <div className={`${styles.dot} ${styles.dotGreen}`}></div>
              </div>
              <div className={styles.headerTitle}>MATILDES // WASTELAND SNAKE</div>
              <div style={{ width: 54 }}></div>
            </div>
            {content}
          </div>
          <div className={styles.scanlines}></div>
          <div className={styles.scanlineBeam}></div>
          <div className={styles.vignette}></div>
        </div>
      </div>
    );
  };

  // ===== TITLE =====
  if (screen === 'title') {
    return wrapChrome(
      <div className={styles.titleArea}>
        <div className={styles.titleArt}>
          <span className={styles.w}>{'  ██╗    ██╗ █████╗ ███████╗████████╗███████╗'}</span>
          <span className={styles.w}>{'  ██║    ██║██╔══██╗██╔════╝╚══██╔══╝██╔════╝'}</span>
          <span className={styles.w}>{'  ██║ █╗ ██║███████║███████╗   ██║   █████╗'}</span>
          <span className={styles.w}>{'  ██║███╗██║██╔══██║╚════██║   ██║   ██╔══╝'}</span>
          <span className={styles.w}>{'  ╚███╔███╔╝██║  ██║███████║   ██║   ███████╗'}</span>
          <span className={styles.w}>{'   ╚══╝╚══╝ ╚═╝  ╚═╝╚══════╝   ╚═╝   ╚══════╝'}</span>
          <span className={styles.w}>{''}</span>
          <span className={styles.w}>{'  ███████╗███╗   ██╗ █████╗ ██╗  ██╗███████╗'}</span>
          <span className={styles.w}>{'  ██╔════╝████╗  ██║██╔══██╗██║ ██╔╝██╔════╝'}</span>
          <span className={styles.w}>{'  ███████╗██╔██╗ ██║███████║█████╔╝ █████╗'}</span>
          <span className={styles.w}>{'  ╚════██║██║╚██╗██║██╔══██║██╔═██╗ ██╔══╝'}</span>
          <span className={styles.w}>{'  ███████║██║ ╚████║██║  ██║██║  ██╗███████╗'}</span>
          <span className={styles.w}>{'  ╚══════╝╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝'}</span>
        </div>
        <div className={styles.titleSub}>IRRADIATED RAD-ROACH SIMULATOR</div>
        <div className={styles.titleLegend}>
          <span><span className={styles.capGlyph}>*</span> NUKA CAP (+10)</span>
          <span><span className={styles.batteryGlyph}>+</span> FISSION BATTERY (+25)</span>
          <span><span className={styles.barrierGlyph}>#</span> RAD-BARRIER (LETHAL)</span>
        </div>
        <div className={styles.titleControls}>
          <div className={styles.ctrl}><span className={styles.k}>WASD</span>/<span className={styles.k}>ARROWS</span> Move</div>
          {embedded && <div className={styles.ctrl}><span className={styles.k}>ESC</span> Exit game</div>}
        </div>
        <div className={styles.titleStart} onClick={startGame}>[ CLICK OR PRESS SPACE ]</div>
      </div>,
      containerRef,
    );
  }

  // ===== GAME OVER =====
  if (screen === 'gameover') {
    return wrapChrome(
      <div className={styles.gameOverArea}>
        <div className={styles.goTitle}>RADIATION OVERDOSE</div>
        <div className={styles.goScore}>
          SCORE: <strong>{score}</strong> &nbsp; LENGTH: <strong>{length}</strong>
        </div>
        {score >= highScore && score > 0 && <div className={styles.newHs}>// NEW HIGH SCORE //</div>}
        <div className={styles.goRestart} onClick={startGame}>[ CLICK OR PRESS SPACE ]</div>
        {embedded && <div className={styles.goRestart} onClick={onExit}>[ ESC TO EXIT ]</div>}
      </div>,
    );
  }

  // ===== PLAYING =====
  return wrapChrome(
    <>
      <div className={styles.hud}>
        <span>SCORE: <strong>{String(score).padStart(5, '0')}</strong></span>
        <span>LENGTH: <strong>{length}</strong></span>
        <span>HI: <strong>{String(highScore).padStart(5, '0')}</strong></span>
      </div>
      <div className={styles.boardWrap}>
        <div className={styles.board} style={{ width: BOARD_W, height: BOARD_H }}>
          {grid.map((row, ry) => (
            <div key={ry} className={styles.row}>
              {row.map((cell, cx) => (
                <span key={cx} className={`${styles.cell} ${cellClass(cell)}`}>
                  {cellChar(cell)}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>,
  );
}
