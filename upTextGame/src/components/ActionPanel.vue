<script setup lang="ts">
import { ref } from 'vue';
import { usePlayerStore } from '../stores/player';
import { useGameLogStore } from '../stores/gameLog';
import { getRandomEvent, type GameEvent, type Choice } from '../game/events';
import { DataLoader } from '../game/dataLoader';
import { StoryEngine } from '../game/storyEngine';
import RoguelikeSelect from './RoguelikeSelect.vue';
import PartnerPanel from './PartnerPanel.vue';

const player = usePlayerStore();
const logStore = useGameLogStore();

const isCultivating = ref(false);
const currentEvent = ref<GameEvent | null>(null);
const showRoguelike = ref(false);
const viewMode = ref<'action' | 'partner'>('action'); // 视图模式

// 修炼逻辑
const cultivate = async () => {
    if (isCultivating.value || currentEvent.value) return;
    isCultivating.value = true;

    // 基础获得量 + 功法加成
    let gain = 5 + Math.floor(player.attributes.spirit * 0.5);
    // 计算功法加成
    player.spells.forEach(s => {
        if (s.type === 'passive') gain += Math.floor(s.power * 0.2);
    });

    player.gainCultivation(gain);

    // 使用故事引擎生成动态文本
    const text = StoryEngine.generate('cultivate');
    logStore.addLog(`${text} 修为 +${gain}`, 'normal');

    if (Math.random() < 0.05) {
        setTimeout(() => {
            logStore.addLog("修炼中偶然发现一颗灵石碎片！", 'gain');
            player.addItem('灵石', 1);
        }, 1000);
    }

    setTimeout(() => {
        isCultivating.value = false;
    }, 500);
};

// 突破逻辑
const attemptBreakthrough = () => {
    // 先尝试突破，如果成功则弹出肉鸽选择
    // 注意：这里我们改变一下逻辑，先不直接调用 player.advanceRealm，而是先判定
    if (player.cultivation >= player.maxCultivation) {
        // 简单判定成功率
        const successChance = 0.8 + (player.attributes.luck * 0.01);
        if (Math.random() < successChance) {
            // 成功！触发肉鸽选择，选择后才真正提升境界
            showRoguelike.value = true;
        } else {
            const failText = StoryEngine.generate('breakthrough_fail');
            logStore.addLog(failText, 'danger');
            player.damage(20);
            player.cultivation = Math.floor(player.cultivation * 0.8); // 掉修为
        }
    }
};

// 处理肉鸽选择
const handleRoguelikeSelect = (choice: any) => {
    showRoguelike.value = false;

    // 应用选择
    if (choice.type === 'partner') {
        player.addPartner(choice.data);
        logStore.addLog(`红颜知己 ${choice.data.name} 加入了你的队伍！`, 'gain');
    } else if (choice.type === 'spell') {
        player.addSpell(choice.data);
        logStore.addLog(`你领悟了新功法：${choice.data.name}！`, 'gain');
    } else if (choice.type === 'perk') {
        player.addPerk(choice.data.name);
        logStore.addLog(`你获得了天赋：${choice.data.name}！`, 'gain');
    } else if (choice.type === 'item') {
        // 简单处理物品
        if (choice.data.name.includes('灵石')) player.addItem('灵石', 50);
        else player.addItem('合气丹', 10);
        logStore.addLog(`你获得了：${choice.data.name}！`, 'gain');
    }

    // 真正提升境界
    player.advanceRealm();
    const successText = StoryEngine.generate('breakthrough_success');
    logStore.addLog(`${successText} (境界提升至 ${player.realmName})`, 'gain');
};

// 探索接口定义
interface ExploreEvent {
    text: string;
    type: 'normal' | 'combat' | 'gain' | 'danger' | 'info';
    item?: string;
    dmg?: number;
}

// 探索逻辑
const explore = () => {
    if (currentEvent.value) return;

    // 1. 30% 概率触发原生复杂剧情 (兼容老逻辑)
    if (Math.random() < 0.3) {
        const evt = getRandomEvent(player);
        if (evt) {
            currentEvent.value = evt;
            return;
        }
    }

    // 2. 20% 概率触发新的“大文件”剧情
    if (Math.random() < 0.25) {
        const dbEvent = DataLoader.getRandomEvent();
        if (dbEvent) {
            // 将 DB Event 转换为 GameEvent 格式
            currentEvent.value = {
                id: dbEvent.id,
                title: dbEvent.title,
                description: dbEvent.content,
                choices: dbEvent.choices.map(c => ({
                    text: c.text,
                    action: (p, l) => {
                        l.addLog(c.outcome_text, 'normal');
                        if (c.rewards) {
                            if (c.rewards.item) p.addItem(c.rewards.item, 1);
                            if (c.rewards.cultivation) p.gainCultivation(c.rewards.cultivation);
                        }
                    }
                }))
            };
            return;
        }
    }

    // 3. 普通探索事件
    const events: ExploreEvent[] = [
        { text: "你在山林中闲逛，一无所获。", type: 'normal' },
        { text: "遇到一只野猪，被你随手打发了。", type: 'combat' },
        { text: "发现一株普通的草药。", type: 'gain', item: '止血草' },
        { text: "不小心摔了一跤，气血翻涌。", type: 'danger', dmg: 10 },
        { text: "路过一个小村庄，村民们对仙师顶礼膜拜。", type: 'info' },
        { text: "天降大雨，你躲在树洞里避雨，感叹仙路艰难。", type: 'normal' }
    ];

    const event = events[Math.floor(Math.random() * events.length)]!;

    if (event.item) {
        player.addItem(event.item, 1);
        logStore.addLog(`${event.text} 获得 ${event.item}`, 'gain');
    } else if (event.dmg) {
        player.damage(event.dmg);
        logStore.addLog(`${event.text} 生命 -${event.dmg}`, 'danger');
    } else {
        logStore.addLog(event.text, event.type);
    }
};

const handleChoice = (choice: Choice) => {
    choice.action(player, logStore);
    currentEvent.value = null;
};

const getButtonClass = (style?: string) => {
    switch (style) {
        case 'danger': return 'bg-red-900 hover:bg-red-800 border-red-700 text-white';
        case 'gold': return 'bg-yellow-900 hover:bg-yellow-800 border-yellow-700 text-gold-accent';
        default: return 'bg-gray-800 hover:bg-gray-700 border-gray-600 text-gray-300';
    }
};
</script>

<template>
    <div class="flex flex-col h-full relative">

        <!-- 肉鸽选择弹窗 -->
        <RoguelikeSelect v-if="showRoguelike" :onSelect="handleRoguelikeSelect" />

        <!-- 顶部切换栏 -->
        <div class="flex border-b border-gray-700 mb-2">
            <button @click="viewMode = 'action'" class="flex-1 py-2 text-sm font-bold transition-colors"
                :class="viewMode === 'action' ? 'text-gold-accent bg-gray-800' : 'text-gray-500 hover:bg-gray-800/50'">
                修行
            </button>
            <button @click="viewMode = 'partner'" class="flex-1 py-2 text-sm font-bold transition-colors relative"
                :class="viewMode === 'partner' ? 'text-pink-400 bg-gray-800' : 'text-gray-500 hover:bg-gray-800/50'">
                红颜
                <span v-if="player.partners.length > 0"
                    class="absolute top-1 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
        </div>

        <!-- 主视图内容 -->
        <div v-if="viewMode === 'action'" class="flex-1 flex flex-col relative overflow-hidden">
            <!-- 事件模态框 -->
            <div v-if="currentEvent"
                class="absolute inset-0 z-10 bg-gray-900/95 flex flex-col p-4 border-2 border-gold-accent rounded shadow-2xl animate-fade-in">
                <h3 class="text-xl font-bold text-gold-accent mb-4 text-center border-b border-gray-700 pb-2">{{
                    currentEvent.title }}</h3>
                <p class="flex-1 text-gray-300 text-sm leading-relaxed mb-4 overflow-y-auto font-serif">
                    {{ currentEvent.description }}
                </p>
                <div class="space-y-2">
                    <button v-for="(choice, idx) in currentEvent.choices" :key="idx" @click="handleChoice(choice)"
                        class="w-full py-3 px-4 rounded border text-sm font-bold transition-colors text-left flex items-center justify-between group"
                        :class="getButtonClass(choice.style)">
                        <span>{{ choice.text }}</span>
                        <span class="opacity-0 group-hover:opacity-100 transition-opacity">➤</span>
                    </button>
                </div>
            </div>

            <!-- 常规操作按钮 -->
            <div class="flex-1 space-y-2 overflow-y-auto pr-1"
                :class="{ 'opacity-20 pointer-events-none': currentEvent }">
                <button @click="cultivate" :disabled="isCultivating || player.cultivation >= player.maxCultivation"
                    class="w-full py-3 bg-jade-green hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded shadow font-bold transition-colors border border-green-800 flex justify-between px-4 items-center">
                    <span>{{ isCultivating ? '吐纳中...' : (player.cultivation >= player.maxCultivation ? '修为已满' : '打坐修炼')
                    }}</span>
                    <span v-if="!isCultivating && player.cultivation < player.maxCultivation"
                        class="text-xs font-normal opacity-70">+修为</span>
                </button>

                <button v-if="player.cultivation >= player.maxCultivation" @click="attemptBreakthrough"
                    class="w-full py-3 bg-gold-accent hover:bg-yellow-600 text-black rounded shadow font-bold animate-pulse border border-yellow-600">
                    尝试突破
                </button>

                <button @click="explore"
                    class="w-full py-3 bg-gray-700 hover:bg-gray-600 text-white rounded shadow transition-colors border border-gray-600">
                    外出游历
                </button>

                <!-- 战斗力/声望面板 -->
                <div class="mt-4 grid grid-cols-2 gap-2 text-xs text-gray-400 bg-black/20 p-2 rounded">
                    <div class="text-center">
                        <div class="text-gray-500">战力</div>
                        <div class="text-yellow-500 font-bold text-lg">{{ player.combatPower }}</div>
                    </div>
                    <div class="text-center">
                        <div class="text-gray-500">江湖声望</div>
                        <div class="text-white font-bold text-lg">{{ player.reputation }}</div>
                    </div>
                </div>

                <!-- 已习得功法列表 -->
                <div class="mt-4" v-if="player.spells.length > 0">
                    <h4 class="text-xs text-gray-500 mb-1 uppercase tracking-wider">已习得功法</h4>
                    <div class="space-y-1">
                        <div v-for="spell in player.spells" :key="spell.name"
                            class="bg-gray-800 p-2 rounded text-xs flex justify-between border border-gray-700">
                            <span class="text-blue-300">{{ spell.name }} <span class="text-gray-500">Lv.{{ spell.level
                            }}</span></span>
                            <span class="text-gray-400">{{ spell.type === 'passive' ? '被动' : '主动' }}</span>
                        </div>
                    </div>
                </div>

            </div>

            <!-- 提示信息 -->
            <div class="mt-auto text-xs text-gray-500 border-t border-gray-700 pt-2">
                <p>提示：修为满时突破可获得机缘选择。</p>
            </div>
        </div>

        <!-- 红颜视图 -->
        <div v-else-if="viewMode === 'partner'" class="flex-1 overflow-hidden animate-fade-in">
            <PartnerPanel />
        </div>

    </div>
</template>

<style scoped>
@keyframes fadeIn {
    from {
        opacity: 0;
        transform: scale(0.95);
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}

.animate-fade-in {
    animation: fadeIn 0.2s ease-out forwards;
}
</style>
