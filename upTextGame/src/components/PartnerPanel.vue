<script setup lang="ts">
import { ref, computed } from 'vue';
import { usePlayerStore } from '../stores/player';
import { useGameLogStore } from '../stores/gameLog';
import { FAIRY_ARTS } from '../game/asciiArt';
import { DataLoader } from '../game/dataLoader';

const player = usePlayerStore();
const logStore = useGameLogStore();

const selectedPartnerId = ref<string | null>(null);

const currentPartner = computed(() => {
    return player.partners.find(p => p.id === selectedPartnerId.value);
});

// 获取离线详情数据
const partnerDetail = computed(() => {
    if (!selectedPartnerId.value) return null;
    return DataLoader.getPartner(selectedPartnerId.value);
});

const selectPartner = (id: string) => {
    selectedPartnerId.value = id;
};

const getRandomText = (list: string[]) => {
    return list[Math.floor(Math.random() * list.length)];
};

// 根据好感度获取合适的文本
const getResponseByFavor = (responses: { mood_threshold: number, text: string[] }[], currentFavor: number) => {
    // 找到符合当前好感度的最高门槛
    const valid = responses.filter(r => currentFavor >= r.mood_threshold);
    if (valid.length === 0) return ["..."];
    // 取最高那个
    const best = valid[valid.length - 1];
    return best ? getRandomText(best.text) : ["..."];
};

const interact = (type: 'talk' | 'gift' | 'dual') => {
    if (!currentPartner.value || !partnerDetail.value) return;
    const p = currentPartner.value;
    const db = partnerDetail.value;

    if (type === 'talk') {
        // 优先检查是否有特殊对话逻辑（这里简单处理为从 idle 和 greeting 混合）
        const text = Math.random() > 0.5
            ? getResponseByFavor(db.dialogues.greeting, p.favorability)
            : getRandomText(db.dialogues.idle);

        logStore.addLog(`${p.name}: "${text}"`, 'info');
        p.favorability = Math.min(100, p.favorability + 1);
    }
    else if (type === 'gift') {
        if (player.inventory['灵石'] >= 10) {
            player.inventory['灵石'] -= 10;
            p.favorability = Math.min(100, p.favorability + 5);

            // 简单判定礼物喜好 (暂定灵石为 liked)
            const text = getRandomText(db.dialogues.gift_received.liked);
            logStore.addLog(`${p.name}: "${text}" (好感度+5)`, 'gain');
        } else {
            logStore.addLog("囊中羞涩，无法送礼。", 'normal');
        }
    }
    else if (type === 'dual') {
        if (p.favorability < 50) {
            const text = getRandomText(db.dialogues.dual_cultivation.reject);
            logStore.addLog(`${p.name}: "${text}"`, 'normal');
        } else {
            const text = getRandomText(db.dialogues.dual_cultivation.success);
            const gain = 20 + Math.floor(p.favorability * 0.5);
            player.gainCultivation(gain);
            logStore.addLog(`${p.name}: "${text}" (修为+${gain})`, 'gain');
        }
    }
};
</script>

<template>
    <div class="h-full flex flex-col">
        <div v-if="player.partners.length === 0"
            class="flex-1 flex items-center justify-center text-gray-500 italic p-4 text-center">
            暂无红颜知己。<br>请努力修炼，突破境界寻找机缘。
        </div>

        <div v-else class="flex-1 flex flex-col md:flex-row overflow-hidden">
            <!-- 列表 -->
            <div class="md:w-1/3 bg-gray-900/50 overflow-y-auto border-b md:border-b-0 md:border-r border-gray-700 p-2">
                <div v-for="p in player.partners" :key="p.id" @click="selectPartner(p.id)"
                    class="p-3 mb-2 rounded cursor-pointer transition-colors flex justify-between items-center"
                    :class="selectedPartnerId === p.id ? 'bg-pink-900/40 border border-pink-700' : 'bg-gray-800 hover:bg-gray-700'">
                    <div>
                        <div class="font-bold text-pink-200">{{ p.name }}</div>
                        <div class="text-xs text-gray-400">{{ p.desc }}</div>
                    </div>
                    <div class="text-xs font-mono text-pink-400">♥ {{ p.favorability }}</div>
                </div>
            </div>

            <!-- 详情 & 图像 -->
            <div class="flex-1 p-4 flex flex-col overflow-y-auto relative" v-if="currentPartner">
                <!-- ASCII Art 展示区 -->
                <div
                    class="flex-1 flex items-center justify-center min-h-[200px] bg-black/20 rounded border border-gray-800 mb-4 overflow-hidden">
                    <pre
                        class="text-[10px] md:text-xs leading-none font-mono text-pink-300 select-none whitespace-pre">{{ FAIRY_ARTS[currentPartner.art] || FAIRY_ARTS['default'] }}</pre>
                </div>

                <!-- 互动区 -->
                <div class="space-y-2">
                    <div class="text-center mb-4">
                        <h3 class="text-xl font-bold text-pink-200 flex items-center justify-center gap-2">
                            {{ currentPartner.name }}
                            <span v-if="partnerDetail"
                                class="text-xs px-1 border border-pink-500/50 text-pink-400 rounded">{{
                                partnerDetail.title }}</span>
                        </h3>
                        <p class="text-sm text-gray-400">{{ partnerDetail?.desc || currentPartner.desc }}</p>

                        <div class="mt-2 text-xs text-gray-500" v-if="partnerDetail">
                            性格: <span class="text-gray-300 capitalize">{{ partnerDetail.personality }}</span>
                        </div>

                        <div class="w-full h-1 bg-gray-700 mt-2 rounded overflow-hidden">
                            <div class="h-full bg-pink-500 transition-all"
                                :style="{ width: currentPartner.favorability + '%' }"></div>
                        </div>
                    </div>

                    <div class="grid grid-cols-3 gap-2">
                        <button @click="interact('talk')"
                            class="py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm">交谈</button>
                        <button @click="interact('gift')"
                            class="py-2 bg-yellow-900 hover:bg-yellow-800 rounded text-sm text-gold-accent">送礼</button>
                        <button @click="interact('dual')"
                            class="py-2 bg-pink-900 hover:bg-pink-800 rounded text-sm text-pink-300">双修</button>
                    </div>
                </div>
            </div>

            <div v-else class="flex-1 flex items-center justify-center text-gray-600">
                选择一位红颜查看详情
            </div>
        </div>
    </div>
</template>
