<div align="center">

<img src="public/favicon.svg" width="60" height="60" alt="Tudo Logo" />

# Tudo

**A Light & Sweet Frameless Desktop Todo + Sticky Note Widget for PC**

Global Hotkey Wakeup · Zero-Modal Quick Capture · Pin & Compact Mini Mode · Warm Cream Aesthetic

[![Platform](https://img.shields.io/badge/Platform-Windows-FF8577?style=flat-square)](src-tauri)
[![Stack](https://img.shields.io/badge/Tauri_v2-Preact-FFA94D?style=flat-square)](package.json)
[![Bundle](https://img.shields.io/badge/JS_Bundle-~17_KB_gzip-4CC38A?style=flat-square)](vite.config.js)
[![Storage](https://img.shields.io/badge/Data-100%25_Local-9775FA?style=flat-square)](#privacy--backup)
[![License](https://img.shields.io/badge/License-MIT-8C7E74?style=flat-square)](LICENSE)

**English** · [**简体中文**](README_zh.md)

</div>

---

## At a Glance

<table>
  <tr>
    <td width="300" align="center" valign="middle">
      <img src="docs/preview.jpg" width="276" alt="Tudo Desktop Widget Preview" />
      <br />
      <sub>Frameless rounded widget floating on desktop</sub>
    </td>
    <td valign="top">

### ⚡ 3-Second Workflow

1. **Instant Summon**: Press <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd> anywhere to pop Tudo to the front with the input focused (press again to hide back to tray).
2. **Type & Enter (Zero Popups)**: Capture tasks inline with natural shorthand:
   - `Write paper` → Standard **Daily** task
   - `14:30 Lab sync` → Extracts a **`14:30`** time badge automatically
   - `Submit final draft !!` → Marks as strawberry **High** priority
   - `Grab coffee ~` → Marks as matcha **Low** priority
3. **Pin Beside Your Work**: Press <kbd>Ctrl</kbd> + <kbd>P</kbd> to pin on top, and <kbd>Ctrl</kbd> + <kbd>M</kbd> to collapse into a **single-line Mini Focus Bar**.
4. **Always-There Sticky Note**: Shows a clean one-line summary when folded (e.g., `VideoSeg-O3` at the bottom), or expands into a dotted cream scratchpad.

    </td>
  </tr>
</table>

---

## Quick Input Examples & Micro-Interactions

Everything happens inline without form modals or confirmation popups:

| Action / What You Type | What Tudo Does Automatically |
| :--- | :--- |
| `Draft section 3` + <kbd>Enter</kbd> | Adds a warm apricot **Daily** task and keeps the input focused |
| `15:00 API review` + <kbd>Enter</kbd> | Parses leading time into a **`15:00`** pill + clean title `API review` |
| `09:30-11:00 Sprint retro` + <kbd>Enter</kbd> | Parses time range into a **`09:30-11:00`** pill |
| Append or prefix `!!` (e.g., `Send report !!`) | Sets priority to **Important (Strawberry Pink)** |
| Append or prefix `~` (e.g., `Clean desk ~`) | Sets priority to **Relaxed (Matcha Green)** |
| **Click** any task's title text | Edits title right in place (<kbd>Enter</kbd> to save, <kbd>Esc</kbd> to cancel) |
| **Click** the pastel dot on a task | Cycles priority inline: `Daily 🍑` → `Important 🍓` → `Relaxed 🍵` |
| **Check** a task's rounded box | Springy pop animation + macaron confetti burst + live SVG progress ring update |
| **Select text** inside the Sticky Note | Reveals a **`+ Convert to Task`** chip to turn scratchpad lines into todos |
| Press <kbd>Enter</kbd> after `- idea` in Sticky Note | Auto-continues `- ` bullets on the next line (press again on empty bullet to exit) |

---

## Three Companion Modes

| Mode | Best For | Highlights |
| :--- | :--- | :--- |
| **Standard Dual View**<br>(`396×584` default) | Morning planning, daily checklist + scratchpad | Tasks on top + 3-state Sticky Note (Collapsed / Split / Maximized) below |
| **Compact Mini Bar**<br>(<kbd>Ctrl</kbd> + <kbd>M</kbd>) | Coding, writing papers, or meetings | Shrinks to a `192px` floating bar showing **only your #1 next focus task** + quick input |
| **Gentle Rollover & Mini Calendar**<br>(Click header date) | Starting fresh the next day | No harsh red overdue warnings — roll over unfinished tasks from earlier days in one click (`✨ Roll over to Today`), or browse past footprints via pastel calendar dots |

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd> | **Summon / Hide Tudo globally** (auto-falls back to <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd> if occupied) |
| <kbd>/</kbd> or <kbd>Ctrl</kbd> + <kbd>N</kbd> | Focus the top quick-capture input |
| <kbd>Ctrl</kbd> + <kbd>P</kbd> | Toggle **Always on Top (Pin)** |
| <kbd>Ctrl</kbd> + <kbd>M</kbd> | Toggle **Compact Mini Mode** |
| <kbd>Ctrl</kbd> + <kbd>Z</kbd> | Undo last delete, clear, or rollover |
| <kbd>Alt</kbd> + <kbd>←</kbd> / <kbd>→</kbd> | Previous / Next day |
| <kbd>Alt</kbd> + <kbd>T</kbd> | Jump back to Today |
| <kbd>Esc</kbd> | Close calendar / preferences popover, or clear current input |

---

## Quick Start

> Prerequisites: [Node.js](https://nodejs.org/) (v18+); [Rust](https://rustup.rs/) + WebView2 (pre-installed on Win 10/11) for the native desktop app.

### 1. Run Native Desktop Floating Widget

```bash
npm install
# Double-click start-tudo.bat on Windows, or run:
npm run tauri:dev
```

### 2. Instant Browser Preview (No Rust required)

```bash
npm install
npm run dev
# Visit http://localhost:5173
```

### 3. Build Standalone `.exe`

```bash
npm run tauri:build
```
The compiled binary is output to `src-tauri/target/release/tudo.exe`. Run `scripts/create-shortcut.ps1` to create a desktop shortcut.

---

## Privacy & Backup

- **100% Local & Offline**: All tasks, notes, and settings stay locally on your machine — no account, no telemetry, no cloud sync required.
- **1-Click JSON Backup**: Open `⚙️` Preferences in the titlebar to **Export Backup JSON** or **Restore** anytime.

## License

Released under the [MIT License](LICENSE).
