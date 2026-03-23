'use client';

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import styles from './Terminal.module.css';

// Virtual file system
const fileSystem: Record<string, string> = {
  'readme.txt': `============================================
ROBCO INDUSTRIES (TM) TERMLINK PROTOCOL
============================================

> ENTER PASSWORD NOW

ATTENTION: This terminal is property of ROBCO Industries.
Unauthorized access is prohibited and will be prosecuted
under the Privacy Act of 2044.

For assistance, type 'help' at the command prompt.

System Status: OPERATIONAL
Last Login: ${new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase()}
`,
  'about.txt': `============================================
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
  'contact.txt': `============================================
              CONTACT TERMINAL
============================================

EMAIL: samuel@matildes.com
GITHUB: github.com/samuelmatildes
LINKEDIN: linkedin.com/in/samuelmatildes

[UNENCRYPTED CHANNEL - USE AT OWN RISK]
`,
  'projects.txt': `============================================
              PROJECT DATABASE
============================================

[01] SOSParser
     Status: ACTIVE
     Desc: Marketing intelligence tool

[02] Portfolio Terminal
     Status: CURRENT
     Desc: This very page you're viewing!

[03] Home Network Documentation
     Status: ACTIVE
     Desc: Network topology and device management

[04] LinkedIn Auto-poster
     Status: ACTIVE
     Desc: Automated content scheduling

> USE 'cat <filename>' FOR DETAILS
`,
  'secrets.txt': `============================================
              [REDACTED]
============================================

ACCESS DENIED - CLEARANCE INSUFFICIENT

ROBCO INDUSTRIES (TM) TERMLINK PROTOCOL
COPYRIGHT 2044 ROBCO INDUSTRIES
-- END OF FILE --`,
};

type OutputLine = {
  id: number;
  type: 'input' | 'output' | 'system' | 'error';
  content: string;
};

// ===== BRANDING =====
const BRAND = 'MATILDES';
const BRAND_LINE = 'MATILDES (TM) TERMLINK PROTOCOL';
// ====================

// Boot sequence lines
const BOOT_LINES: { text: string; delay: number }[] = [
  { text: BRAND_LINE, delay: 0 },
  { text: '============================================', delay: 50 },
  { text: '', delay: 30 },
  { text: 'Initializing system...', delay: 100 },
  { text: 'Loading kernel...', delay: 80 },
  { text: 'Mounting file systems...', delay: 80 },
  { text: 'Starting network services...', delay: 80 },
  { text: 'Terminal ready.', delay: 50 },
  { text: '', delay: 80 },
  { text: 'WARNING: Unauthorized access will be prosecuted', delay: 40 },
  { text: 'under the Privacy Act of 2044.', delay: 30 },
  { text: '', delay: 60 },
  { text: "Type 'help' for available commands.", delay: 40 },
  { text: '============================================', delay: 50 },
];

export default function Terminal() {
  const [commandOutputs, setCommandOutputs] = useState<OutputLine[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [showPrompt, setShowPrompt] = useState(false);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [typedChars, setTypedChars] = useState(0);

  const outputIdRef = useRef(0);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const currentInputRef = useRef('');
  const bootDoneRef = useRef(false);

  // Typewriter boot animation
  useEffect(() => {
    if (bootDoneRef.current) return;

    if (currentLineIndex >= BOOT_LINES.length) {
      bootDoneRef.current = true;
      setShowPrompt(true);
      setTimeout(() => inputRef.current?.focus(), 100);
      return;
    }

    const line = BOOT_LINES[currentLineIndex];

    if (typedChars <= line.text.length) {
      const timer = setTimeout(() => {
        setTypedChars(prev => prev + 1);
      }, 15);
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(() => {
      setCurrentLineIndex(prev => prev + 1);
      setTypedChars(0);
    }, 50);

    return () => clearTimeout(timer);
  }, [currentLineIndex, typedChars]);

  // Auto-scroll
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [commandOutputs, currentLineIndex, typedChars]);

  const handleBodyClick = () => {
    inputRef.current?.focus();
  };

  const addOutput = (content: string, type: OutputLine['type'] = 'output') => {
    const id = ++outputIdRef.current;
    if (content.includes('\n')) {
      const lines = content.split('\n');
      lines.forEach((line, i) => {
        setCommandOutputs(prev => [...prev, { id: id + i, type, content: line }]);
      });
    } else {
      setCommandOutputs(prev => [...prev, { id, type, content }]);
    }
  };

  const executeCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    addOutput(`> ${trimmed}`, 'input');

    const [command, ...args] = trimmed.toLowerCase().split(/\s+/);
    const arg = args.join(' ');

    switch (command) {
      case 'help':
        addOutput(`
============================================
            AVAILABLE COMMANDS
============================================

  help     - Display this help message
  whoami   - Display current user
  ls       - List files in directory
  cat      - Display file contents
             Usage: cat <filename>
  clear    - Clear terminal screen
  date     - Display current date/time
  echo     - Print text to terminal
  pwd      - Print working directory
  uname    - System information
  neofetch - System info

============================================
`, 'system');
        break;

      case 'whoami':
        addOutput('guest@robco-net');
        break;

      case 'ls':
        if (arg === '-la' || arg === '-l' || arg === '-a') {
          addOutput(`
total 24
drwxr-x---  2 guest  staff   160 ${new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })} about.txt
-rw-r-----  1 guest  staff   512 ${new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })} contact.txt
-rw-------  1 guest  staff   256 ${new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })} secrets.txt
-rw-r-----  1 guest  staff  2048 ${new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })} projects.txt
-rw-r-----  1 guest  staff   890 ${new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })} readme.txt
`, 'output');
        } else {
          addOutput('about.txt   contact.txt   projects.txt   readme.txt   secrets.txt');
        }
        break;

      case 'cat':
        if (!arg) {
          addOutput('Usage: cat <filename>', 'error');
        } else if (fileSystem[arg]) {
          addOutput(fileSystem[arg], 'output');
        } else {
          addOutput(`cat: ${arg}: No such file or directory`, 'error');
        }
        break;

      case 'clear':
        setCommandOutputs([]);
        break;

      case 'date':
        addOutput(new Date().toString().toUpperCase());
        break;

      case 'echo':
        addOutput(args.join(' ') || '');
        break;

      case 'pwd':
        addOutput('/home/guest');
        break;

      case 'uname':
        if (arg === '-a') {
          addOutput('ROBCO-Terminal/1.0 FUSION-IP-OS 3.14.159 x86_64 GNU/LINUX');
        } else {
          addOutput('ROBCO-Terminal');
        }
        break;

      case 'neofetch':
        addOutput(`
         .'          ${' '.repeat(15)} guest@robco-net
       .'                         ${' '.repeat(9)} -----------
     .'    ${'####'}${` `.repeat(19)}OS: ROBCO-Terminal 1.0
   .'    ${'######'}${` `.repeat(18)}Host: Terminal v3.14
  /      ${'██████'}${` `.repeat(18)}Kernel: Fusion-OS 3.14
 :             ${' '.repeat(12)}Uptime: ${Math.floor(Math.random() * 100)} days, 4 hours
 |             ${' '.repeat(12)}Shell: termlink-sh 1.0
 :             ${' '.repeat(12)}Terminal: ROBCO ANSI
  \\            ${' '.repeat(12)}CPU: Virtual x86
   \\           ${' '.repeat(12)}Memory: 640K / 1024K
    \\          ${' '.repeat(12)}DEATHCAYS: 0
     '..       ${' '.repeat(12)}Status: OPERATIONAL
       '..
         ''..
`, 'output');
        break;

      default:
        addOutput(`Command not found: ${command}. Type 'help' for available commands.`, 'error');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && bootDoneRef.current) {
      executeCommand(currentInputRef.current);
      setCurrentInput('');
    }
  };

  return (
    <div className={styles.monitor}>
      <div className={styles.powerLed}></div>

      <div className={styles.crtScreen} onClick={handleBodyClick}>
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

          <div className={styles.terminalBody} ref={bodyRef}>
            {/* Completed boot lines */}
            {BOOT_LINES.slice(0, currentLineIndex).map((line, i) => (
              <div key={i} className={`${styles.outputLine} ${styles.system}`}>
                {line.text || '\u00A0'}
              </div>
            ))}
            {/* Currently typing boot line */}
            {currentLineIndex < BOOT_LINES.length && (
              <div className={`${styles.outputLine} ${styles.system}`}>
                {BOOT_LINES[currentLineIndex].text.slice(0, typedChars)}
              </div>
            )}

            {/* Command outputs */}
            {commandOutputs.map(line => (
              <div
                key={line.id}
                className={`${styles.outputLine} ${styles[line.type]}`}
              >
                {line.content || '\u00A0'}
              </div>
            ))}

            {/* Prompt — only show after boot */}
            {showPrompt && (
              <div className={styles.promptLine}>
                <span className={styles.prompt}>guest@wasteland-net:~$</span>
                <input
                  ref={inputRef}
                  type="text"
                  className={styles.commandInput}
                  value={currentInput}
                  onChange={e => { setCurrentInput(e.target.value); currentInputRef.current = e.target.value; }}
                  onKeyDown={handleKeyDown}
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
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
