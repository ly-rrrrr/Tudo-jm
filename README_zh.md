<div align="center">

<img src="public/favicon.svg" width="60" height="60" alt="Tudo Logo" />

# Tudo

**轻而甜的 PC 桌面悬浮待办 & 随手便签**

快捷键秒呼出 · 零弹窗回车速记 · 一键置顶与迷你模式 · 奶油磨砂质感

[![Platform](https://img.shields.io/badge/Platform-Windows-FF8577?style=flat-square)](src-tauri)
[![Stack](https://img.shields.io/badge/Tauri_v2-Preact-FFA94D?style=flat-square)](package.json)
[![Bundle](https://img.shields.io/badge/JS_Bundle-~17_KB_gzip-4CC38A?style=flat-square)](vite.config.js)
[![Storage](https://img.shields.io/badge/Data-100%25_Local-9775FA?style=flat-square)](#数据与备份)
[![License](https://img.shields.io/badge/License-MIT-8C7E74?style=flat-square)](LICENSE)

[**English**](README.md) · **简体中文**

</div>

---

## 一眼看懂 Tudo

<table>
  <tr>
    <td width="300" align="center" valign="middle">
      <img src="docs/preview.jpg" width="276" alt="Tudo 桌面悬浮窗实拍" />
      <br />
      <sub>无边框圆角悬浮窗 · 实拍预览</sub>
    </td>
    <td valign="top">

### ⚡ 3 秒上手工作流

1. **全局秒呼出**：在任意软件中按 <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd>，小窗瞬间置前并聚焦输入框（再按一次即收起回托盘）。
2. **零鼠标回车速记**：敲字按 <kbd>Enter</kbd> 直接入列，告别繁琐表单弹窗：
   - 输入 `论文` → 添加 **日常** 待办
   - 输入 `14:30 组会同步` → 自动生成 **`14:30`** 时间胶囊
   - 输入 `提交终稿 !!` → 自动标记草莓粉 **重要**
   - 输入 `买杯热茶 ~` → 自动标记抹茶绿 **轻松**
3. **钉在桌面陪伴办公**：按 <kbd>Ctrl</kbd> + <kbd>P</kbd> 置顶最前；按 <kbd>Ctrl</kbd> + <kbd>M</kbd> 一键折叠为**单行迷你焦点条**，写代码不挡视线。
4. **底部常驻随手便签**：收起时自动展示首行摘要（如截图底部的 `VideoSeg-O3`），展开即奶油点阵草稿本。

    </td>
  </tr>
</table>

---

## 行内速记与贴心交互示例

无需点击多层菜单，所有高频操作都在指尖一行完成：

| 你在输入框 / 界面中的操作 | Tudo 的自动响应效果 |
| :--- | :--- |
| 输入 `论文初稿` + <kbd>Enter</kbd> | 创建一条默认 **日常（暖杏色）** 待办，输入框保持聚焦可连续录入 |
| 输入 `15:00 评审接口` + <kbd>Enter</kbd> | 自动识别前缀，生成带 **`15:00`** 时间胶囊的待办 `评审接口` |
| 输入 `09:30-11:00 实验复盘` + <kbd>Enter</kbd> | 自动生成 **`09:30-11:00`** 时段标签 |
| 末尾或开头加 `!!`（如 `发周报 !!`） | 自动设为 **重要（草莓粉）** 优先级 |
| 末尾或开头加 `~`（如 `整理桌面 ~`） | 自动设为 **轻松（抹茶绿）** 优先级 |
| **点击**已有待办的标题文字 | 原地切换为编辑框，回车即改，<kbd>Esc</kbd> 取消 |
| **点击**待办右侧彩色小圆点 | 原地循环切换 `日常 🍑` → `重要 🍓` → `轻松 🍵` |
| **勾选**左侧圆角复选框 | Q 弹勾选动效 + 马卡龙微彩带绽放 + 顶栏 `0/2` 进度环实时推进 |
| 在**随手便签**中选中几行草稿文字 | 标题栏自动浮现 **`+ 转为待办`** 按钮，一键批量拆解为今日任务 |
| 在**随手便签**中输入 `- 想法` 后按回车 | 自动在下一行续写 `- ` 列表符号（空行再按回车自动退出列表） |

---

## 三种桌面陪伴姿态

| 模式 | 适用场景 | 交互特点 |
| :--- | :--- | :--- |
| **标准双核模式**<br>（默认 `396×584`） | 早晨列计划、日常查看清单与草稿 | 上方待办清单 + 下方三态（折叠 / 标准 / 放大）随手便签同屏展示 |
| **紧凑迷你模式**<br>（<kbd>Ctrl</kbd> + <kbd>M</kbd>） | 写代码、写论文、开会时挂在屏幕角落 | 折叠为仅 `192px` 高的迷你浮条，只显示**当前最优先的 1 件待办**与速记框，完成一件自动顺位下一件 |
| **温柔顺延与月历**<br>（点击顶栏日期） | 次日开工整理、回顾过往记录 | 前几天未完成的小事不弹刺眼红字警告，而是提供 **「✨ 顺延到今天」** 一键迁移；迷你月历以三色圆点标记每日待办与便签足迹 |

---

## 快捷键速查

| 快捷键 | 功能说明 |
| :--- | :--- |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd> | **全局呼出 / 收起悬浮窗**（若被其他软件占用会自动启用 <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd>） |
| <kbd>/</kbd> 或 <kbd>Ctrl</kbd> + <kbd>N</kbd> | 随时聚焦顶部速记输入框 |
| <kbd>Ctrl</kbd> + <kbd>P</kbd> | 切换 **窗口置顶（Pin）** |
| <kbd>Ctrl</kbd> + <kbd>M</kbd> | 切换 **紧凑迷你模式** |
| <kbd>Ctrl</kbd> + <kbd>Z</kbd> | 撤销刚刚删除、清理或顺延的操作 |
| <kbd>Alt</kbd> + <kbd>←</kbd> / <kbd>→</kbd> | 切换前一天 / 后一天 |
| <kbd>Alt</kbd> + <kbd>T</kbd> | 一键回到今天 |
| <kbd>Esc</kbd> | 关闭迷你月历 / 偏好浮层，或清空当前未提交输入 |

---

## 快速启动

> 环境要求：[Node.js](https://nodejs.org/) (v18+)；若运行桌面端需安装 [Rust](https://rustup.rs/) 与 Windows WebView2（Win10/11 已内置）。

### 1. 启动原生桌面悬浮小窗（开发 / 日常试用）

```bash
npm install
# Windows 下可直接双击项目根目录的 start-tudo.bat，或运行：
npm run tauri:dev
```

### 2. 仅在浏览器中快速预览界面（无需 Rust 环境，1 秒打开）

```bash
npm install
npm run dev
# 打开 http://localhost:5173 即可体验同款圆角悬浮卡片
```

### 3. 打包为独立 `.exe` 程序（脱离终端使用）

```bash
npm run tauri:build
```
构建产物位于 `src-tauri/target/release/tudo.exe`，可配合 `scripts/create-shortcut.ps1` 一键生成桌面快捷方式。

---

## 数据与备份

- **纯本地零联网**：所有待办、每日便签与偏好均保存在本机存储中，无账号、无云端上传。
- **一键导入导出**：点击顶栏右上角 `⚙️` 偏好设置 → **导出备份 JSON / 恢复备份**，随时迁移或备份全部历史记录。

---

## 项目结构

```text
Tudo-jm/
├── src/
│   ├── components/
│   │   ├── TitleBar.jsx             # 无边框拖拽顶栏、日期切换、SVG 进度环、置顶与迷你按钮
│   │   ├── QuickInput.jsx           # 零鼠标速记框（支持时间/优先级简写与优先级豆豆）
│   │   ├── OverdueBanner.jsx        # 暖杏色跨天未完提示与一键顺延到今天
│   │   ├── TaskSection.jsx          # 待办列表、全达成庆祝卡、已完成抽屉与迷你焦点视图
│   │   ├── TaskItem.jsx             # 原地编辑任务项 + 勾选马卡龙微彩带粒子
│   │   ├── SweetNote.jsx            # 三态点阵随手便签（列表自动续行 + 选中文字转待办）
│   │   ├── MiniCalendarPopover.jsx  # 迷你月历与最近足迹快捷胶囊
│   │   ├── PreferencesPopover.jsx   # 轻量偏好开关与 JSON 备份导出/恢复
│   │   └── ToastBar.jsx             # 底部丝滑撤销胶囊
│   ├── context/AppContext.jsx       # 核心状态流、行内语法解析与撤销快照
│   ├── utils/                       # Tauri 窗口桥接、中文日期工具与本地存储
│   └── styles/                      # 奶油磨砂与马卡龙设计令牌、弹性微动效
├── src-tauri/src/main.rs            # 全局热键唤醒、脉冲置前、系统托盘与无边框窗口控制
└── start-tudo.bat                   # Windows 一键启动桌面悬浮窗脚本
```

## 开源协议

基于 [MIT License](LICENSE) 开源。
