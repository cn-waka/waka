<div align="center">

# Waka

**本地优先、三端统一的可定制起始页与个人工作台**

支持 **浏览器扩展（Chrome MV3 / Firefox MV2）** · **桌面 Web / PWA** · **移动端 H5**

**简体中文** | [English](./README.en.md)

[![License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](./LICENSE)
[![Vue](https://img.shields.io/badge/Vue-3.5-42b883.svg?logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff.svg?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4.svg?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![WXT](https://img.shields.io/badge/WXT-0.21-16a34a.svg)](https://wxt.dev/)
[![pnpm](https://img.shields.io/badge/pnpm-Monorepo-f69220.svg?logo=pnpm&logoColor=white)](https://pnpm.io/)

[核心特性](#-核心特性) • [三端形态](#-三端统一形态) • [内置小部件](#-内置小部件) • [架构设计](#-架构与目录结构) • [快速开始](#-快速开始) • [快捷键](#-键盘快捷键) • [参与贡献](#-参与贡献)

</div>

---

<!-- 可在 docs/images/ 下补充桌面端、设置面板与移动端截图后取消注释
<div align="center">
  <img src="./docs/images/preview-desktop.png" alt="Waka Desktop Preview" width="820" />
</div>
-->

## ✨ 项目简介

**Waka** 是一款基于 **Vue 3.5 + TypeScript + pnpm Monorepo** 构建的现代化个人起始页与浏览器新标签页工作台。

项目坚持 **Local-First（本地优先）** 理念：无需注册账号、无需部署后端服务，所有布局、小部件属性、主题配色与壁纸均安全保存在浏览器本地，同时通过统一的平台抽象层一套代码同时产出 **Chrome / Firefox 浏览器扩展**、**桌面网页版 / PWA** 以及 **移动端 H5**。

## 🚀 核心特性

- **🧱 自由 2D 网格与实时尺寸拉伸**
  - 桌面端支持自由拖拽排布与手柄实时缩放组件占格（`w × h`），内置**三阶段碰撞挤让算法（3-Stage Collision Displacement）**，拖动与缩放过程平滑无重叠、无横向滚动条。
  - 支持多文件夹工作空间（主页 + 任意自定义文件夹），按场景拆分工作、学习与日常仪表盘。
- **🧩 插件化小部件与独立属性配置**
  - 每个小部件均通过 Zod Schema 声明强类型配置，提供「添加小部件两步向导」与「编辑属性弹窗」，支持按实例独立定制标题、时区、紧凑视图、订阅源、打开方式等属性。
- **🎨 OKLCH + APCA 动态色彩引擎**
  - 运行时基于 `culori`（OKLCH 色彩空间）与 `apca-w3`（感知对比度算法）自动推导整套语义化 CSS Design Tokens，保证深色/浅色与自定义强调色下均有清晰可读的文本对比度。
  - 内置 8 套精选主题色系，支持**自定义强调色**、**自定义壁纸上传（OPFS / IndexedDB Blob 本地存储）**、点阵背景开关与明暗模式切换。
- **⚙️ 完整的桌面/移动双态设置中心**
  - 覆盖「通用、自定义图标、文件夹、主题、导入 & 导出、关于 & 帮助」六大模块，支持侧边栏方向（自动/纵向/横向）、自动隐藏侧边栏、屏幕宽度自适应紧凑模式、自定义标签页标题与中英文切换。
- **🔒 纯本地隐私安全与 JSON 备份迁移**
  - 零第三方遥测默认开启，不依赖任何云账号；基于 HLC（混合逻辑时钟）与抗回声 `StorageEngine` 实现同浏览器多标签实时同步，并提供一键 JSON 配置导入/导出备份。

## 📱 三端统一形态

| 终端形态 | 技术驱动 | 专属体验与能力 |
| :--- | :--- | :--- |
| **浏览器扩展** | WXT 0.21（Chrome MV3 / Firefox MV2） | 接管新标签页（NewTab）、快捷暂存弹窗（Popup）、右键菜单一键暂存页面/链接到 Tab Stash、`browser.storage.local` + OPFS 持久化 |
| **桌面网页版 / PWA** | Vite 8 + `vite-plugin-pwa` | 支持安装为桌面 PWA 独立窗口应用，IndexedDB + `BroadcastChannel` 多标签实时同步，离线可用 |
| **移动端 H5** | 同套 Web 产物响应式自适应 | 类 iOS 主屏 2 列等宽流式布局、单/双列切换、左右滑动切换文件夹、底部安全区操作栏、Bottom Sheet 抽屉与 PWA **Web Share Target**（系统分享直入 Tab Stash） |

## 🧩 内置小部件

内置 **7 个插件模块 / 8 款开箱即用的小部件**：

| 小部件 | 默认尺寸 | 可缩放范围 | 可配置属性与核心能力 |
| :--- | :---: | :---: | :--- |
| **世界时钟** (`clock-m`) | `2×2` | `1×1` ~ `3×2` | 自定义城市名、IANA 时区、24h / 带秒 / 12h 格式、日期显示开关 |
| **待办清单** (`tasks-widget`) | `2×2` | `2×2` ~ `4×5` | 自定义标题、紧凑视图，快速增删勾选待办事项 |
| **随手笔记** (`notes-widget`) | `2×2` | `2×1` ~ `5×5` | 自定义占位标题与字号（小/中/大），即时自动保存 |
| **快捷书签** (`bookmark-tile`) | `1×1` | `1×1` ~ `2×1` | 自定义标题、网址、Emoji / 自定义图标、站点状态检测、新标签页打开选项 |
| **RSS 订阅** (`rss-feed`) | `3×3` | `2×2` ~ `5×5` | 多源 RSS / Atom 聚合阅读、内置预设订阅列表、紧凑视图 |
| **年度进度** (`year-progress`) | `1×1` | 固定 `1×1` | 实时展示当年时间流逝百分比环形仪表 |
| **今日专注** (`daily-focus`) | `2×1` | `2×1` ~ `4×1` | 醒目聚焦当日最重要的一件事 |
| **Tab Stash** (`stash-widget`) | `2×2` | `2×2` ~ `4×5` | 自定义标题与紧凑视图，支持手动粘贴、扩展右键/Popup 及手机 PWA 分享收集网址 |

## 🏗 架构与目录结构

采用 **pnpm Workspace Monorepo** 分层解耦设计，核心算法与共享 UI 零平台侵入：

```text
waka/
├── packages/
│   ├── core/                 # 纯 TypeScript 核心层：Zod Schema、HLC 时钟、Local-First StorageEngine、OKLCH+APCA 色彩引擎、2D 网格碰撞位移算法
│   ├── platform-web/         # Web / H5 平台适配：IndexedDB KV、BroadcastChannel 多标签通信、OPFS（自动降级 IDB Blob）、前台调度器
│   ├── platform-extension/   # 浏览器扩展适配：browser.storage.local、runtime 消息总线、alarms 调度、OPFS 文件存储、扩展能力声明
│   └── ui/                   # 共享 Vue 3.5 UI 组件库：DesktopGrid、MobileWorkspace、Reka UI 自适应弹窗/抽屉、设置面板、插件系统与 7 个内置插件
├── apps/
│   ├── web/                  # 桌面 Web + 移动端 H5 + PWA 宿主应用（Vite 8，默认端口 5178）
│   └── extension/            # 浏览器扩展宿主应用（WXT，含 newtab / popup / background 入口）
├── biome.jsonc               # Biome 格式化与 Lint 规范
├── tsconfig.base.json        # 全局严格 TypeScript 配置
└── vitest.config.ts          # Vitest 单元测试配置
```

### 核心技术栈

- **框架与语言**：Vue 3.5（`<script setup>` Composition API）、TypeScript 5.9（严格模式）
- **样式与动效**：Tailwind CSS v4、Reka UI、Lucide Vue Next、Motion-V
- **状态与校验**：Local-First `StorageEngine` + Zod v4、Pinia、VueUse、TanStack Vue Query、Vue I18n
- **色彩系统**：Culori（OKLCH 色域映射）+ APCA-W3（对比度校验）
- **工程与测试**：pnpm Workspace、Vite 8、WXT 0.21、Vitest 5、Biome 2

## ⚡ 快速开始

### 环境要求

- **Node.js** `>= 20.0.0`
- **pnpm** `>= 10`（项目 `packageManager` 锁定为 `pnpm@11.28.5`）

### 安装依赖

```bash
git clone https://github.com/cn-waka/waka.git
cd waka
pnpm install
```

### 本地开发

```bash
# 启动桌面 Web 与移动端 H5 开发服务（默认访问 http://localhost:5178）
pnpm dev:web

# 启动 Chrome MV3 浏览器扩展开发模式（支持热更新）
pnpm dev:ext

# 启动 Firefox MV2 浏览器扩展开发模式
pnpm dev:ext:ff
```

### 生产构建与安装扩展

```bash
# 同时构建 Web/PWA 与 Chrome MV3 扩展
pnpm build

# 或按端分别构建
pnpm build:web      # 输出目录：apps/web/dist
pnpm build:ext      # 输出目录：apps/extension/.output/chrome-mv3
pnpm build:ext:ff   # 输出目录：apps/extension/.output/firefox-mv2
```

**在 Chrome / Edge 中加载本地构建的扩展：**
1. 执行 `pnpm build:ext`；
2. 打开 `chrome://extensions/`（或 `edge://extensions/`），开启右上角 **开发者模式**；
3. 点击 **加载已解压的扩展程序**，选择 `apps/extension/.output/chrome-mv3` 目录即可。

**在 Firefox 中临时加载扩展：**
1. 执行 `pnpm build:ext:ff`；
2. 打开 `about:debugging#/runtime/this-firefox`，点击 **临时载入附加组件**，选择 `apps/extension/.output/firefox-mv2/manifest.json`。

## 📜 常用脚本

| 命令 | 说明 |
| :--- | :--- |
| `pnpm dev:web` | 启动 Web / H5 开发服务器（`http://localhost:5178`） |
| `pnpm dev:ext` | 启动 Chrome MV3 扩展开发模式 |
| `pnpm dev:ext:ff` | 启动 Firefox MV2 扩展开发模式 |
| `pnpm build` | 依次构建 Web/PWA 与 Chrome 扩展生产包 |
| `pnpm build:web` | 仅构建 Web / PWA 静态产物 |
| `pnpm build:ext` | 仅构建 Chrome MV3 扩展产物 |
| `pnpm build:ext:ff` | 仅构建 Firefox MV2 扩展产物 |
| `pnpm typecheck` | 对 `@waka/app-web` 与 `@waka/app-extension` 执行严格 `vue-tsc` 类型检查 |
| `pnpm test` | 运行 Vitest 核心算法与存储引擎单元测试 |
| `pnpm test:watch` | 以监听模式运行 Vitest 测试 |
| `pnpm fmt` | 使用 Biome 自动检查并格式化代码 |

## ⌨️ 键盘快捷键

| 快捷键 | 功能说明 |
| :--- | :--- |
| `Alt + E` | 进入 / 退出桌面网格编辑布局模式 |
| `Alt + A` | 打开「添加小部件」向导 |
| `Alt + S` | 打开 / 关闭设置中心 |
| `Alt + 1 ~ 9` | 快速切换到第 `N` 个文件夹空间 |
| `Esc` | 关闭当前弹窗或退出编辑模式 |

## 🔌 扩展自定义小部件

所有小部件均在 `packages/ui/src/plugins/builtin/` 下按插件目录组织，并在 `packages/ui/src/plugins/registry.ts` 中通过 `definePlugin` 与 `defineWidget` 注册：

1. 在 `packages/ui/src/plugins/builtin/<your-plugin>/` 下编写渲染组件与可选的 Zod 配置表单组件；
2. 在 `packages/ui/src/plugins/registry.ts` 中声明 `size`、`resizable`（最小/最大占格范围）、`mobileColSpan`、`schema` 与 `defaultConfig` 并加入 `ALL_PLUGINS`；
3. 系统会自动将其纳入「添加小部件向导」、属性编辑弹窗、2D 网格缩放与 H5 移动端布局。

## 🤝 参与贡献

欢迎通过 [Issues](https://github.com/cn-waka/waka/issues) 提交 Bug 反馈或功能建议，也欢迎直接发起 Pull Request！

提交 PR 前请先运行以下检查确保全部通过：

```bash
pnpm fmt
pnpm typecheck
pnpm test
pnpm build
```

## 🙏 致谢

- 感谢 Vue、Vite、Tailwind CSS、WXT、Reka UI、Culori 与 APCA 等优秀开源生态项目。

## 📄 开源协议

本项目基于 [Apache License 2.0](./LICENSE) 协议开源。
