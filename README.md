# 🎲 SideQuest

**Boredom's natural predator.** Roll the dice and get assigned a side quest — a short, fun, real-world mission. Athletic challenges, creative missions, social plays, kitchen experiments, outdoor wanders, and pure wildcard chaos.

## Run it

- **Live (recommended):** the GitHub Pages deploy of this repo — open it on any device, and it auto-updates whenever new commits land on `main`.
- **Single file:** open **`SideQuest.html`** — the whole app in one file. Double-click it, done. No install, no internet required.

## 📲 Install on your phone

Open the live URL on your phone, then:

- **iPhone/iPad:** Safari → Share → **Add to Home Screen**
- **Android:** Chrome → menu **⋮** → **Add to Home screen**

It opens full-screen like a native app, **works offline**, and picks up new versions automatically whenever you're online (service worker, network-first).

## What's inside

- **380+ hand-written quests** across 9 categories (Athletic, At Home, Social, Brain, Creative, Outdoors, Kitchen, Chill, Wildcard)
- **Two modes** — Side Quests (under an hour) and Long Quests (multi-hour epics, 3× XP)
- **Rarity system** — Common → Uncommon → Rare → Epic → Legendary, with weighted rolls
- **Twists 🌀** — add a random modifier to an active quest for +25% XP (no take-backs)
- **XP, levels & titles** — climb from *Fresh Adventurer* to *The Unbored*
- **Daily Quest** — one special quest per day, +50% XP
- **Streaks** — complete a quest daily to keep the flame alive
- **26 achievements** to hunt down
- **Quest Log** — full history plus stats (time questing, category breakdown, legendaries found)
- **Custom quests** — forge your own; they join the roll pool
- **Share victories** — brag button on the completion screen
- **Quality of life** — dark/light/auto theme, sound toggle, haptics on phones, reduced motion, Space-to-roll

## Saving & data safety

Progress lives in the browser's local storage, **per device and per browser**.

- The app keeps an **automatic backup copy** and self-heals if the main save ever corrupts.
- It requests **persistent storage** so the browser won't evict your save under disk pressure.
- **Settings → Export** downloads a backup file; **Copy save / Paste save** moves progress between devices via clipboard (easiest on phones).
- A gentle reminder appears if you haven't backed up in a while.

## Customizing / development

Source files (edit these, not `SideQuest.html`):

| File | What it is |
|---|---|
| `quests.js` | The quest database — add your own in bulk here |
| `app.js` | Game logic |
| `style.css` | Design |
| `index.html` | Shell |
| `sw.js` / `manifest.json` / `icons/` | PWA layer (offline + install) |
| `tools/make-icons.ps1` | Regenerates the icon PNGs |

After editing, rebuild the single file:

```powershell
powershell -File build.ps1
```

Then commit & push — GitHub Pages redeploys in ~30 seconds and installed phones pick it up on their next online visit.

Or just open `index.html` directly during development — it uses the separate files.
