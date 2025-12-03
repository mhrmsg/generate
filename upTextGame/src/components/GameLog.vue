<script setup lang="ts">
import { ref, watch, nextTick, onMounted, computed } from 'vue';
import { useGameLogStore } from '../stores/gameLog';
import TypewriterText from './TypewriterText.vue';

const logStore = useGameLogStore();
const logContainer = ref<HTMLElement | null>(null);

// 自动滚动
const scrollToBottom = async () => {
  await nextTick();
  if (logContainer.value) {
    logContainer.value.scrollTop = logContainer.value.scrollHeight;
  }
};

watch(() => logStore.logs.length, () => {
  scrollToBottom();
});

// 颜色映射
const getColorClass = (type: string) => {
  switch (type) {
    case 'combat': return 'text-red-400';
    case 'gain': return 'text-yellow-400';
    case 'danger': return 'text-purple-400';
    case 'info': return 'text-blue-300';
    default: return 'text-gray-300';
  }
};
</script>

<template>
  <div ref="logContainer" class="flex-1 border border-gray-700 rounded p-4 overflow-y-auto bg-black/30 font-serif leading-relaxed shadow-inner scroll-smooth">
    <div v-for="(log, index) in logStore.logs" :key="log.id" class="mb-2 text-base md:text-lg">
      <span class="text-gray-600 text-xs mr-2 select-none">[{{ new Date(log.timestamp).toLocaleTimeString() }}]</span>
      
      <!-- 如果是最后一条日志，使用打字机效果 -->
      <span :class="getColorClass(log.type)">
        <TypewriterText 
          v-if="index === logStore.logs.length - 1" 
          :text="log.content" 
          :speed="20"
          @done="scrollToBottom"
        />
        <span v-else>{{ log.content }}</span>
      </span>
    </div>
    
    <div v-if="logStore.logs.length === 0" class="text-gray-500 italic text-center mt-10">
      天道渺渺，仙路漫漫... <br/>
      (点击“修炼”开始你的旅程)
    </div>
  </div>
</template>

