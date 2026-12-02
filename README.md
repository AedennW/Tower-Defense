# Tower Defense Ultimate

A static, vanilla HTML/CSS/JavaScript tower defense game. It runs directly in a modern browser and is designed for GitHub Pages. No build step, backend, account, or external asset download is required.

## Play locally

Open `index.html` in a modern browser. If your browser restricts local storage or local file behavior, serve this folder with any simple static file server. For example, with Python installed:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Publish with GitHub Pages

1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then save.
4. GitHub Pages will publish the root `index.html`. The stylesheet and scripts use relative paths, so they work at the repository's project-site URL.

No build command or package installation is needed.

## Included gameplay

- Three battlefields and Campaign, Endless, and Challenge modes.
- Ten starting towers, with additional platforms unlockable in the armory.
- Multiple enemy types, an armored boss, waves, targeting modes, three upgrade branches, and tower evolution.
- Placement validation, projectiles, area damage, slowing, damage-over-time, support auras, selling, and match currency.
- Meteor, Time Lock, and Repair abilities.
- Persistent commander credits, research, levels, upgrades, unlocks, achievements, settings, statistics, and save import/export through browser storage.

Progress is stored on the device/browser where you play. Clearing browser data can remove it, so use the export option in Settings to keep a backup.
