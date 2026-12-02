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
4. GitHub Pages will publish the root `index.html`. All stylesheet and JavaScript references are relative, so the game works from the repository project-site URL.

No package installation or build command is needed.

## Game systems

- **Four modes:** Campaign, Endless Survival, Challenge Operations, and Roguelite.
- **47 tower platforms:** starter defenses, high-damage platforms, crowd control, support, economy, air defense, and elite towers.
- **42 enemy types including 10 bosses:** armor, shields, stealth, phasing, burrowing, teleporting, regeneration, spawning, and boss encounters.
- **Eight official battlefields** with different routes and biomes, plus a custom map editor that saves routes in browser storage.
- **Combat systems:** tower placement validation, projectiles, area damage, chain attacks, damage-over-time, slow effects, proximity mines, economy towers, repair platforms, targeting modes, upgrade branches, and tower evolution.
- **Progression:** commander levels, six commanders, research tree, 51 achievements, daily and weekly objectives, persistent shop unlocks, loadouts, relics, and roguelite reward choices.
- **Customization:** interface themes, projectile cosmetics, weather selection, difficulty options, and optional challenge modifiers.
- **Local profile management:** automatic saving, JSON save export/import, and a reset option that clears the local profile and custom game data.

Progress, custom maps, loadouts, and cosmetic purchases are saved in this browser on this device. Clearing browser data can remove them. Use **Settings → Export commander profile** to keep a backup of the main progression profile.
