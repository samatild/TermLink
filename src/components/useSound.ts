'use client';

import { useRef, useState, useCallback, useEffect } from 'react';

/**
 * Procedural retro terminal sounds via Web Audio API.
 * No audio files — everything is synthesized with oscillators + noise.
 */
export type SoundAPI = ReturnType<typeof useSound>;

export function useSound() {
  const ctxRef = useRef<AudioContext | null>(null);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  // Resume AudioContext on first user interaction anywhere on the page
  useEffect(() => {
    const resume = () => {
      if (ctxRef.current && ctxRef.current.state === 'suspended') {
        ctxRef.current.resume();
      } else if (!ctxRef.current && !mutedRef.current) {
        // Create context on first interaction if unmuted
        getCtx();
      }
    };
    document.addEventListener('click', resume, { once: false });
    document.addEventListener('keydown', resume, { once: false });
    document.addEventListener('touchstart', resume, { once: false });
    return () => {
      document.removeEventListener('click', resume);
      document.removeEventListener('keydown', resume);
      document.removeEventListener('touchstart', resume);
    };
  }, [getCtx]);

  const toggleMute = useCallback(() => {
    setMuted(prev => {
      const next = !prev;
      mutedRef.current = next;
      // Lazy-init AudioContext on first unmute (user gesture required)
      if (!next) getCtx();
      return next;
    });
  }, [getCtx]);

  // ── Helpers ──

  const noise = useCallback((ctx: AudioContext, duration: number, gain: number) => {
    const len = ctx.sampleRate * duration;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(g);
    return { src, gain: g };
  }, []);

  // ── Typewriter click (boot sequence) ──
  const playClick = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = getCtx();
    const t = ctx.currentTime;
    // Soft sine ping — less harsh than noise burst
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1800, t);
    osc.frequency.exponentialRampToValueAtTime(800, t + 0.012);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.03, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.015);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.015);
  }, [getCtx]);

  // ── Key press / Enter submit ──
  const playEnter = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = getCtx();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 1200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.04, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.03);
  }, [getCtx]);

  // ── Error / denied beep ──
  const playError = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = getCtx();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(120, t + 0.15);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.07, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }, [getCtx]);

  // ── Tab autocomplete tick ──
  const playTab = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = getCtx();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 1200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.04, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.03);
  }, [getCtx]);

  // ── Clear screen — CRT static sweep ──
  const playClear = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = getCtx();
    const t = ctx.currentTime;
    const { src, gain } = noise(ctx, 0.25, 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(4000, t);
    lp.frequency.exponentialRampToValueAtTime(200, t + 0.25);
    gain.connect(lp).connect(ctx.destination);
    src.start(t);
    src.stop(t + 0.25);
  }, [getCtx, noise]);

  // ── Game launch — rising power-up tone ──
  const playGameLaunch = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = getCtx();
    const t = ctx.currentTime;
    // Rising sine
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(800, t + 0.3);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.08, t);
    g.gain.setValueAtTime(0.08, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.4);
    // Confirmation beep
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 880;
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0, t);
    g2.gain.setValueAtTime(0.06, t + 0.3);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    osc2.connect(g2).connect(ctx.destination);
    osc2.start(t + 0.3);
    osc2.stop(t + 0.5);
  }, [getCtx]);

  // ── Nuke explosion — deep rumble + static ──
  const playNuke = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = getCtx();
    const t = ctx.currentTime;
    // Deep rumble
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(60, t);
    osc.frequency.exponentialRampToValueAtTime(20, t + 2.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.15, t);
    g.gain.setValueAtTime(0.15, t + 0.5);
    g.gain.exponentialRampToValueAtTime(0.001, t + 2.5);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 2.5);
    // Static crackle
    const { src, gain: ng } = noise(ctx, 2.5, 0.12);
    ng.gain.setValueAtTime(0.12, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 2.5);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 800;
    bp.Q.value = 0.5;
    ng.connect(bp).connect(ctx.destination);
    src.start(t);
    src.stop(t + 2.5);
    // Impact thump
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(100, t);
    osc2.frequency.exponentialRampToValueAtTime(30, t + 0.3);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.2, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc2.connect(g2).connect(ctx.destination);
    osc2.start(t);
    osc2.stop(t + 0.4);
  }, [getCtx, noise]);

  // ── Game: Background music — looping wasteland drone + arpeggio ──
  const bgMusicRef = useRef<{ oscs: OscillatorNode[]; gains: GainNode[]; interval: ReturnType<typeof setInterval> } | null>(null);

  const playBgMusic = useCallback(() => {
    if (mutedRef.current) return;
    stopBgMusic();                       // stop any existing
    const ctx = getCtx();
    const t = ctx.currentTime;

    // Low bass drone
    const bass = ctx.createOscillator();
    bass.type = 'sawtooth';
    bass.frequency.value = 55;           // A1
    const bassG = ctx.createGain();
    bassG.gain.value = 0.04;
    const bassF = ctx.createBiquadFilter();
    bassF.type = 'lowpass';
    bassF.frequency.value = 200;
    bass.connect(bassG).connect(bassF).connect(ctx.destination);
    bass.start(t);

    // Sub-bass pulse
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.value = 36.7;          // D1
    const subG = ctx.createGain();
    subG.gain.value = 0.03;
    sub.connect(subG).connect(ctx.destination);
    sub.start(t);

    // Arpeggio notes — scheduled in a loop
    const arpNotes = [220, 261.6, 329.6, 293.7, 349.2, 329.6, 261.6, 220]; // Am pentatonic-ish
    let step = 0;
    const interval = setInterval(() => {
      if (mutedRef.current || !ctxRef.current) return;
      const now = ctxRef.current.currentTime;
      const osc = ctxRef.current.createOscillator();
      osc.type = 'square';
      osc.frequency.value = arpNotes[step % arpNotes.length];
      const g = ctxRef.current.createGain();
      g.gain.setValueAtTime(0.025, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      const f = ctxRef.current.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1200;
      osc.connect(g).connect(f).connect(ctxRef.current.destination);
      osc.start(now);
      osc.stop(now + 0.25);
      step++;
    }, 320);

    bgMusicRef.current = { oscs: [bass, sub], gains: [bassG, subG], interval };
  }, [getCtx]);

  const stopBgMusic = useCallback(() => {
    const bg = bgMusicRef.current;
    if (!bg) return;
    clearInterval(bg.interval);
    bg.oscs.forEach(o => { try { o.stop(); } catch {} });
    bgMusicRef.current = null;
  }, []);

  // ── Game: Snake background music — tense, faster, minor key ──
  const playSnakeMusic = useCallback(() => {
    if (mutedRef.current) return;
    stopBgMusic();                       // shares bgMusicRef — stops any existing
    const ctx = getCtx();
    const t = ctx.currentTime;

    // Dark bass pulse (E1, triangle for rounder tone)
    const bass = ctx.createOscillator();
    bass.type = 'triangle';
    bass.frequency.value = 41.2;         // E1
    const bassG = ctx.createGain();
    bassG.gain.value = 0.05;
    bass.connect(bassG).connect(ctx.destination);
    bass.start(t);

    // Tense high drone (B3, detuned slightly)
    const drone = ctx.createOscillator();
    drone.type = 'sawtooth';
    drone.frequency.value = 247;         // B3
    drone.detune.value = -8;
    const droneG = ctx.createGain();
    droneG.gain.value = 0.015;
    const droneF = ctx.createBiquadFilter();
    droneF.type = 'lowpass';
    droneF.frequency.value = 600;
    drone.connect(droneG).connect(droneF).connect(ctx.destination);
    drone.start(t);

    // Fast staccato arpeggio — E minor, 180ms steps
    const arpNotes = [164.8, 196, 247, 329.6, 247, 196, 164.8, 123.5]; // Em: E3 G3 B3 E4 B3 G3 E3 B2
    let step = 0;
    const interval = setInterval(() => {
      if (mutedRef.current || !ctxRef.current) return;
      const now = ctxRef.current.currentTime;
      const osc = ctxRef.current.createOscillator();
      osc.type = 'square';
      osc.frequency.value = arpNotes[step % arpNotes.length];
      const g = ctxRef.current.createGain();
      g.gain.setValueAtTime(0.03, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      const f = ctxRef.current.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 900;
      osc.connect(g).connect(f).connect(ctxRef.current.destination);
      osc.start(now);
      osc.stop(now + 0.12);
      step++;
    }, 180);

    bgMusicRef.current = { oscs: [bass, drone], gains: [bassG, droneG], interval };
  }, [getCtx, stopBgMusic]);

  // ── Game: Shoot — quick laser pew ──
  const playShoot = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = getCtx();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.08);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  }, [getCtx]);

  // ── Game: Player hit — low thump + distortion ──
  const playPlayerHit = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = getCtx();
    const t = ctx.currentTime;
    // Impact thump
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.2);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.3);
    // Noise crunch
    const { src, gain: ng } = noise(ctx, 0.15, 0.1);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 500;
    bp.Q.value = 2;
    ng.connect(bp).connect(ctx.destination);
    src.start(t);
    src.stop(t + 0.15);
  }, [getCtx, noise]);

  // ── Game: Powerup pickup — ascending chime ──
  const playPowerup = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = getCtx();
    const t = ctx.currentTime;
    const notes = [523.3, 659.3, 784, 1047]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      const start = t + i * 0.07;
      g.gain.setValueAtTime(0.06, start);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.15);
      osc.connect(g).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.15);
    });
  }, [getCtx]);

  return {
    muted,
    toggleMute,
    getCtx,
    playClick,
    playEnter,
    playError,
    playTab,
    playClear,
    playGameLaunch,
    playNuke,
    playBgMusic,
    stopBgMusic,
    playSnakeMusic,
    playShoot,
    playPlayerHit,
    playPowerup,
  };
}
