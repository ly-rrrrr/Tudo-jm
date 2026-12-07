<p align="right"><sub><a href="README.md">English</a></sub></p>

<h1 align="center">Tudo 2.0 — 轻甜桌面待办便签</h1>

<p align="center">
  <b>轻而甜的 PC 高频小工具</b> · 快捷键秒呼出 · 奶油磨砂风 · 待办 + 随手便签
</p>

<p align="center">
  <sub>Preact + Tauri v2 · ~17 KB gzipped · MIT · 纯本地零打扰</sub>
</p>

---

### 核心亮点

| 特性 | 说明 |
|------|------|
| **全局秒开悬浮窗** | 按 `Ctrl + Shift + T` 随时呼出无边框圆角小窗并自动聚焦输入框，零白屏闪烁 |
| **零鼠标行内速记** | 回车即记，支持输入 `14:30 开会` 自动生成时间胶囊、输入 `!!` 自动标记重要 |
| **钉住置顶 & 紧凑迷你模式** | 一键 `Pin` 在桌面最前，配合 `Ctrl + M` 折叠为迷你焦点条，边写代码边对照 |
| **愉悦完成微交互** | Q 弹勾选动效 + 马卡龙微彩带绽放 + 顶栏实时进度甜点环 |
| **温柔逾期顺延** | 告别刺眼红字警告，前几天未完成的小事一键「✨ 顺延到今天」 |
| **双核心随手便签** | 待办下方常驻奶油点阵便签贴，支持三态高度、列表自动续行与选中文字一键转待办 |
| **极简迷你月历 & 备份** | 彩色圆点标记每日待办与便签足迹，支持 JSON 一键导出备份与恢复 |

### 快捷键一览

| 快捷键 | 功能 |
|--------|------|
| `Ctrl + Shift + T` | 全局呼出 / 收起 Tudo 悬浮窗（自动聚焦速记框） |
| `Enter` | 添加待办 / 保存原地编辑 |
| `/` 或 `Ctrl + N` | 聚焦顶部速记输入框 |
| `Ctrl + P` | 切换窗口置顶（Pin 钉在桌面） |
| `Ctrl + M` | 切换紧凑迷你模式（单行焦点待办 + 速记条） |
| `Ctrl + Z` | 撤销刚删除或顺延的操作 |
| `Alt + ←` / `Alt + →` | 切换前一天 / 后一天 |
| `Alt + T` | 快速回到今天 |
| `Esc` | 关闭日历 / 偏好浮层，或清空当前输入 |

### 快速开始

```bash
npm install           # 安装依赖
npm run dev           # 浏览器预览悬浮卡片 → http://localhost:5173
npm run tauri:dev     # 启动 Tauri 桌面悬浮小窗开发模式
npm run tauri:build   # 打包 Windows 轻量桌面端安装包 / 可执行文件
```

### 项目结构

```
src/
├── context/AppContext.jsx           # 核心状态管理、快捷语法解析、顺延与撤销快照
├── components/
│   ├── TitleBar.jsx                 # 无边框拖拽顶栏、日期导航、进度甜点环、置顶与迷你切换
│   ├── QuickInput.jsx               # 零鼠标行内速记框（支持优先级豆豆与时间/符号简写）
│   ├── OverdueBanner.jsx            # 温柔逾期提示卡与一键顺延到今天
│   ├── TaskSection.jsx              # 待办列表、全完成庆祝卡、已完成抽屉与迷你焦点模式
│   ├── TaskItem.jsx                 # 原地即点即改任务项 + 勾选马卡龙微彩带反馈
│   ├── SweetNote.jsx                # 三态奶油点阵随手便签（支持列表续行与选中转待办）
│   ├── MiniCalendarPopover.jsx      # 极简迷你月历与最近足迹快捷跳转
│   ├── PreferencesPopover.jsx       # 轻量偏好开关与 JSON 备份导入导出
│   └── ToastBar.jsx                 # 底部丝滑操作撤销胶囊
├── utils/
│   ├── desktop.js                   # Tauri v2 窗口置顶、迷你伸缩、拖拽与托盘桥接
│   ├── dateUtils.js                 # 日期计算与亲切中文问候格式化
│   ├── storage.js                   # 本地持久化封装（兼容 v1 历史数据）
│   └── id.js                        # UUID 生成
└── styles/                          # 奶油磨砂与马卡龙设计令牌、弹性微动效
src-tauri/
└── src/main.rs                      # 全局快捷键秒唤醒、系统托盘联动、无闪烁焦点管理
```

### 开源协议

MIT — 详见 [LICENSE](LICENSE)。
