import { usePlayerStore } from '../stores/player';
// 导入片段库
import textFragments from '../assets/data/text_fragments.json';

// 类型定义
type TextCategory = 'cultivate' | 'explore';
type FragmentType = keyof typeof textFragments;

interface Context {
    lastAction?: string; // 上一次动作
    weather?: string; // 当前虚拟天气
}

// 运行时状态，用于保持连贯性
let runtimeContext: Context = {
    lastAction: '',
    weather: '晴朗'
};

export class StoryEngine {
    // 随机获取数组中的一个元素
    private static pick(arr: string[]): string {
        if (!arr || arr.length === 0) return "";
        return arr[Math.floor(Math.random() * arr.length)];
    }

    // 生成修炼文本
    static generateCultivate(): string {
        const player = usePlayerStore();
        const lib = textFragments.cultivate;

        // 1. 基础拼接
        let text = `${this.pick(lib.action)}，${this.pick(lib.environment)}。${this.pick(lib.sensation)}，${this.pick(lib.result)}。`;

        // 2. 上下文关联 (简单示例)
        if (runtimeContext.lastAction === 'cultivate') {
            // 如果连续修炼，加一些连接词
            const connectors = ["紧接着，", "你不亦乐乎，继续", "随着周天运转，"];
            text = `${this.pick(connectors)}${text}`;
        }

        // 3. 状态注入 (功法/红颜)
        if (player.spells.length > 0 && Math.random() > 0.7) {
            const spell = player.spells[Math.floor(Math.random() * player.spells.length)];
            text = text.replace("玄功", spell.name); // 简单的文本替换
        }

        runtimeContext.lastAction = 'cultivate';
        return text;
    }

    // 生成游历文本 (针对无特殊事件的普通游历)
    static generateExplore(): string {
        const lib = textFragments.explore;

        const text = `${this.pick(lib.scene)}。${this.pick(lib.encounter)}，${this.pick(lib.reaction)}。`;

        runtimeContext.lastAction = 'explore';
        return text;
    }

    // 通用生成 (兼容旧接口)
    static generate(type: string, context: any = {}): string {
        if (type === 'cultivate') return this.generateCultivate();
        if (type === 'breakthrough_success') return "一声长啸，体内瓶颈轰然破碎，从此海阔凭鱼跃，天高任鸟飞！"; // 暂时保留简单
        if (type === 'breakthrough_fail') return "只差临门一脚，奈何后继无力，一口逆血喷出，功亏一篑。";
        return "...";
    }
}
