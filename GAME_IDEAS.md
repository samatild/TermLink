# Game Ideas — Wasteland Terminal

Three game concepts for the MATILDES terminal. To be revisited when ready to commit.

---

## 1. Wasteland ZA *(STARTING NOW)*
**Type:** Arcade on-rails shooter (Missile Command meets Fallout)
**Stack:** React terminal component, requestAnimationFrame game loop

### Concept
Defend your position against waves of irradiated wasteland creatures approaching from all edges. Move crosshair, shoot enemies, survive as long as possible.

### Core Mechanics
- **Movement:** Arrow keys or WASD to move crosshair
- **Shoot:** Spacebar fires at crosshair position
- **Enemies:** Approach from screen edges toward center
- **Lives:** Start with 3, lose 1 per enemy that reaches you
- **Score:** +10 per enemy killed, +50 for special enemies
- **Game over:** All lives lost → show score, high score, restart option

### Enemy Types
| Enemy | Glyph | Speed | HP | Points | Spawns After |
|-------|-------|-------|----|--------|-------------|
| Rad-Roach | `x` | Fast | 1 | 10 | Wave 1 |
| Mole Rat | `r` | Medium | 1 | 15 | Wave 2 |
| Feral Ghoul | `G` | Slow | 2 | 25 | Wave 3 |
| Deathclaw | `D` | Very Slow | 3 | 50 | Wave 5 |
| Rad-Swarm | `~` | Very Fast | 1 | 5 | Wave 4 |

### Visual Style
- ASCII art enemies on dark green terminal background
- Projectiles: `•` or `-`
- Explosions: `*` burst then fade
- Crosshair: `+` or `⊙`
- HUD: Top bar with SCORE / WAVE / LIVES

### Game States
1. `title` — "WASTELAND ZA" title screen, "PRESS SPACE TO START"
2. `playing` — Active gameplay
3. `paused` — P to pause/resume
4. `gameover` — Score display, "PRESS SPACE TO RESTART"

### Controls
- WASD / Arrows: Move crosshair
- Space: Shoot
- P: Pause
- R: Restart (during game over)

### Architecture
```
src/components/
  WastelandZA.tsx     # Main game component (use client)
  gameState.ts         # Game loop logic, enemy spawning, collision detection
  gameRenderer.ts      # Renders game state to pre-formatted ASCII div
```

---

## 2. Wasteland Snake
**Type:** Classic snake game, Fallout-skinned
**Stack:** React component, setInterval game loop

### Concept
Snake = irradiated rad-roach crawling through the wasteland collecting Nuka-Cola caps.

### Core Mechanics
- **Move:** Arrow keys / WASD (continuous movement)
- **Eat:** Caps spawn randomly, eating grows the roach
- **Die:** Hit wall or own body
- **Score:** +10 per cap

### Enemy Types
| Object | Glyph | Effect |
|--------|-------|--------|
| Rad-Roach | `v` (head), `-` (body) | Player |
| Nuka Cap | `*` | +10 points, grow |
| Fission Battery | `+` | +25 points, grow 2, rare |
| Rad-Barrier | `#` | Obstacle, don't hit |

### Visual Style
- Grid-based movement (cell = 1 character)
- HUD: SCORE / LENGTH / HIGH SCORE
- Death screen with static/glitch effect

### Game States
1. `title` — Title + "PRESS SPACE"
2. `playing` — Active
3. `gameover` — Score + restart

---

## 3. Vault Escape
**Type:** Rogue-like dungeon crawler, turn-based
**Stack:** React component, procedural generation

### Concept
Escape a procedural Vault. Turn-based movement, S.P.E.C.I.A.L. stats, inventory, combat, radiation.

### Core Mechanics
- **Movement:** Arrow keys / WASD (turn-based, 1 move = 1 turn)
- **Stats:** STR, PER, AGI, LCK (start with分配 points)
- **Combat:** Bump-to-attack, damage = STR + weapon
- **Items:** Weapons, stimpaks, food, ammo
- **Radiation:** Certain tiles increase RAD stat, reduce HP over time
- **Map:** Procedurally generated floors, stairs to descend
- **Win:** Reach floor 10 + kill boss

### Enemy Types
| Enemy | Glyph | HP | ATK | Behavior |
|-------|-------|----|----|---------|
| Vault Guard | `G` | 20 | 5 | Stationary |
| Rad-Roach | `r` | 5 | 2 | Moves toward player |
| Feral Ghoul | `F` | 15 | 4 | Aggressive |
| Mole Rat | `m` | 8 | 3 | Burrows (teleports) |
| Deathclaw | `D` | 50 | 12 | Boss on floor 10 |

### Visual Style
- Tile-based grid map
- FOV/visibility system (can't see through walls)
- HUD: HP / RAD / FLOOR / INVENTORY

### Game States
1. `title` — Character creation / stats分配
2. `playing` — Dungeon exploration
3. `inventory` — View/use items (I key)
4. `gameover` — Score + restart

---

## Notes
- All games should feel native to the terminal — ASCII art, no images
- Keyboard-only controls
- Pause functionality essential
- High score persistence (localStorage)
