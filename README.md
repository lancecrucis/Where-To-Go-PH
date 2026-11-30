# Where To Go PH

Step-by-step Philippine commuter routes, built by riders. 🇵🇭

**Run it locally in ~2 minutes** — follow the steps below for your laptop (Mac or Windows).

---

## Step 1 — Install Node.js (one time only)

1. Go to **https://nodejs.org**
2. Download the **LTS** version (v20 or newer)
3. Run the installer and click **Next** through everything

Check it worked:

- **Mac:** open **Terminal** (⌘ + Space, type "Terminal")
- **Windows:** open **PowerShell** (Start menu, type "PowerShell")

Then type and press Enter:

```
node --version
```

You should see something like `v20.11.0`. If yes, you're ready. 🎉
If it says "command not found", restart your terminal and try again.

---

## Step 2 — Get the code

**Option A — you have Git installed** (check with `git --version`):

```
git clone https://github.com/lancecrucis/Where-To-Go-PH.git
cd Where-To-Go-PH
```

**Option B — no Git?** Just download it:

1. Open **https://github.com/lancecrucis/Where-To-Go-PH**
2. Click the green **<> Code** button → **Download ZIP**
3. Unzip the file
4. Open Terminal/PowerShell **inside the unzipped folder**
   - Mac: drag the folder into the Terminal window
   - Windows: open the folder in File Explorer → click the address bar → type `powershell` → Enter

---

## Step 3 — Install and run

Copy-paste these two commands, one at a time:

```
npm install
```

```
npm run dev
```

Wait until you see:

```
➜  Local:   http://localhost:5173/
```

## Step 4 — Open the app

Go to **http://localhost:5173** in your browser. Done! 🚀

---

## Team commands

| What you want to do        | Command                    |
| -------------------------- | -------------------------- |
| Start the app              | `npm run dev`              |
| Production build (for demo)| `npm run build`            |
| Preview the build          | `npm run preview`          |
| Reset the demo data        | Open **Review** → **Reset**|

## Troubleshooting

| Problem | Fix |
| ------- | --- |
| `'npm' is not recognized` / `npm: command not found` | Node.js isn't installed — do Step 1 again, then **close and reopen** your terminal |
| `EADDRINUSE` / port 5173 already in use | Run `npm run dev -- --port 5174` and open `http://localhost:5174` |
| `node_modules` errors or weird crashes | Delete the `node_modules` folder, run `npm install` again |
| Demo data looks wrong after testing | **Review** page → **Reset** button |
| macOS says the app is blocked | System Settings → Privacy & Security → allow it, or just use the terminal commands above |

## What's inside

- **Search** — find routes (try the Cubao → Ayala demo button)
- **Results** — compare routes, toggle **Rush hour**, watch the corridor map
- **Contribute** — submit a segment or report a wrong step
- **Review** — approve corrections and watch routes update live

All data is sample data stored in your browser (localStorage) — no accounts, no API keys needed.
