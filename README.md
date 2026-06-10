# 🎲 SideQuest

**Boredom's natural predator.** Roll the dice and get assigned a side quest — a short, fun, real-world mission. Athletic challenges, creative missions, social plays, kitchen experiments, outdoor wanders, and pure wildcard chaos.

## Run it

Open **`SideQuest.html`** — that's the whole app in one file. Double-click it, done. No install, no internet required, works on desktop and phone browsers.

## Share it (personal link)

Pick whichever is easiest:

- **Google Drive / Dropbox** — upload `SideQuest.html`, share the link. Recipients download it and open it.
- **Netlify Drop** ([app.netlify.com/drop](https://app.netlify.com/drop)) — drag the whole folder in, get a private-ish URL that opens the app directly in the browser. Easiest "real link" option.
- **GitHub Pages** — push this folder to a repo, enable Pages. `index.html` is served as the app.
- **AirDrop / email / USB stick** — it's one file. Go nuts.

## What's inside

- **~300 hand-written quests** across 9 categories (Athletic, At Home, Social, Brain, Creative, Outdoors, Kitchen, Chill, Wildcard)
- **Two modes** — Side Quests (under an hour) and Long Quests (multi-hour epics, 3× XP)
- **Rarity system** — Common → Uncommon → Rare → Epic → Legendary, with weighted rolls
- **XP, levels & titles** — climb from *Fresh Adventurer* to *The Unbored*
- **Daily Quest** — one special quest per day, +50% XP
- **Streaks** — complete a quest daily to keep the flame alive
- **22 achievements** to hunt down
- **Quest Log** — full history plus stats (time questing, category breakdown, legendaries found)
- **Custom quests** — forge your own; they join the roll pool
- **Quality of life** — dark/light/auto theme, sound toggle, reduced motion, export/import save, Space-to-roll

## Saving

Progress lives in the browser's local storage — it stays on the device, per browser. Clearing browser data wipes it, so use **Settings → Export** for backups (and Import to restore or move devices).

## Customizing / development

Source files (edit these, not `SideQuest.html`):

| File | What it is |
|---|---|
| `quests.js` | The quest database — add your own in bulk here |
| `app.js` | Game logic |
| `style.css` | Design |
| `index.html` | Shell |

After editing, rebuild the single file:

```powershell
powershell -ExecutionPolicy Bypass -File build.ps1
```

Or just open `index.html` directly during development — it uses the separate files.
