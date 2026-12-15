# Centipede (1981) – Modern p5.js Remake

<div align="center">
  <img src="assets/Centipede1981_banner.gif" alt="Centipede 1981 Original Arcade Artwork (Animated CRT Scanlines & Laser Sweep)" width="560" />
  <p><sub><em>Original Atari Centipede (1981) Arcade Sideart / Marquee Illustration with animated CRT scanlines & laser sweep effect. Sourced via <a href="https://www.reddit.com/r/1980s/comments/1oz3jdu/centipede_1981/">r/1980s</a> (original Atari archival art; poster is not claimed as author).</em></sub></p>
</div>

## 📌 About

A modular remake inspired by the legendary 1981 Atari arcade classic **Centipede**, developed using JavaScript and the [p5.js](https://p5js.org/) creative coding library, with optional CRT scanline effects, persistent audio/FX settings, and responsive mobile touch controls.

> 🎮 **Play Online (GitHub Pages):** [https://compu-visual-unal20262.github.io/Centipede_1981/](https://compu-visual-unal20262.github.io/Centipede_1981/)

> 📌 **Note:** As a modern custom interpretation, this project is inspired by the original arcade game and deliberately adapts certain mechanics, visual assets, and audio choices rather than attempting a 1:1 pixel-exact hardware replica.

---

## 🕹️ Overview & Gameplay

### What is Centipede?
Originally released by Atari in 1981, **Centipede** is a seminal vertically oriented arcade shoot 'em up. Players command a bug blaster ship confined to the bottom quadrant of an enchanted mushroom forest. The primary threat is a multi-segmented centipede that winds its way down the screen, deflecting off mushrooms and splitting into autonomous sub-centipedes whenever an inner segment is shot.

Alongside the centipede, players contend with hazardous side-spiders, falling fleas that replenish the mushroom garden, and an evolving color palette with escalating difficulty as levels progress.

### Visual Showcase & Gameplay Previews
| Start Screen & Audio Welcome | Active Gameplay & Dynamic Field |
| :---: | :---: |
| ![Start Screen Preview](assets/start_screen.gif)<br><sub>*Introductory screen with high score table and welcome theme*</sub> | ![Active Gameplay Preview](assets/gameplay.gif)<br><sub>*Centipede splitting, projectile firing and mushroom clearing*</sub> |

| Flea & Spider Encounters (Scoring) | Player Elimination & Life Loss |
| :---: | :---: |
| ![Flea and Spider Encounters Preview](assets/enemies.gif)<br><sub>*Flea dropping mushrooms, spider defeat and floating score points*</sub> | ![Player Elimination Preview](assets/player_death.gif)<br><sub>*Collision with spider, ship destruction and life loss HUD update*</sub> |

---

## 🎮 How to Play

### Controls
| Input / Controls | Action |
| :---: | :--- |
| <img src="assets/controls_arrows.gif" alt="Arrow Controls" height="60" /><br><sub>**Arrow Keys / Movement**</sub> | Move the player ship across the designated lower player area (`PLAYER_AREA_Y`) |
| <img src="assets/controls_space.gif" alt="Space Fire" height="40" /><br><sub>**Spacebar**</sub> | Fire laser bullets upward with rate-of-fire cooldown |
| **Enter** | Start game from title screen / Resume from pause / Restart after Game Over |
| **P / Esc** | Pause or resume active gameplay |
| **R** | Restart current run while paused |
| **M** | Mute or unmute all game audio (saved in `localStorage`) |
| **C** | Toggle CRT scanlines overlay |
| **V** | Toggle reduced visual FX mode (disables screen shake & particles) |
| **Touch (Mobile)** | Virtual directional joystick + Fire & Pause/Restart buttons on touch screens |

### Core Mechanics & Scoring System
- **The Mushroom Garden:** Mushrooms require 4 hits to destroy, updating damage frames on each strike (+1 point on destruction) and acting as barriers that redirect enemies.
- **The Centipede:** Moves horizontally across the grid and steps downward upon colliding with screen edges or mushrooms. Destroying any body segment transforms the trailing segment into an independent new head (+5 pts body, +20 pts head).
- **The Flea:** Falls vertically when mushroom density drops with progressive difficulty cooldowns, depositing mushrooms in empty tiles (+200 pts when eliminated).
- **The Spider:** Bounces erratically inside the player territory eating mushrooms, with arcade-accurate proximity scoring:
  - **900 points:** Close proximity (`<= 60px`)
  - **600 points:** Medium distance (`<= 140px`)
  - **300 points:** Far distance
- **Floating Score Feedback:** Pop-up retro point text rendered in the level's active palette when defeating enemies.
- **Extra Life Reward:** Players earn 1 extra life for every **12,000 points** accumulated during gameplay (`BONUS_LIFE_SCORE`).

<div align="center">
  <img src="assets/table_characters.gif" alt="Centipede Arcade Character Scoring Table" width="340" />
  <p><sub><em>Figure: Arcade character breakdown and scoring point values. Source: <a href="https://www.retrogamedeconstructionzone.com/2020/08/the-characters-of-centipede.html?m=1">Retro Game Deconstruction Zone – The Characters of Centipede</a>.</em></sub></p>
</div>

---

## 👥 Team & Development Roles

The project was engineered with a modular, contract-based architecture where each developer took ownership of distinct systems:

| Developer | Role | Key Contributions |
| :--- | :--- | :--- |
| **Farid** | **Game Engine & UI** (*The Director*) | Authored [sketch.js](sketch.js). Orchestrated the central game loop (`setup` and `draw`), game state transitions (`START`, `INGAME`, `ENDGAME`), master collision resolution, palette swapping across stages, dynamic UI/HUD rendering, and audio playback hooks. |
| **Daniela** | **Environment & Grid** (*The Builder*) | Authored [GridManager.js](GridManager.js) and [Mushroom.js](Mushroom.js). Designed the grid coordinate system, procedural initial mushroom layout, multi-stage mushroom degradation (4 HP lifecycle with damage frames), and spatial query methods (`hasMushroomAt`). |
| **Ángel** | **Player Mechanics & Extra Enemy** (*The Gunner*) | Authored [Player.js](Player.js), [Bullet.js](Bullet.js), and the added **[Flea.js](Flea.js)**. Implemented player boundary enforcement within `PLAYER_AREA_Y`, firing rate cooldowns, projectile kinematics, and designed the **Flea**—an enemy not initially planned in early drafts that was integrated to accurately replicate the arcade mechanic of dropping mushrooms vertically. |
| **Nicolás** | **AI & Enemies** (*The Biologist*) | Authored [Centipede.js](Centipede.js), [CentipedeSegment.js](CentipedeSegment.js), and [Spider.js](Spider.js). Built the segmented pathfinding algorithms, head conversion upon mid-body destruction, edge and obstacle rebounding, and erratic multi-directional spider bouncing behaviors. |

---

## 📁 Project Architecture & Class Responsibilities

### Directory Structure
```text
Centipede_1981/
├── assets/
│   ├── Centipede1981_banner.gif # Animated arcade marquee with CRT & laser sweep effect
│   ├── controls_arrows.gif      # Animated movement controls showcase
│   ├── controls_space.gif       # Animated fire control showcase
│   ├── enemies.gif              # Flea & spider gameplay encounters with floating scores (evidence)
│   ├── gameplay.gif             # Active centipede gameplay preview (evidence)
│   ├── kb_light_symbols.png     # Controller & Keyboard Icons sprite sheet (by Vryell)
│   ├── photopea_sprite_grid_mapping.gif # Sprite sheet offset mapping in Photopea
│   ├── player_death.gif         # Player collision, destruction explosion & life loss (evidence)
│   ├── start_screen.gif         # Start screen & welcome theme preview (evidence)
│   ├── table_characters.gif     # Arcade character taxonomy and scoring table
│   ├── Dead.wav           # Player elimination audio effect
│   ├── Shoot.wav          # Laser shot audio effect
│   ├── Spider.wav         # Ambient sound loop during spider encounters
│   ├── Track.wav          # Welcome track played on start screen
│   └── sprite.png         # Master arcade gameplay sprite sheet
├── lib/
│   ├── p5.js              # p5.js core graphics library
│   └── p5.sound.js        # p5.js Web Audio extension library
├── Bullet.js              # Projectile class
├── Centipede.js           # Multi-segment centipede controller
├── CentipedeSegment.js    # Single centipede unit logic & rendering
├── constants.js           # Grid dimensions, scale, colors & sprite coordinates
├── Explosion.js           # Particle explosion animations
├── Flea.js                # Flea enemy entity with vertical drops
├── GridManager.js         # Level initialization & spatial lookup
├── index.html             # Main entry point & canvas wrapper
├── Mushroom.js            # Mushroom health states & sprite rendering
├── Player.js              # Player movement & shooting controls
├── sketch.js              # Main application loop, UI & collision manager
└── Spider.js              # Erratic spider enemy logic
```

### Class Responsibilities Overview
- **[sketch.js](sketch.js):** Coordinates loading of assets, instantiates global entities, evaluates bounding-box collisions, calculates proximity-based scoring, handles floating score feedback, switches level palettes, and renders the retro HUD.
- **[constants.js](constants.js):** Houses single-source-of-truth constants (`TILE_SIZE = 16`, `COLS = 30`, `ROWS = 32`, `PLAYER_AREA_Y`, scoring thresholds, sprite sub-rectangles, and color palettes).
- **[Player.js](Player.js):** Tracks ship coordinates, clamps positioning to the legal lower player area, handles keyboard input (Arrow keys), and manages weapon cooldowns.
- **[Bullet.js](Bullet.js):** Handles linear upward movement, lifetime verification, and deactivation on collision.
- **[Mushroom.js](Mushroom.js):** Tracks 4 hit points, updates sprite frames according to wear, and notifies the engine when destroyed.
- **[GridManager.js](GridManager.js):** Spawns randomized mushrooms while leaving the player baseline clear, and provides `hasMushroomAt(col, row)` queries for enemy navigation.
- **[Centipede.js](Centipede.js) & [CentipedeSegment.js](CentipedeSegment.js):** Controls linked segment chains, detects obstacle bounces, steps downward, and handles mid-body splits into new independent heads.
- **[Spider.js](Spider.js):** Moves in zig-zag trajectories within the lower screen, eating mushrooms and threatening the ship.
- **[Flea.js](Flea.js):** Spawns at the top of the canvas, drops straight down at speed thresholds, and deposits mushrooms in empty tiles.
- **[Explosion.js](Explosion.js):** Renders short-lived frame-based visual bursts when enemies or obstacles are struck.

---

## 🎨 Sprites, Artwork & Visual Assets

### In-Game Gameplay Sprites
To recreate the authentic arcade feel, all visual gameplay assets were consolidated and sliced from the original arcade cabinet sprite sheet:
- **Arcade Gameplay Sprite Sheet:** [The Spriters Resource – Centipede (Arcade)](https://www.spriters-resource.com/arcade/centipede/asset/50437/)
- **Coordinate Analysis & Slicing:** Sprites were measured and mapped using [Photopea](https://www.photopea.com/). By overlaying custom pixel grids, the exact pixel sub-rectangles `(x, y, w, h)` for every rotation, animation frame, and entity were mapped into [constants.js](constants.js).
- **Dynamic Palette Swapping:** Using grid offsets, sprite slices update automatically based on `(currentLevel - 1) % PALETTE_OFFSETS.length`, replicating the cabinet's hardware palette swaps across waves.

<!-- Sprite Sheet & Photopea mapping demonstration -->
![Photopea Sprite Grid Mapping](assets/photopea_sprite_grid_mapping.gif)
*<sub>Figure: Analyzing sprite sheet offsets and bounding boxes with Photopea.</sub>*

### UI & Keyboard Icon Assets
- **Keyboard Controls Sprite Sheet (`kb_light_symbols.png`):** Created by **[Vryell](https://vryell.itch.io/)** from the asset pack [Controller & Keyboard Icons (itch.io)](https://vryell.itch.io/controller-keyboard-icons). Used to animate the interactive pixel-art movement and shooting controls shown in the Controls section.

### Original Arcade Artwork
- **Centipede 1981 Cabinet Artwork (`Centipede1981_banner.gif`):** Sourced from the historical archival share on [Reddit r/1980s](https://www.reddit.com/r/1980s/comments/1oz3jdu/centipede_1981/). (Original artwork was commissioned and published by Atari Inc. in 1981; the Reddit poster is acknowledged as the discovery source, not as author of the illustration). Enhanced into an animated banner featuring vintage CRT scanline passes and a cycling arcade laser sweep effect to welcome visitors to the repository.
- **Arcade Character Scoring Table (`table_characters.gif`):** Historical arcade character scoring breakdown and sprite taxonomy sourced from **[Retro Game Deconstruction Zone – The Characters of Centipede](https://www.retrogamedeconstructionzone.com/2020/08/the-characters-of-centipede.html?m=1)**. Demonstrates the official arcade scoring rules (Centipede body: 10, head: 100, Flea: 200, Spider: 300–900, Scorpion: 1000, Mushroom: 4).

---

## 🔊 Sound Design & Audio Adaptation

### Audio Sources
- **Spider & Death SFX:** Sourced directly from [Centipede (Atari 7800 Gamerip 1986)](https://downloads.khinsider.com/game-soundtracks/album/centipede-atari-7800-gamerip-1986).
- **Menu Welcome Track:** Sourced from [Arcade Classic No. 2: Centipede / Millipede (1995 SGB)](https://downloads.khinsider.com/game-soundtracks/album/arcade-classic-no.-2-centipede-millipede-1995-sgb). Track 1 was selected to welcome players on the title screen.
- **Bullet / Shoot SFX:** Authentic standalone bullet sounds could not be cleanly extracted from vintage Centipede audio rips. To preserve period accuracy while maintaining high quality, the laser shot was adopted from [Galaxian Arcade Gamerip (1979)](https://downloads.khinsider.com/game-soundtracks/album/galaxian-arcade-gamerip-1979), a golden-age contemporary that fits the soundboard aesthetic perfectly.

### Technical Audio Pipeline
1. **Format Conversion (FLAC to WAV):** Downloaded audio assets arrived in lossless `.flac` format. Because web browsers and the `p5.sound` Web Audio context are best optimized for low-latency PCM playback, all sounds were converted to uncompressed `.wav` files.
2. **In-Game Audio Allocation:**
   - **`Track.wav`:** Plays as atmospheric background music on the Start Screen.
   - **`Spider.wav`:** Loops dynamically whenever a spider is active on screen.
   - **`Shoot.wav` & `Dead.wav`:** Triggered as instantaneous sound effects for weapon discharges and ship destruction.

---

## 📚 References & Research

- **Entity Behaviors & Character Guidelines:** [Characters of Centipede and Behaviors](https://share.google/G2rLOMY2K6TzRpdam)
- **Character Taxonomy & Scoring Reference:** [Retro Game Deconstruction Zone – The Characters of Centipede](https://www.retrogamedeconstructionzone.com/2020/08/the-characters-of-centipede.html?m=1)
- **Gameplay Mechanics & Historical Verification:**
  - [Flash Museum – Centipede (Arcade emulation archive)](https://flashmuseum.net/game/centipede-z6h/)
  - [AARP Games – Atari Centipede](https://games.aarp.org/games/atari-centipede)

---

## 🛠️ Technical Debt & Known Scope Limitations

Due to development timeframe constraints and sprint scope prioritization, the following items were deferred or simplified:
- **The Scorpion Entity:** The poisonous scorpion that crosses horizontally in upper rows to infect mushrooms was omitted.
- **Poisoned Mushrooms:** Poisoned mushroom states (which cause centipedes to plunge straight down to the player territory upon contact) were not implemented in this phase.
- **High Scores Persistence (Title Screen):** The High Scores leaderboard displayed on the introductory start screen (`HIGH_SCORES_TEXT` in [constants.js](constants.js)) uses fixed, hardcoded historical values (`EJD`, `DFT`, `CAD`, etc.) purely as a decorative tribute to recreate the aesthetic of the original 1981 arcade cabinet. Dynamic score persistence (e.g., via browser `localStorage`), high score updating, and player initial entry upon Game Over were not implemented.

---

## 🚀 Running Locally & Deploying to GitHub Pages

### Running Locally
Because modern web browsers enforce **CORS (Cross-Origin Resource Sharing)** restrictions on local audio and image files (`file:///`), the project must be hosted through a local web server:

1. Clone or extract this repository into your workspace.
2. Launch a local HTTP server:
   - **VS Code:** Right-click [index.html](index.html) and choose **"Open with Live Server"**.
   - **Node.js:** Run `npx serve .` or `npx http-server`.
   - **Python:** Run `python3 -m http.server 8000` and open `http://localhost:8000`.
3. Enjoy defending the garden!

### Deploying to GitHub Pages
This repository includes a static GitHub Actions workflow at [.github/workflows/deploy.yml](.github/workflows/deploy.yml) and [.nojekyll](.nojekyll):
1. In GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push changes to `main` (or trigger the workflow manually via **Actions → Deploy to GitHub Pages → Run workflow**).
3. The workflow validates [index.html](index.html), [style.css](style.css), assets, and JS syntax (`node --check`) before publishing to `https://compu-visual-unal20262.github.io/Centipede_1981/`.

---

## 🤖 Artificial Intelligence Disclosure & Acknowledgments

Artificial Intelligence tools (specifically **Google Antigravity / Gemini**) were leveraged as pair-programming assistants throughout the development lifecycle of this project. AI assistance was utilized for:
- **Documentation & Structuring:** Writing, organizing, and formatting this comprehensive `README.md` and associated visual documentation.
- **Codebase Comprehension & Refactoring:** Analyzing p5.js logic flows, verifying class interfaces, and resolving state integration contracts across team modules.
- **Problem Solving & Troubleshooting:** Diagnosing coordinate bounds, frame rate timings, and cross-browser audio decoding constraints.
- **Sprite Sheet & Media Processing:** Learning sprite sheet parsing strategies, automating bounding-box extractions, and generating pixel-perfect control animation GIFs.
