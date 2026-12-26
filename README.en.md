<div align="center">

# Waka

**A local-first, customizable startpage & personal workspace across three platforms**

**Browser Extension (Chrome MV3 / Firefox MV2)** · **Desktop Web / PWA** · **Mobile H5**

[简体中文](./README.md) | **English**

[![License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](./LICENSE)
[![Vue](https://img.shields.io/badge/Vue-3.5-42b883.svg?logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff.svg?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4.svg?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![WXT](https://img.shields.io/badge/WXT-0.21-16a34a.svg)](https://wxt.dev/)
[![pnpm](https://img.shields.io/badge/pnpm-Monorepo-f69220.svg?logo=pnpm&logoColor=white)](https://pnpm.io/)

[Features](#-features) • [Platforms](#-tri-platform-experience) • [Widgets](#-built-in-widgets) • [Architecture](#-architecture--project-structure) • [Quick Start](#-quick-start) • [Shortcuts](#-keyboard-shortcuts) • [Contributing](#-contributing)

</div>

---

<!-- Uncomment after adding screenshots under docs/images/
<div align="center">
  <img src="./docs/images/preview-desktop.png" alt="Waka Desktop Preview" width="820" />
</div>
-->

## ✨ Overview

**Waka** is a modern, customizable personal startpage and browser New Tab workspace built with **Vue 3.5 + TypeScript + pnpm Monorepo** (inspired by the open-source project [Anori](https://github.com/OlegWock/anori)).

Designed around a strict **Local-First** philosophy, Waka requires no account registration and no backend server. All layouts, widget configurations, custom themes, and wallpapers stay safely in your browser's local storage, while a unified platform abstraction ships one codebase as a **Chrome / Firefox browser extension**, a **Desktop Web / PWA app**, and a **Mobile H5 experience**.

## 🚀 Features

- **🧱 Freeform 2D Grid & Live Resizing**
  - Drag-and-drop placement and real-time grid span resizing (`w × h`) powered by a **3-Stage Collision Displacement Algorithm**—smooth rearrangements with zero overlap and no horizontal scrollbar.
  - Organize your life with multiple folder workspaces (Home + unlimited custom folders).
- **🧩 Plugin-Based Configurable Widgets**
  - Every widget declares a strongly-typed Zod v4 configuration schema, paired with a 2-step **Add Widget Wizard** and per-instance **Edit Widget** panel (city/timezone, compact mode, RSS feeds, link target, font size, etc.).
- **🎨 Runtime OKLCH + APCA Color Engine**
  - Powered by `culori` (OKLCH perceptual color space) and `apca-w3` (perceptual contrast validation) to generate an entire semantic CSS Design Token system on the fly, guaranteeing crisp legibility across light, dark, and custom accent themes.
  - Ships with 8 curated built-in themes plus **custom accent themes**, **local custom wallpapers (OPFS / IndexedDB Blob)**, optional dot-grid background, and Light/Dark/System color schemes.
- **⚙️ Full Desktop & Mobile Settings Center**
  - Six structured settings sections (*General, Custom Icons, Folders, Themes, Import & Export, About & Help*), supporting sidebar orientation (`auto` / `vertical` / `horizontal`), auto-hide sidebar, viewport-adaptive compact mode, custom New Tab title, and i18n (`zh-CN` / `en`).
- **🔒 Private Local-First Storage & JSON Backup**
  - Zero telemetry enabled by default and zero cloud lock-in. Built on an HLC (Hybrid Logical Clock) anti-echo `StorageEngine` with cross-tab reactivity (`BroadcastChannel` / `browser.storage.onChanged`) and one-click JSON backup & restore.

## 📱 Tri-Platform Experience

| Platform | Runtime Stack | Highlights & Native Capabilities |
| :--- | :--- | :--- |
| **Browser Extension** | WXT 0.21 (Chrome MV3 / Firefox MV2) | New Tab replacement, quick-stash Popup, context menu to stash current page or link into Tab Stash, `browser.storage.local` + OPFS storage |
| **Desktop Web / PWA** | Vite 8 + `vite-plugin-pwa` | Installable standalone desktop PWA, offline-capable, IndexedDB KV + `BroadcastChannel` multi-tab live sync |
| **Mobile H5** | Responsive Web / PWA bundle | iOS-inspired 2-column fluid widget grid, 1/2-col span toggle, horizontal swipe folder switching, safe-area bottom bar, Bottom Sheet modals, and PWA **Web Share Target** straight into Tab Stash |

## 🧩 Built-in Widgets

Waka includes **7 built-in plugins / 8 ready-to-use widgets**:

| Widget | Default Size | Resizable Range | Configuration & Capabilities |
| :--- | :---: | :---: | :--- |
| **World Clock** (`clock-m`) | `2×2` | `1×1` ~ `3×2` | Custom city label, IANA timezone, `24h` / `24h-sec` / `12h` format, optional date display |
| **Tasks** (`tasks-widget`) | `2×2` | `2×2` ~ `4×5` | Custom title, compact mode, quick add/check/remove to-do items |
| **Notes** (`notes-widget`) | `2×2` | `2×1` ~ `5×5` | Custom placeholder title and font size (`sm` / `base` / `lg`) with instant auto-save |
| **Bookmark** (`bookmark-tile`) | `1×1` | `1×1` ~ `2×1` | Custom URL, Emoji or uploaded custom icon, optional status probe, open-in-new-tab toggle |
| **RSS Feed** (`rss-feed`) | `3×3` | `2×2` ~ `5×5` | Multi-source RSS / Atom reader with starter feed presets and compact view |
| **Year Progress** (`year-progress`) | `1×1` | Fixed `1×1` | Live circular progress gauge showing elapsed percentage of the current year |
| **Today's Focus** (`daily-focus`) | `2×1` | `2×1` ~ `4×1` | Distraction-free spotlight for your #1 priority of the day |
| **Tab Stash** (`stash-widget`) | `2×2` | `2×2` ~ `4×5` | Custom title & compact view; collects URLs via paste, extension context menu/Popup, and mobile PWA Share Target |

## 🏗 Architecture & Project Structure

Structured as a clean **pnpm Workspace Monorepo** separating platform-agnostic core logic, platform adapters, shared UI, and app entrypoints:

```text
waka/
├── packages/
│   ├── core/                 # Pure TypeScript core: Zod schemas, HLC clock, Local-First StorageEngine, OKLCH+APCA color engine, 2D grid displacement algorithm
│   ├── platform-web/         # Web & H5 adapter: IndexedDB KV, BroadcastChannel cross-tab sync, OPFS (with IDB Blob fallback), foreground scheduler
│   ├── platform-extension/   # Extension adapter: browser.storage.local, runtime messaging, alarms scheduler, OPFS file store, capability declarations
│   └── ui/                   # Shared Vue 3.5 UI: DesktopGrid, MobileWorkspace, Reka UI adaptive sheets, Settings center, plugin SDK & 7 built-in plugins
├── apps/
│   ├── web/                  # Desktop Web + Mobile H5 + PWA host (Vite 8, default port 5178)
│   └── extension/            # Browser extension host (WXT, Chrome MV3 & Firefox MV2: newtab / popup / background)
├── biome.jsonc               # Biome formatting & linting rules
├── tsconfig.base.json        # Strict shared TypeScript configuration
└── vitest.config.ts          # Vitest unit test configuration
```

### Tech Stack

- **Core & UI**: Vue 3.5 (`<script setup>` Composition API), TypeScript 5.9 (strict), Tailwind CSS v4, Reka UI, Lucide Vue Next, Motion-V
- **State & i18n**: Local-First `StorageEngine` + Zod v4, Pinia, VueUse, TanStack Vue Query, Vue I18n
- **Color Engine**: Culori (OKLCH gamut mapping) + APCA-W3 (contrast enforcement)
- **Tooling**: pnpm Workspace, Vite 8, WXT 0.21, Vitest 5, Biome 2

## ⚡ Quick Start

### Prerequisites

- **Node.js** `>= 20.0.0`
- **pnpm** `>= 10` (`packageManager` pinned to `pnpm@11.28.5`)

### Installation

```bash
git clone https://github.com/cn-waka/waka.git
cd waka
pnpm install
```

### Development

```bash
# Start Desktop Web & Mobile H5 dev server (http://localhost:5178)
pnpm dev:web

# Start Chrome MV3 extension dev mode with HMR
pnpm dev:ext

# Start Firefox MV2 extension dev mode
pnpm dev:ext:ff
```

### Production Build & Loading the Extension

```bash
# Build both Web/PWA and Chrome MV3 extension
pnpm build

# Or build individual targets
pnpm build:web      # Output: apps/web/dist
pnpm build:ext      # Output: apps/extension/.output/chrome-mv3
pnpm build:ext:ff   # Output: apps/extension/.output/firefox-mv2
```

**Load unpacked extension in Chrome / Edge:**
1. Run `pnpm build:ext`;
2. Open `chrome://extensions/` (or `edge://extensions/`) and enable **Developer mode**;
3. Click **Load unpacked** and select `apps/extension/.output/chrome-mv3`.

**Load temporary add-on in Firefox:**
1. Run `pnpm build:ext:ff`;
2. Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on...**, and select `apps/extension/.output/firefox-mv2/manifest.json`.

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev:web` | Start Web / H5 dev server (`http://localhost:5178`) |
| `pnpm dev:ext` | Start Chrome MV3 extension dev server |
| `pnpm dev:ext:ff` | Start Firefox MV2 extension dev server |
| `pnpm build` | Build production bundles for Web/PWA and Chrome MV3 extension |
| `pnpm build:web` | Build Web / PWA static bundle |
| `pnpm build:ext` | Build Chrome MV3 extension |
| `pnpm build:ext:ff` | Build Firefox MV2 extension |
| `pnpm typecheck` | Run strict `vue-tsc` checks across `@waka/app-web` and `@waka/app-extension` |
| `pnpm test` | Run Vitest unit tests for core algorithms and storage engine |
| `pnpm test:watch` | Run Vitest in watch mode |
| `pnpm fmt` | Format and lint the codebase with Biome |

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Alt + E` | Toggle desktop grid Edit Layout mode |
| `Alt + A` | Open the Add Widget wizard |
| `Alt + S` | Open / close the Settings center |
| `Alt + 1 ~ 9` | Jump to the N-th folder workspace |
| `Esc` | Close active dialog or exit Edit mode |

## 🔌 Building Custom Widgets

Built-in widgets live under `packages/ui/src/plugins/builtin/` and are registered in `packages/ui/src/plugins/registry.ts` using `definePlugin` and `defineWidget`:

1. Create your widget component and optional Zod-validated configuration form under `packages/ui/src/plugins/builtin/<your-plugin>/`;
2. Register it in `packages/ui/src/plugins/registry.ts` with `size`, `resizable` (min/max grid bounds), `mobileColSpan`, `schema`, and `defaultConfig`, then append it to `ALL_PLUGINS`;
3. The Add Widget wizard, Edit Widget panel, desktop 2D resizing, and mobile H5 layout pick it up automatically.

## 🤝 Contributing

Bug reports, feature ideas, and pull requests are always welcome via [GitHub Issues](https://github.com/cn-waka/waka/issues) and PRs!

Before opening a pull request, please verify everything passes cleanly:

```bash
pnpm fmt
pnpm typecheck
pnpm test
pnpm build
```

## 🙏 Acknowledgements

- Design aesthetics, grid interactions, and settings architecture are heavily inspired by [Anori](https://github.com/OlegWock/anori).
- Built on the shoulders of the open-source ecosystem: Vue, Vite, Tailwind CSS, WXT, Reka UI, Culori, and APCA.

## 📄 License

Licensed under the [Apache License 2.0](./LICENSE).
