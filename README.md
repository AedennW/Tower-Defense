# Tower Defense Ultimate

A static tower-defense strategy game built with vanilla HTML, CSS, JavaScript, and Canvas. It runs on GitHub Pages and can also be opened as a local static website. It does not require a backend, framework, account, external images, or a build step.

## Play locally

Open `index.html` in a modern browser. If browser restrictions affect local storage, run a simple static server from this folder:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Publish with GitHub Pages

1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Choose **main** and **/(root)**, then save.
4. GitHub Pages publishes the root `index.html`; all CSS and JavaScript paths are relative.

No package installation or build command is needed.

## Expanded game systems

- **Four core modes:** Campaign, Endless Survival, Challenge Operations, and Roguelite.
- **50 tower platforms:** 47 regular platforms plus three secret unlockable towers. Towers have role-specific damage, speed, and special upgrade branches, critical hits, evolution, prestige, repositioning, and rotation.
- **48 enemy entries:** specialized armor, shields, stealth, phasing, burrowing, teleporting, regeneration, saboteur disruption, and other behaviors, with multi-phase boss encounters and resistance profiles.
- **Eight official battlefields** across four regions, plus a custom multi-path map editor with waypoint editing, terrain painting, blocked/building cells, map validation, previews, save/load, and test play.
- **Campaign:** 24 sequential regional missions across eight maps. Every individual Recon, Supply, and Boss mission has its own 20-wave progression, map-specific enemy combinations, four boss encounters, optional objectives, and bonus rewards.
- **Challenges:** ten rule-based challenge operations, each with 20 waves and its own enemy progression. Restrictions include limited towers, no upgrades, boss rush, randomized towers, fog, and multiple routes.
- **Combat:** projectiles, splash damage, chain attacks, piercing beams, EMP effects, sonic pulses, burn/poison damage, armor penetration, resistances, tower synergies, terrain hazards, and dynamic weather.
- **Progression:** commander levels, six unlockable commanders with passive and active skills, six research branches plus advanced nodes, daily and weekly goals, achievements, relics, loadouts, and roguelite reward choices.
- **Records and economy:** local endless leaderboard, career statistics, credits, research, materials, energy cells, and one-way resource exchange.
- **Customization and accessibility:** tower and projectile skins, commander portrait cosmetics, victory effects, UI themes, graphics controls, reduced-motion support, high contrast, colorblind-friendly indicators, larger text, and an audio mixer with generated background music and effects.
- **Hidden content:** an unlockable archive, secret towers, and the Eclipse Sovereign encounter.
- **Local profile management:** automatic saves, JSON export/import, and a confirmed progression reset.

## Visual and mobile overhaul

The presentation layer uses a procedural Canvas renderer while keeping the existing wave logic, targeting, tower data, upgrades, and save systems. Each tower family has its own layered machine silhouette, animated turret parts, lighting, attack recoil, and impact particles. The eight official biomes have dedicated ground palettes, environmental landmarks, path treatments, and terrain details.

The battlefield supports selected-unit range rings, placement previews, enemy status indicators, and tower synergy links. Touch devices can tap to select or place, drag to pan, and pinch or use the mouse wheel to zoom. On touch devices, the battlefield is the full-screen focus with a floating horizontal build/shop tray, floating wave/pause/speed controls, ability buttons, a safe-area-aware HUD, and a selected-tower mastery panel. Tower buttons render small previews of their actual tower models; build tray can be hidden to uncover placement space. Portrait, landscape, and tablet touch layouts use responsive overlays.

Open **Settings → Graphics engine** to choose Low, Medium, High, or Ultra quality and adjust particle density, shadows, ambient lighting, glow, trails, and background detail. The settings are saved locally.

## Save data

Progress, custom maps, loadouts, commander unlocks, records, and cosmetic purchases are stored in this browser on this device. Clearing browser data can remove them. Use **Settings → Export commander profile** to keep a backup of the main profile.

## Validation

GitHub Actions checks JavaScript syntax, verifies every local asset referenced by the entry point, and checks that the visual engine loads after the existing gameplay/UI systems. The visual renderer was also smoke-tested against a Canvas-context mock across all 50 tower definitions and eight official biome definitions.

These checks do not replace a full manual gameplay and touch-device playthrough across different browsers and phones.

## Individual tower mastery

All 47 current tower types have their own named three-branch mastery tree. Each branch has two ranks with tower-specific names and a signature gameplay effect such as chain attacks, splash, piercing, status application, support aura, objective repair, or match-credit income. Mastery ranks change combat stats and attack behavior; five ranks unlock a paid evolution that changes the model and grants a periodic signature strike. The selected tower panel shows branch costs, rank progress, and evolution requirements. The mobile build tray also renders a small Canvas model preview for each tower.

## Code layout and formatting

The game uses plain HTML, CSS, and JavaScript. The main files are separated by responsibility:

- `index.html` loads the page, styles, and game scripts in the required order.
- `data.js` contains the original map, tower, enemy, and upgrade data.
- `game-setup.js` creates a match, starts the game, starts waves, and spawns enemies.
- `combat.js` and `battle-ui.js` handle targeting, attacks, match updates, rewards, and the HUD.
- `advanced.js` contains additional towers, enemies, modes, and progression systems.
- `completion-systems.js` contains campaign missions, challenge rules, unlocks, rewards, and save data.
- `completion-ui.js` displays campaign, challenge, progression, and result screens.
- `project-improvements.js` contains the map-specific wave lists, mission and challenge enemy mixes, boss order, and focused gameplay fixes.
- `visual-engine.js`, `model-redesign.js`, and `tower-model-overhaul.js` contain battlefield and unit drawing.
- `tests/` contains browser and visual regression checks.

The repository uses the settings in `.prettierrc.json` for consistent spacing, indentation, and line length. GitHub Actions formats the source files with Prettier, checks JavaScript syntax, verifies the local assets, and runs the regression tests. Formatting only changes code layout; it does not replace the game systems.

To format the project locally, run:

```sh
npx prettier@3.6.2 --write "*.js" "*.css" "*.html" "*.md" "tests/*.js" "tests/*.cjs"
```
