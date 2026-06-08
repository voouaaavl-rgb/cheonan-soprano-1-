# Cheonan Travel Video Manager

A CapCut-inspired video editor built with React + Vite for Cheonan City Tourism (천안시 관광).

## Features

- 📂 **Video Registration** — Press `F` to add one or multiple video files
- 🎬 **Video Editor** — Scrubber with frame snapshots (5 / 10 / 15 frames)
- ✂️ **In/Out Point Editing** — Press `I` to set In Point, `O` to set Out Point, `R` to reset
- 🗑️ **Delete Video** — Press `D` to remove current video
- 🖼️ **Thumbnail Gallery** — Sidebar playlist with drag & drop reordering
- 🎞️ **Preview Player** — Plays all edited segments in sequence
- 💾 **LocalStorage Persistence** — Settings and segments saved across browser restarts
- ⌨️ **Keyboard Shortcuts**: `F` Add | `I` In | `O` Out | `R` Reset | `D` Delete | `←/→` Navigate

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `F` | Open file picker |
| `I` | Set In Point |
| `O` | Set Out Point |
| `R` | Reset In/Out Points |
| `D` | Delete current video |
| `←` / `→` | Navigate between videos |

## Tech Stack

- React 18
- Vite
- CSS Variables (dark theme)
- HTML5 Video API + Canvas for frame capture
- LocalStorage for persistence
