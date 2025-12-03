// scripts/generate_assets.js
import fs from 'fs';
import path from 'path';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import inquirer from 'inquirer';

// 加载环境变量
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_KEY = process.env.OPENROUTER_API_KEY;

if (!API_KEY) {
  console.error("❌ 错误: 未找到 OPENROUTER_API_KEY。请在 .env 文件中设置。");
  process.exit(1);
}

const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: API_KEY,
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "Text Cultivation Game Generator",
  }
});

const DATA_DIR = path.join(__dirname, '../src/assets/data');
const PARTNERS_FILE = path.join(DATA_DIR, 'partners.json');
const EVENTS_FILE = path.join(DATA_DIR, 'events.json');
const FRAGMENTS_FILE = path.join(DATA_DIR, 'text_fragments.json');

// ... (readJSON 和 writeJSON 保持不变)

// ... (callAI 保持不变)

// 新增：生成文本片段
async function generateFragments(count) {
  let fragments = readJSON(FRAGMENTS_FILE);
  if (!fragments.cultivate) {
      // 初始化结构
      fragments = {
          cultivate: { action: [], environment: [], sensation: [], result: [] },
          explore: { scene: [], encounter: [], reaction: [] }
      };
  }

  console.log(`\n开始生成 ${count} 批新的文本积木...`);

  for (let i = 0; i < count; i++) {
    const prompt = `
请为修仙游戏生成一批新的文本片段 (Text Fragments)。
这些片段将被随机组合成完整的句子，所以不需要标点符号结尾。
风格：古风、修仙、玄幻。

请严格输出如下 JSON 格式 (每类生成 3-5 个新片段):
{
  "cultivate": {
    "action": ["动作描述，如：紧守灵台清明"],
    "environment": ["环境描写，如：四周灵气涌动"],
    "sensation": ["身体感受，如：百脉俱通"],
    "result": ["结果，如：修为大增"]
  },
  "explore": {
    "scene": ["场景描写，如：行至一处断崖"],
    "encounter": ["遭遇，如：忽闻虎啸龙吟"],
    "reaction": ["反应，如：你心中一惊"]
  }
}
`;
    const newFrags = await callAI("你是一个修仙文案生成器。只输出 JSON。", prompt);
    
    if (newFrags) {
      // 合并 Cultivate
      if (newFrags.cultivate) {
          fragments.cultivate.action.push(...(newFrags.cultivate.action || []));
          fragments.cultivate.environment.push(...(newFrags.cultivate.environment || []));
          fragments.cultivate.sensation.push(...(newFrags.cultivate.sensation || []));
          fragments.cultivate.result.push(...(newFrags.cultivate.result || []));
      }
      // 合并 Explore
      if (newFrags.explore) {
          fragments.explore.scene.push(...(newFrags.explore.scene || []));
          fragments.explore.encounter.push(...(newFrags.explore.encounter || []));
          fragments.explore.reaction.push(...(newFrags.explore.reaction || []));
      }
      
      console.log(`✅ 第 ${i+1} 批片段生成完毕。`);
      writeJSON(FRAGMENTS_FILE, fragments);
    }
  }
}

// ... (refinePartners, refineEvents, generateNewPartners 保持不变)

// 主菜单更新
async function main() {
  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: '请选择要执行的 AI 操作:',
      choices: [
        { name: '1. 深度完善：补充现有红颜的对话 (Refine Partners)', value: 'refine_partners' },
        { name: '2. 深度润色：扩写现有事件的文本 (Refine Events)', value: 'refine_events' },
        { name: '3. 创造新内容：生成新红颜 (Create Partners)', value: 'create_partners' },
        { name: '4. 扩充积木库：生成修炼/游历文本片段 (Gen Fragments)', value: 'gen_fragments' },
        { name: '5. 退出', value: 'exit' }
      ]
    }
  ]);

  if (action === 'exit') return;

  const { count } = await inquirer.prompt([
    {
      type: 'number',
      name: 'count',
      message: '请输入执行次数 (例如生成几个/迭代几轮):',
      default: 1
    }
  ]);

  if (action === 'refine_partners') {
    await refinePartners(count);
  } else if (action === 'refine_events') {
    await refineEvents(count);
  } else if (action === 'create_partners') {
    await generateNewPartners(count);
  } else if (action === 'gen_fragments') {
    await generateFragments(count);
  }
}

main();
