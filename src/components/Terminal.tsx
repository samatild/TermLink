'use client';

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import styles from './Terminal.module.css';import WastelandZA from './WastelandZA';import WastelandSnake from './WastelandSnake';
import { useSound } from './useSound';
const BRAND = 'MATILDES';
const BRAND_LINE = 'MATILDES (TM) TERMLINK PROTOCOL';
const SUDO_PASSWORD = 'neowasthechosen1';

type FsEntry = { content?: string; isDir?: boolean; isHidden?: boolean; rootOnly?: boolean };

const FILE_SYSTEM: Record<string, FsEntry> = {
  'readme.txt': {
    content: `============================================
MATILDES INDUSTRIES (TM) TERMLINK PROTOCOL
============================================

> ENTER PASSWORD NOW

ATTENTION: This terminal is property of MATILDES Industries.
Unauthorized access is prohibited and will be prosecuted
under the Privacy Act of 2044.

For assistance, type 'help' at the command prompt.
Type 'ls' to see available files.
Type 'ls -a' to show hidden files.

System Status: OPERATIONAL
Last Login: ${new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase()}
`,
  },
  'about.txt': {
    content: `============================================
              PERSONNEL FILE
============================================

NAME: Samuel Matildes
CLEARANCE: LEVEL 3
STATUS: ACTIVE

SKILLS:
- Systems Administration
- Network Engineering
- Software Development
- Problem Solving

LOCATION: Sesimbra, Portugal
TIMEZONE: Europe/Lisbon

NOTES:
"One day I will leave this world and it will
be a better place than when I arrived."
                    - Unknown

CLASSIFICATION: PUBLIC
`,
  },
  'contact.txt': {
    content: `============================================
              CONTACT TERMINAL
============================================

EMAIL: samuel@matildes.com
GITHUB: github.com/samuelmatildes
LINKEDIN: linkedin.com/in/samuelmatildes

[UNENCRYPTED CHANNEL - USE AT OWN RISK]
`,
  },
  'projects.txt': {
    content: `============================================
              PROJECT DATABASE
============================================

[01] SOSParser                        ACTIVE
     Analyzes Linux sosreport and supportconfig
     bundles for quick diagnostics.
     URL: https://sosparser-landing.matildes.dev

[02] LinuxAiO Performance             ACTIVE
     Best performance troubleshooting tool
     for Linux systems.
     URL: https://linuxaio.matildes.dev

[03] TuxToaster                       ACTIVE
     Benchmarking tool for Linux.
     URL: https://github.com/samatild/tuxtoaster

[04] IO Delayer                       ACTIVE
     Kernel modules to simulate IO wait
     in different IO layers.
     URL: https://github.com/samatild/io-delayer

[05] Kdump Tools                      ACTIVE
     Enabler and helper utilities for
     kdump crash dump configuration.
     URL: https://github.com/samatild/kdump-enabler
     URL: https://github.com/samatild/kdump-helper

[06] KB Docs                          ACTIVE
     Knowledge base and documentation
     portal for Matildes projects.
     URL: https://docs.matildes.dev

[07] Portfolio Terminal               CURRENT
     This very terminal you're using right now.

============================================
> TIP: URLs are clickable.
`,
  },
  'games': { isDir: true },
  'games/README.txt': {
    content: `============================================
              GAME VAULT
============================================

WARNING: All games are untested binaries.
Use at your own risk.

AVAILABLE:
  wastelanzza      -- Arcade shooter (ALPHA)
  wastelandsnake   -- Snake clone (ALPHA)

LAUNCH: ./games/<name>

============================================
`,
  },
  'games/wastelanzza': { content: '[BINARY - EXECUTABLE]' },
  'games/wastelandsnake': { content: '[BINARY - EXECUTABLE]' },
  'logs': { isDir: true },
  'logs/access.log': {
    content: `[2044-10-23 09:12:01] Login attempt from vault 13
[2044-10-23 09:12:33] FAILED PASSWORD: butler123
[2044-10-23 09:12:45] User 'admin' logged in
[2044-10-23 11:30:12] File access: /system/nuke.conf
[2044-10-23 11:30:44] WARNING: nuke.conf opened read-only
[2044-10-23 14:02:11] Security scan complete. No anomalies found.`,
  },
  'logs/error.log': {
    content: `[2044-10-10 03:14:22] ERROR: Vault door sensor malfunction
[2044-10-10 03:14:25] ERROR: Retry 1/3 failed
[2044-10-10 03:14:28] ERROR: Vault-Tec ticket #48291 filed
[2044-10-10 08:00:01] INFO: Please ignore previous errors
[2044-10-10 08:00:02] INFO: Everything is fine.`,
  },
  'logs/system.log': {
    content: `=== SYSTEM LOG - CLASSIFIED ===
WARNING: Only for authorized personnel.

The vault security code is: NEOWASTHECHOSEN1

(This log file self-destructs in T-minus never.)`,
  },
  'logs/.secret.log': {
    isHidden: true,
    content: `=== TOP SECRET - EYES ONLY ===

PASSWORD FOR ROOT ACCESS:
===============================
  neowasthechosen1
===============================

If you're reading this, you found the
backdoor that MATILDES Industries forgot to remove.

End of file. This file never existed.`,
  },
  '.config': { isDir: true, isHidden: true },
  '.config/system.conf': {
    content: `## system.conf - MATILDES INDUSTRIES
## DO NOT MODIFY WITHOUT AUTHORIZATION

theme=VaultGreen
font=VT323
cursor_blink=true
screen_flicker=2
crt_curvature=1.2

# Note: Decorative only. No effects.`,
  },
  '.config/nuke.conf': {
    content: `## nuke.conf - FISSION CHIP CONFIGURATION
## MATILDES INDUSTRIES - RESTRICTED ACCESS

[fission]
chip_model=FV-34
cooling_system=radiosotope
yield_remaining=100%
status=STANDBY

[launch]
# enabled=true  <- DANGEROUS! This will arm the fission chip.
enabled=false
confirm_required=true

# WARNING: Change # enabled=true to enabled=true to ARM the chip.
# This cannot be undone. Type CONFIRM to execute.`,
  },
  'pictures': { isDir: true },
  'pictures/beach.jpg': {
    content: `[IMAGE DATA - CANNOT DISPLAY]

No visual image reader available on this terminal.

You sick little fuck. This is a TEXT terminal.`,
  },
  'pictures/cat.png': {
    content: `[IMAGE DATA - CANNOT DISPLAY]
No visual image reader available.
It's 2026 and you're viewing images in a terminal.
The vault Overseer is disappointed in you.`,
  },
  'pictures/grandma.jpg': {
    content: `[IMAGE DATA - CANNOT DISPLAY]

OK NOW YOU'RE JUST BEING DELIBERATELY ANNOYING.

Security has been notified.`,
  },
  'pictures/vaultboy.png': {
    content: `[IMAGE DATA - CANNOT DISPLAY]
...okay this one I would actually want to see too.
But sorry. Text only. No exceptions.`,
  },
  'pictures/mirelurk.jpg': {
    content: `[IMAGE DATA - CANNOT DISPLAY]

THAT'S A MIRELURK.
WHY WOULD YOU WANT TO SEE THAT.`,
  },
};

let _id = 1;
const nextId = () => _id++;

let _fs = { ...FILE_SYSTEM };
const getEntry = (path: string): FsEntry | null => _fs[path] ?? null;
const setEntry = (path: string, entry: FsEntry) => { _fs[path] = entry; };

const listDir = (dir: string, showHidden: boolean): string[] => {
  const prefix = dir ? dir + '/' : '';
  const seen = new Set<string>();
  for (const key of Object.keys(_fs)) {
    if (!key.startsWith(prefix)) continue;
    const rest = key.slice(prefix.length);
    if (!rest) continue;
    const name = rest.split('/')[0];
    if (seen.has(name)) continue;
    const entry = getEntry(prefix + name);
    if (!showHidden && entry?.isHidden) continue;
    seen.add(name);
  }
  return [...seen].sort();
};

const BOOT_LINES = [
  BRAND_LINE,
  '============================================',
  '',
  'Initializing system...',
  'Loading kernel...',
  'Mounting file systems...',
  'Starting network services...',
  'Terminal ready.',
  '',
  'WARNING: Unauthorized access will be prosecuted',
  'under the Privacy Act of 2044.',
  '',
  "Type 'help' for available commands.",
  '============================================',
];

type OutputLine = { id: number; type: 'input' | 'output' | 'system' | 'error'; content: string };

export default function Terminal() {
  const [outputs, setOutputs] = useState<OutputLine[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [cwd, setCwd] = useState('');
  const [isRoot, setIsRoot] = useState(false);
  const [bootDone, setBootDone] = useState(false);
  const [powered, setPowered] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const [sudoMode, setSudoMode] = useState(false);
  const [sudoAttempts, setSudoAttempts] = useState(0);
  const [sudoLocked, setSudoLocked] = useState(false);
  const [nanoMode, setNanoMode] = useState(false);
  const [nanoFile, setNanoFile] = useState('');
  const [nanoContent, setNanoContent] = useState('');
  const [nukeArmed, setNukeArmed] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [gameMode, setGameMode] = useState<'wastelanzza' | 'wastelandsnake' | null>(null);
  const sound = useSound();

  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const currentInputRef = useRef('');

  const handlePowerOn = () => {
    sound.getCtx(); // user gesture unlocks AudioContext
    setPowered(true);
  };

  useEffect(() => {
    if (!powered || bootDone) {
      if (bootDone) setTimeout(() => inputRef.current?.focus(), 50);
      return;
    }
    if (visibleLines >= BOOT_LINES.length) { setBootDone(true); return; }
    const line = BOOT_LINES[visibleLines];
    // Empty lines: show instantly and move on
    if (line === '') {
      const t = setTimeout(() => { setVisibleLines(v => v + 1); setTypedChars(0); }, 80);
      return () => clearTimeout(t);
    }
    // Typewriter: reveal one char at a time
    if (typedChars < line.length) {
      const charDelay = line.startsWith('===') ? 4 : 22;
      const t = setTimeout(() => { setTypedChars(c => c + 1); sound.playClick(); }, charDelay);
      return () => clearTimeout(t);
    }
    // Line fully typed — pause then move to next
    const t = setTimeout(() => { setVisibleLines(v => v + 1); setTypedChars(0); }, 120);
    return () => clearTimeout(t);
  }, [powered, bootDone, visibleLines, typedChars]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [outputs, visibleLines]);

  // Game component handles ESC internally via onExit prop

  const nanoDidDisplay = useRef(false);
  useEffect(() => {
    if (!nanoMode) { nanoDidDisplay.current = false; return; }
    if (nanoDidDisplay.current) return;
    nanoDidDisplay.current = true;
    if (!nanoContent) return;
    nanoContent.split('\n').forEach(line => {
      setOutputs(p => [...p, { id: nextId(), type: 'output' as const, content: line }]);
    });
  }, [nanoMode, nanoContent]);

  const addOutput = (content: string, type: OutputLine['type'] = 'output') => {
    if (type === 'error') sound.playError();
    if (content === '') { setOutputs(p => [...p, { id: nextId(), type, content: '' }]); return; }
    content.split('\n').forEach(line => setOutputs(p => [...p, { id: nextId(), type, content: line }]));
  };

  const prompt = () => `${isRoot ? 'root' : 'guest'}@wasteland-net:${cwd || '~'}$ `;
  const sudoPrompt = () => `[sudo] password for ${isRoot ? 'root' : 'guest'}: `;

  const handleSudoPassword = (password: string) => {
    setSudoMode(false);
    if (password === SUDO_PASSWORD) {
      setIsRoot(true); setSudoAttempts(0);
      addOutput('Authentication successful.', 'system');
    } else {
      const attempts = sudoAttempts + 1;
      setSudoAttempts(attempts);
      if (attempts >= 3) {
        setSudoLocked(true);
        addOutput('Sorry, try again.', 'error');
        addOutput('sudo: 3 incorrect password attempts', 'error');
        addOutput('sudo: account locked. Reload the page.', 'error');
      } else {
        addOutput('Sorry, try again.', 'error');
        setSudoMode(true);
      }
    }
  };

  const openNano = (filename: string) => {
    if (!isRoot) { addOutput(`nano: ${filename}: Permission denied`, 'error'); return; }
    let key = filename.startsWith('/') ? filename.slice(1) : cwd ? `${cwd}/${filename}` : filename;
    key = key.replace(/\/+/g, '/');
    const entry = getEntry(key);
    if (!entry) { addOutput(`nano: ${filename}: New file`, 'system'); }
    else if (entry.isDir) { addOutput(`nano: ${filename}: Is a directory`, 'error'); return; }
    else { setNanoContent(entry.content || ''); }
    setNanoFile(key); setNanoMode(true);
    addOutput(`Opening ${filename}... [Nano mode - Ctrl+S=save Ctrl+X=exit]`, 'system');
  };

  const handleNanoSave = () => {
    setEntry(nanoFile, { content: nanoContent });
    addOutput(`"${nanoFile}" [Saved]`, 'system');
    if (nanoFile === '.config/nuke.conf' && nanoContent.includes('enabled=true')) {
      setNukeArmed(true);
      addOutput('', 'system');
      addOutput('[FISSION CHIP ARMED -- Type CONFIRM to execute]', 'error');
    }
    setNanoMode(false); setNanoFile(''); setNanoContent('');
  };

  const handleNanoExit = () => {
    setNanoMode(false); setNanoFile(''); setNanoContent('');
    addOutput('(aborted)', 'system');
  };

  const triggerExplosion = () => {
    setExploded(true);
    sound.playNuke();
    addOutput('', 'output');
    addOutput('════════════════════════════════════════', 'error');
    addOutput('  INITIATING FISSION IGNITION SEQUENCE', 'error');
    for (let i = 10; i >= 1; i--) {
      addOutput(`  ........................... ${String(i).padStart(2,'0')}`, 'error');
    }
    addOutput('', 'error');
    setTimeout(() => {
      addOutput('  █▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀█', 'error');
      addOutput('  █                                  █', 'error');
      addOutput('  █     💥  M A T I L D E S  💥      █', 'error');
      addOutput('  █                                  █', 'error');
      addOutput('  █   All your base are belong to us █', 'error');
      addOutput('  █                                  █', 'error');
      addOutput('  █▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄█', 'error');
      addOutput('════════════════════════════════════════', 'error');
      addOutput('', 'error');
      addOutput('...just kidding. This is a browser. You cannot', 'system');
      addOutput('actually destroy anything. Well played though.', 'system');
      addOutput('', 'system');
      addOutput('Type "neofetch" to restore your dignity.', 'system');
    }, 2000);
  };

  const doLs = (args: string[]) => {
    const showHidden = args.includes('-a') || args.includes('-la') || args.includes('-al');
    const pathArg = args.find(a => !a.startsWith('-')) || '.';
    let targetKey: string;
    if (pathArg === '..') targetKey = cwd.split('/').slice(0, -1).join('/');
    else if (pathArg === '~' || pathArg === '/') targetKey = '';
    else if (pathArg.startsWith('/')) targetKey = pathArg.slice(1);
    else targetKey = cwd ? `${cwd}/${pathArg}` : pathArg;
    const entry = getEntry(targetKey);
    if (entry && !entry.isDir) { addOutput(pathArg, 'output'); return; }
    const dirKey = entry?.isDir ? targetKey : cwd;
    const names = listDir(dirKey, showHidden);
    if (names.length === 0) { addOutput('(empty directory)', 'system'); return; }
    const lines: string[] = [];
    for (const name of names) {
      const key = dirKey ? `${dirKey}/${name}` : name;
      const e = getEntry(key);
      const isDir = !!e?.isDir; const isHidden = !!e?.isHidden;
      if (!showHidden && isHidden) continue;
      const tag = isHidden ? '(hidden) ' : '';
      lines.push(`  ${tag}${name}${isDir ? '/' : ''}`);
    }
    if (lines.length === 0) { addOutput('(empty)', 'system'); return; }
    addOutput(lines.join('\n'), 'output');
  };

  const doCat = (filename: string) => {
    if (!filename) { addOutput('Usage: cat <filename>', 'error'); return; }
    let key = filename.startsWith('/') ? filename.slice(1) : cwd ? `${cwd}/${filename}` : filename;
    key = key.replace(/\/+/g, '/');
    const entry = getEntry(key);
    if (!entry) { addOutput(`cat: ${filename}: No such file or directory`, 'error'); return; }
    if (entry.isDir) { addOutput(`cat: ${filename}: Is a directory`, 'error'); return; }
    if (entry.rootOnly && !isRoot) { addOutput(`cat: ${filename}: Permission denied`, 'error'); return; }
    addOutput(entry.content || '', 'output');
  };

  const doCd = (dir: string) => {
    if (!dir || dir === '~' || dir === '/') { setCwd(''); return; }
    if (dir === '..') { setCwd(cwd.split('/').slice(0, -1).join('/')); return; }
    const key = cwd ? `${cwd}/${dir}` : dir;
    const entry = getEntry(key);
    if (!entry) { addOutput(`cd: ${dir}: No such directory`, 'error'); return; }
    if (!entry.isDir) { addOutput(`cd: ${dir}: Not a directory`, 'error'); return; }
    setCwd(key);
  };

  const doPwd = () => addOutput(`/${cwd}`, 'output');
  const doWhoami = () => addOutput(isRoot ? 'root' : 'guest', 'output');

  const doExit = () => {
    if (isRoot) { setIsRoot(false); setSudoAttempts(0); addOutput('Logged out.', 'system'); }
    else addOutput('Guest cannot log out.', 'system');
  };

  const doHelp = () => addOutput(`
============================================
            AVAILABLE COMMANDS
============================================

  help        - Display this help message
  whoami      - Display current user
  ls          - List files in directory
  ls -a       - List all files (incl. hidden)
  pwd         - Print working directory
  cd <dir>    - Change directory
  cat <file>  - Display file contents
  clear       - Clear terminal screen
  date        - Display current date/time
  echo <text> - Print text
  uname       - System information
  neofetch    - System info
  cowsay <msg>- ASCII cow says your message
  fortune     - Wasteland wisdom
  sudo        - Switch to root (requires password)
  su root     - Alias for sudo
  exit        - Exit root mode (if root)
${isRoot ? '  nano <file>   - Edit file (root only)\n  rm <file>     - Remove file (root only)\n  touch <file>  - Create file (root only)\n' : '  [root commands locked]\n'}
============================================
${!isRoot ? '\n  [Some commands require root access]\n' : '\n  [ROOT ACCESS GRANTED]\n'}
============================================
`, 'system');

  const doDate = () => addOutput(new Date().toString().toUpperCase(), 'output');
  const doEcho = (args: string[]) => addOutput(args.join(' '), 'output');
  const doUname = (args: string[]) =>
    addOutput(args.includes('-a') ? 'MATILDES-Terminal/1.0 FUSION-IP-OS 3.14.159 x86_64 GNU/LINUX' : 'MATILDES-Terminal', 'output');
  const doClear = () => { setOutputs([]); sound.playClear(); };

  const doNeofetch = () => {
    const user = isRoot ? 'root' : 'guest';
    const up = `${Math.floor(Math.random() * 200) + 30} days, ${Math.floor(Math.random() * 23)}h ${Math.floor(Math.random() * 59)}m`;
    const access = isRoot ? 'ROOT ACCESS GRANTED' : 'Guest Mode';
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 600;

    if (isMobile) {
      // Compact layout — stacked, no side-by-side art
      addOutput([
        '  ___________',
        ' / MATILDES  \\',
        '/ INDUSTRIES  \\',
        '|  _________  |',
        '| |  >_     | |',
        '| |_________| |',
        '|_____________|',
        '',
        `${user}@wasteland-net`,
        '--------------------',
        `OS:     Fusion-OS 3.14`,
        `Host:   MATILDES MkIV`,
        `Kernel: wasteland-core`,
        `Uptime: ${up}`,
        `Shell:  termlink-sh`,
        `CPU:    Poseidon x86`,
        `Memory: 640K / 1024K`,
        `Access: ${access}`,
      ].join('\n'), 'output');
      return;
    }

    const lines = [
      `   ${user}@wasteland-net`,
      `   --------------------`,
      `   OS:       Fusion-OS 3.14.159`,
      `   Host:     MATILDES MkIV Terminal`,
      `   Kernel:   wasteland-core 2.77.1`,
      `   Uptime:   ${up}`,
      `   Shell:    termlink-sh 1.0`,
      `   Terminal: MATILDES ANSI v2`,
      `   CPU:      Poseidon Energy x86`,
      `   Memory:   640K / 1024K`,
      `   Access:   ${access}`,
    ];
    const art = [
      '      _________      ',
      '     /         \\     ',
      '    /  MATILDES  \\    ',
      '   / INDUSTRIES  \\   ',
      '  |  ___________  |  ',
      '  | |           | |  ',
      '  | |  >_       | |  ',
      '  | |           | |  ',
      '  | |___________| |  ',
      '  |_______________|  ',
      '     /  |    |  \\    ',
    ];
    const out: string[] = [];
    const max = Math.max(art.length, lines.length);
    for (let i = 0; i < max; i++) {
      const a = (art[i] ?? '').padEnd(22);
      const l = lines[i] ?? '';
      out.push(a + l);
    }
    addOutput(out.join('\n'), 'output');
  };

  const doNano = (filename: string) => {
    if (!filename) { addOutput('Usage: nano <filename>', 'error'); return; }
    openNano(filename);
  };

  const doRm = (filename: string) => {
    if (!isRoot) { addOutput('rm: Permission denied', 'error'); return; }
    if (!filename) { addOutput('Usage: rm <filename>', 'error'); return; }
    let key = filename.startsWith('/') ? filename.slice(1) : cwd ? `${cwd}/${filename}` : filename;
    key = key.replace(/\/+/g, '/');
    if (!_fs[key]) { addOutput(`rm: ${filename}: No such file or directory`, 'error'); return; }
    delete _fs[key];
    addOutput(`Removed: ${filename}`, 'system');
  };

  const doTouch = (filename: string) => {
    if (!isRoot) { addOutput('touch: Permission denied', 'error'); return; }
    if (!filename) { addOutput('Usage: touch <filename>', 'error'); return; }
    let key = filename.startsWith('/') ? filename.slice(1) : cwd ? `${cwd}/${filename}` : filename;
    key = key.replace(/\/+/g, '/');
    if (_fs[key]) { addOutput(`touch: ${filename}: File already exists`, 'error'); return; }
    setEntry(key, { content: '' });
    addOutput(`Created: ${filename}`, 'system');
  };

  const doCowsay = (args: string[]) => {
    const msg = args.length ? args.join(' ') : 'Moo.';
    const maxW = 40;
    const words = msg.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      if (cur && cur.length + w.length + 1 > maxW) { lines.push(cur); cur = w; }
      else cur = cur ? `${cur} ${w}` : w;
    }
    if (cur) lines.push(cur);
    const width = Math.max(...lines.map(l => l.length));
    const border = ` ${'_'.repeat(width + 2)}`;
    const bottom = ` ${'-'.repeat(width + 2)}`;
    const body = lines.length === 1
      ? [`< ${lines[0].padEnd(width)} >`]
      : lines.map((l, i) => {
          const pad = l.padEnd(width);
          if (i === 0) return `/ ${pad} \\`;
          if (i === lines.length - 1) return `\\ ${pad} /`;
          return `| ${pad} |`;
        });
    addOutput([
      border,
      ...body,
      bottom,
      '        \\   ^__^',
      '         \\  (oo)\\_______',
      '            (__)\\       )\\/\\',
      '                ||----w |',
      '                ||     ||',
    ].join('\n'), 'output');
  };

  const FORTUNES = [
    'War. War never changes.',
    'In the wasteland, the optimist drinks irradiated water. So does the pessimist.',
    'Trust no one. Especially not terminal prompts.',
    'He who controls the Nuka-Cola controls the wasteland.',
    'A wise vault dweller once said: "Don\'t forget to save."',
    "They say the wasteland provides. It mostly provides radiation.",
    'Fortune favors the heavily armed.',
    'Remember: every locked door was once open. Try a bobby pin.',
    'The caps you earn are worth more than the caps you find.',
    'If you hear beeping, run. Just... run.',
    'Stimpaks don\'t fix bad decisions.',
    "A Deathclaw in the distance is a friend. A Deathclaw up close is a funeral.",
    'The Brotherhood collects technology. You should collect experience points.',
    'Never eat glowing food. Unless you\'re really hungry.',
    'Someday, we\'ll find what\'s beyond the map border. Someday.',
  ];

  const doFortune = () => {
    const f = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    addOutput(`\n  "${f}"\n\n    — Wasteland Proverb\n`, 'output');
  };

  const doGames = (name: string) => {
    const key = `games/${name}`;
    const entry = getEntry(key);
    if (!entry) { addOutput(`${key}: No such file`, 'error'); return; }
    // Block on mobile/touch devices — games require keyboard
    const isMobile = typeof window !== 'undefined' && (window.innerWidth <= 768 || 'ontouchstart' in window);
    if (isMobile) {
      addOutput('', 'system');
      addOutput('========================================', 'error');
      addOutput('  HARDWARE INCOMPATIBLE', 'error');
      addOutput('========================================', 'error');
      addOutput('', 'system');
      addOutput('  This program requires a keyboard-', 'system');
      addOutput('  equipped terminal to operate.', 'system');
      addOutput('', 'system');
      addOutput('  Touch-based interfaces are not', 'system');
      addOutput('  supported by the Wasteland Defense', 'system');
      addOutput('  Network at this time.', 'system');
      addOutput('', 'system');
      addOutput('  Please connect from a desktop', 'system');
      addOutput('  terminal to access this program.', 'system');
      addOutput('', 'system');
      addOutput('========================================', 'error');
      return;
    }
    addOutput(`Loading ${name.toUpperCase()}...`, 'system');
    sound.playGameLaunch();
    setGameMode(name as 'wastelanzza' | 'wastelandsnake');
  };

  const execute = (raw: string) => {
    if (!raw.trim()) return;
    addOutput(`> ${raw}`, 'input');
    const parts = raw.trim().split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    if (raw.trim().toUpperCase() === 'CONFIRM') {
      if (nukeArmed) { triggerExplosion(); setNukeArmed(false); }
      else addOutput('CONFIRM: Nothing to confirm.', 'system');
      return;
    }

    switch (cmd) {
      case 'help': doHelp(); break;
      case 'whoami': doWhoami(); break;
      case 'ls': doLs(args); break;
      case 'cat': doCat(args[0]); break;
      case 'cd': doCd(args[0]); break;
      case 'pwd': doPwd(); break;
      case 'clear': doClear(); break;
      case 'date': doDate(); break;
      case 'echo': doEcho(args); break;
      case 'uname': doUname(args); break;
      case 'neofetch': doNeofetch(); break;
      case 'cowsay': doCowsay(args); break;
      case 'fortune': doFortune(); break;
      case 'sudo': doSudo(args); break;
      case 'su': doSu(args); break;
      case 'exit': doExit(); break;
      case 'nano': doNano(args[0]); break;
      case 'rm': doRm(args[0]); break;
      case 'touch': doTouch(args[0]); break;
      case './games/wastelanzza':
      case 'wastelanzza': doGames('wastelanzza'); break;
      case './games/wastelandsnake':
      case 'wastelandsnake': doGames('wastelandsnake'); break;
      default: addOutput(`Command not found: ${cmd}. Type 'help' for available commands.`, 'error');
    }
  };

  const doSudo = (_args: string[]) => {
    if (sudoLocked) {
      addOutput('sudo: maximum password attempts exceeded', 'error');
      addOutput("sudo: type 'exit' to restart session", 'system');
      return;
    }
    setSudoMode(true);
    setCurrentInput('');
    currentInputRef.current = '';
  };

  const doSu = (args: string[]) => {
    if (args[0] === 'root' || args[0] === '-l' || args[0] === '-') { doSudo([]); }
    else addOutput('su: invalid option', 'error');
  };

  const COMMANDS = [
    'help', 'whoami', 'ls', 'cat', 'cd', 'pwd', 'clear', 'date', 'echo',
    'uname', 'neofetch', 'cowsay', 'fortune', 'sudo', 'su', 'exit',
    ...(isRoot ? ['nano', 'rm', 'touch'] : []),
  ];

  const handleTab = () => {
    const raw = currentInputRef.current;
    const parts = raw.split(/\s+/);

    if (parts.length <= 1) {
      // Command completion
      const prefix = parts[0].toLowerCase();
      const matches = COMMANDS.filter(c => c.startsWith(prefix));
      // Also match executables in cwd and games
      const dirPrefix = cwd ? cwd + '/' : '';
      const fileMatches: string[] = [];
      for (const key of Object.keys(_fs)) {
        if (!key.startsWith(dirPrefix)) continue;
        const rest = key.slice(dirPrefix.length);
        if (rest.includes('/')) continue;
        if (rest.toLowerCase().startsWith(prefix)) fileMatches.push(rest);
      }
      const all = [...new Set([...matches, ...fileMatches])];

      if (all.length === 1) {
        const completed = all[0] + (COMMANDS.includes(all[0]) ? ' ' : '');
        setCurrentInput(completed);
        currentInputRef.current = completed;
      } else if (all.length > 1) {
        addOutput(`> ${raw}`, 'input');
        addOutput(all.join('  '), 'system');
      }
    } else {
      // Filename/directory completion for args
      const argPrefix = parts[parts.length - 1];
      const basePath = cwd ? cwd + '/' : '';
      const fullPrefix = argPrefix.startsWith('/') ? argPrefix.slice(1) : basePath + argPrefix;

      const matches: string[] = [];
      for (const key of Object.keys(_fs)) {
        if (key.toLowerCase().startsWith(fullPrefix.toLowerCase())) {
          const rest = key.slice(basePath.length);
          // Only show direct children or the exact match
          const slashIdx = rest.indexOf('/', argPrefix.length);
          if (slashIdx === -1) matches.push(rest);
          else {
            const dirName = rest.slice(0, slashIdx + 1);
            if (!matches.includes(dirName)) matches.push(dirName);
          }
        }
      }

      if (matches.length === 1) {
        const completed = parts.slice(0, -1).join(' ') + ' ' + matches[0];
        setCurrentInput(completed);
        currentInputRef.current = completed;
      } else if (matches.length > 1) {
        addOutput(`> ${raw}`, 'input');
        addOutput(matches.join('  '), 'system');
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      if (!sudoMode && !nanoMode) { handleTab(); sound.playTab(); }
      return;
    }
    if (e.key === 'Enter') {
      sound.playEnter();
      const val = currentInputRef.current;
      setCurrentInput('');
      currentInputRef.current = '';
      if (sudoMode) { handleSudoPassword(val); return; }
      if (nanoMode) {
        if (val === '\\s') { handleNanoSave(); return; }
        if (val === '\\x' || val === 'exit') { handleNanoExit(); return; }
        setNanoContent(prev => prev + (prev ? '\n' : '') + val);
        addOutput(val || '(empty line)', 'system');
        return;
      }
      execute(val);
    }
  };

  const linkify = (text: string): React.ReactNode => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    if (parts.length === 1) return text;
    return parts.map((part, i) =>
      urlRegex.test(part)
        ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className={styles.termLink}>{part}</a>
        : part
    );
  };

  if (!powered) {
    return (
      <div className={styles.monitor}>
        <div className={styles.crtScreen}>
          <div className={styles.terminalWrapper}>
            <div className={styles.terminalHeader}>
              <div className={styles.headerDots}>
                <div className={`${styles.dot} ${styles.dotRed}`}></div>
                <div className={`${styles.dot} ${styles.dotYellow}`}></div>
                <div className={`${styles.dot} ${styles.dotGreen}`}></div>
              </div>
              <div className={styles.headerTitle}>{BRAND} TERMLINK</div>
              <div style={{ width: 54 }}></div>
            </div>
            <div className={`${styles.terminalBody} ${styles.powerOnBody}`} onClick={handlePowerOn}>
              <div className={styles.powerOnText}>MATILDES INDUSTRIES (TM)</div>
              <div className={styles.powerOnSub}>TERMLINK PROTOCOL v3.14</div>
              <div className={styles.powerOnAction}>[ CLICK TO INITIALIZE ]</div>
            </div>
          </div>
          <div className={styles.scanlines}></div>
          <div className={styles.vignette}></div>
        </div>
      </div>
    );
  }

  if (exploded) {
    return (
      <div className={styles.monitor}>
        <div className={styles.powerLed}></div>
        <div className={styles.crtScreen}>
          <div className={styles.terminalWrapper}>
            <div className={styles.terminalHeader}>
              <div className={styles.headerDots}>
                <div className={`${styles.dot} ${styles.dotRed}`}></div>
                <div className={`${styles.dot} ${styles.dotYellow}`}></div>
                <div className={`${styles.dot} ${styles.dotGreen}`}></div>
              </div>
              <div className={styles.headerTitle}>{BRAND} TERMLINK</div>
              <div style={{ width: 54 }}></div>
            </div>
            <div className={styles.terminalBody} style={{ textAlign: 'center', paddingTop: 100 }}>
              <div style={{ fontSize: 48, color: '#ff4400' }}>💥</div>
              <div style={{ fontSize: 32, color: '#ff4400' }}>KABOOOOOM</div>
              <div style={{ color: '#39ff14', marginTop: 20 }}>Reload to restart</div>
            </div>
          </div>
          <div className={styles.scanlines}></div>
          <div className={styles.scanlineBeam}></div>
          <div className={styles.vignette}></div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.monitor}>
      <div className={styles.powerLed}></div>
      <button
        className={styles.muteToggle}
        onClick={sound.toggleMute}
        title={sound.muted ? 'Unmute sounds' : 'Mute sounds'}
        aria-label={sound.muted ? 'Unmute sounds' : 'Mute sounds'}
      >
        {sound.muted ? '🔇' : '🔊'}
      </button>
      <div className={styles.crtScreen} onClick={() => inputRef.current?.focus()}>
        <div className={styles.terminalWrapper}>
          <div className={styles.terminalHeader}>
            <div className={styles.headerDots}>
              <div className={`${styles.dot} ${styles.dotRed}`}></div>
              <div className={`${styles.dot} ${styles.dotYellow}`}></div>
              <div className={`${styles.dot} ${styles.dotGreen}`}></div>
            </div>
            <div className={styles.headerTitle}>{BRAND} TERMLINK</div>
            <div style={{ width: 54 }}></div>
          </div>
          <div className={`${styles.terminalBody} ${gameMode ? styles.terminalBodyGame : ''}`} ref={bodyRef}>
            {gameMode === 'wastelanzza' ? (
              <WastelandZA embedded onExit={() => { setGameMode(null); addOutput('[Game exited]', 'system'); }} sound={sound} />
            ) : gameMode === 'wastelandsnake' ? (
              <WastelandSnake embedded onExit={() => { setGameMode(null); addOutput('[Game exited]', 'system'); }} sound={sound} />
            ) : (
              <>
                {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
                  <div key={i} className={`${styles.outputLine} ${styles.system}`}>{line || '\u00A0'}</div>
                ))}
                {!bootDone && visibleLines < BOOT_LINES.length && BOOT_LINES[visibleLines] !== '' && (
                  <div className={`${styles.outputLine} ${styles.system}`}>
                    {BOOT_LINES[visibleLines].slice(0, typedChars)}
                    <span className={styles.bootCursor}>_</span>
                  </div>
                )}
                {outputs.map(line => (
                  <div key={line.id} className={`${styles.outputLine} ${styles[line.type]}`}>{linkify(line.content) || '\u00A0'}</div>
                ))}
                {bootDone && (
                  <div className={styles.promptLine}>
                    <span className={styles.prompt}>
                      {sudoMode ? sudoPrompt() : nanoMode ? `nano: ${nanoFile} [Ctrl+S=save Ctrl+X=exit]` : prompt()}
                    </span>
                    <input
                      ref={inputRef}
                      type={sudoMode ? 'password' : 'text'}
                      className={styles.commandInput}
                      value={currentInput}
                      onChange={e => { setCurrentInput(e.target.value); currentInputRef.current = e.target.value; }}
                      onKeyDown={e => {
                        if (e.key === 's' && e.ctrlKey) { e.preventDefault(); handleNanoSave(); return; }
                        if (e.key === 'x' && e.ctrlKey) { e.preventDefault(); handleNanoExit(); return; }
                        handleKeyDown(e as KeyboardEvent<HTMLInputElement>);
                        e.stopPropagation();
                      }}
                      autoComplete="off"
                      spellCheck={false}
                      autoFocus
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        <div className={styles.scanlines}></div>
        <div className={styles.scanlineBeam}></div>
        <div className={styles.vignette}></div>
      </div>
    </div>
  );
}
