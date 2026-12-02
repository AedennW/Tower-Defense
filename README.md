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
- **Campaign:** 24 sequential regional missions, including reconnaissance, supply, and boss operations, each with optional objectives and bonus rewards.
- **Challenges:** ten rule-based challenge operations with restrictions such as limited towers, no upgrades, boss rush, randomized towers, fog, and multiple routes.
- **Combat:** projectiles, splash damage, chain attacks, piercing beams, EMP effects, sonic pulses, burn/poison damage, armor penetration, resistances, tower synergies, terrain hazards, and dynamic weather.
- **Progression:** commander levels, six unlockable commanders with passive and active skills, six research branches plus advanced nodes, daily and weekly goals, achievements, relics, loadouts, and roguelite reward choices.
- **Records and economy:** local endless leaderboard, career statistics, credits, research, materials, energy cells, and one-way resource exchange.
- **Customization and accessibility:** tower and projectile skins, commander portrait cosmetics, victory effects, UI themes, graphics controls, reduced-motion support, high contrast, colorblind-friendly indicators, larger text, and an audio mixer with generated background music and effects.
- **Hidden content:** an unlockable archive, secret towers, and the Eclipse Sovereign encounter.
- **Local profile management:** automatic saves, JSON export/import, and a confirmed progression reset.

## Save data

Progress, custom maps, loadouts, commander unlocks, records, and cosmetic purchases are stored in this browser on this device. Clearing browser data can remove them. Use **Settings → Export commander profile** to keep a backup of the main profile.

## Validation

GitHub Actions checks JavaScript syntax and verifies that the static entry point references its local assets. These automated checks do not replace full manual gameplay testing across browsers and devices.
