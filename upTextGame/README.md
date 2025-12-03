# 凡人修仙 · 文字世界 (AI 驱动版)

这是一个基于 Vue 3 + Vite + TypeScript 构建的文字修仙游戏。
最大的特点是：**游戏内容由 AI 实时生成并支持离线扩展**。

## 🎮 游戏玩法

1.  **修炼**：点击按钮吐纳灵气，提升修为。
2.  **突破**：修为圆满时尝试突破境界，触发 **Roguelike 机缘选择**（三选一）。
3.  **游历**：外出探索，触发随机事件（战斗、奇遇、获得宝物）。
4.  **红颜**：结识性格各异的道侣（傲娇、温柔、高冷），送礼、交谈、双修。
5.  **AI 动态文本**：所有的修炼日志、事件描述都由生成式语法引擎动态拼装，不再单调。

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动游戏

```bash
npm run dev
```

打开浏览器访问显示地址（如 `http://localhost:5173`）。

---

## 🤖 AI 内容生成系统 (核心功能)

本游戏包含一套强大的自动化脚本，可以利用 LLM (ChatGPT, Claude, Gemini 等) 无限扩展游戏内容。

### 1. 配置 API Key

在项目根目录创建 `.env` 文件：

```ini
# 使用 OpenRouter (推荐，支持多种模型)
OPENROUTER_API_KEY=sk-or-v1-你的key
```

### 2. 运行生成脚本

```bash
npm run gen
```

脚本会启动一个交互式菜单，你可以选择：

*   **深度完善 (Refine Partners)**: 为现有的红颜补充更多对话。脚本会读取 `src/assets/data/partners.json`，让 AI 为每个人物生成新的问候、闲聊和互动文本。
*   **深度润色 (Refine Events)**: 让 AI 重写现有的探索事件，将简短的描述扩写成几百字的精彩微小说。
*   **创造新内容 (Create Partners)**: 生成全新的红颜知己数据。

### 3. 效果

生成的数据会自动保存到 `src/assets/data/` 下的 JSON 文件中。**重启游戏**即可看到新的内容生效。

## 📂 项目结构

*   `src/components/`: Vue 组件 (ActionPanel, GameLog, PartnerPanel 等)
*   `src/stores/`: Pinia 状态管理 (Player, GameLog)
*   `src/game/`: 游戏核心逻辑
    *   `storyEngine.ts`: 动态文本生成引擎
    *   `dataLoader.ts`: 负责加载本地 JSON 数据
    *   `asciiArt.ts`: 字符画库
*   `scripts/`: 自动化生成脚本
    *   `generate_assets.js`: 调用 AI API 的 Node.js 脚本

## 🛠️ 技术栈

*   Vue 3 + Script Setup
*   TypeScript
*   Tailwind CSS (界面样式)
*   Pinia (状态管理)
*   OpenAI SDK (用于脚本调用 AI)
*   Inquirer (命令行交互)

## 📝 License

MIT
