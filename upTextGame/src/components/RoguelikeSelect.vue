<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { FAIRY_ARTS } from '../game/asciiArt';

const props = defineProps<{
  onSelect: (choice: any) => void
}>();

interface RogueOption {
  type: 'partner' | 'spell' | 'item' | 'perk';
  title: string;
  desc: string;
  rarity: 'common' | 'rare' | 'legendary';
  data: any;
}

const options = ref<RogueOption[]>([]);

// 随机生成选项池
const generateOptions = () => {
  const pool: RogueOption[] = [
    // --- 道侣 ---
    {
      type: 'partner',
      title: '红颜：南宫婉',
      desc: '掩月宗天之骄女，温婉动人。',
      rarity: 'legendary',
      data: { id: 'nan_gong_wan', name: '南宫婉', desc: '掩月宗仙子', art: 'nan_gong_wan' }
    },
    {
      type: 'partner',
      title: '红颜：紫灵仙子',
      desc: '乱星海第一美女，风华绝代。',
      rarity: 'legendary',
      data: { id: 'zi_ling', name: '紫灵', desc: '乱星海第一美女', art: 'zi_ling' }
    },
     {
      type: 'partner',
      title: '红颜：银月',
      desc: '器灵化形，忠心耿耿。',
      rarity: 'rare',
      data: { id: 'yin_yue', name: '银月', desc: '银月狼族', art: 'yin_yue' }
    },
    // --- 功法 ---
    {
      type: 'spell',
      title: '功法：青元剑诀',
      desc: '剑气纵横，攻伐第一。',
      rarity: 'rare',
      data: { name: '青元剑诀', type: 'active', power: 50, desc: '剑气攻击' }
    },
    {
      type: 'spell',
      title: '功法：长春功',
      desc: '木属性功法，修炼速度+20%。',
      rarity: 'common',
      data: { name: '长春功', type: 'passive', power: 10, desc: '修炼速度提升' }
    },
    {
      type: 'spell',
      title: '神通：辟邪神雷',
      desc: '专克魔道，威力无穷。',
      rarity: 'legendary',
      data: { name: '辟邪神雷', type: 'active', power: 100, desc: '极强雷属性攻击' }
    },
    // --- 天赋 ---
    {
      type: 'perk',
      title: '天赋：天灵根',
      desc: '修炼速度大幅提升(+50%)。',
      rarity: 'legendary',
      data: { name: '天灵根' }
    },
    {
      type: 'perk',
      title: '天赋：金刚不坏',
      desc: '受到伤害有几率豁免。',
      rarity: 'rare',
      data: { name: '金刚不坏' }
    },
    // --- 物品 ---
    {
      type: 'item',
      title: '筑基丹 x10',
      desc: '大量丹药，辅助修行。',
      rarity: 'common',
      data: { name: '筑基丹' }
    },
     {
      type: 'item',
      title: '极品灵石',
      desc: '蕴含恐怖灵气。',
      rarity: 'rare',
      data: { name: '极品灵石' }
    }
  ];

  // 随机抽取3个不重复的
  const result: RogueOption[] = [];
  const indices = new Set<number>();
  while (indices.size < 3) {
    indices.add(Math.floor(Math.random() * pool.length));
  }
  indices.forEach(i => result.push(pool[i]));
  options.value = result;
};

onMounted(() => {
  generateOptions();
});

const getRarityColor = (rarity: string) => {
  switch(rarity) {
    case 'legendary': return 'border-yellow-500 bg-yellow-900/30 text-yellow-400';
    case 'rare': return 'border-purple-500 bg-purple-900/30 text-purple-400';
    default: return 'border-gray-500 bg-gray-800 text-gray-300';
  }
}
</script>

<template>
  <div class="absolute inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4 animate-fade-in">
    <h2 class="text-2xl font-bold text-gold-accent mb-2">境界突破 · 机缘选择</h2>
    <p class="text-gray-400 mb-6 text-sm">天道酬勤，请选择一项机缘以助大道。</p>
    
    <div class="grid grid-cols-1 gap-4 w-full max-w-md">
      <button 
        v-for="(opt, idx) in options" 
        :key="idx"
        @click="props.onSelect(opt)"
        class="p-4 border-2 rounded flex flex-col text-left transition-transform hover:scale-105"
        :class="getRarityColor(opt.rarity)"
      >
        <div class="font-bold text-lg mb-1 flex justify-between">
          {{ opt.title }}
          <span class="text-xs opacity-70 uppercase border px-1 rounded">{{ opt.type }}</span>
        </div>
        <div class="text-sm opacity-80 font-serif">{{ opt.desc }}</div>
      </button>
    </div>
  </div>
</template>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
.animate-fade-in {
  animation: fadeIn 0.5s ease-out forwards;
}
</style>

