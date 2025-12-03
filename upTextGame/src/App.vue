<script setup lang="ts">
import { ref } from 'vue';
import GameLog from './components/GameLog.vue';
import PlayerStats from './components/PlayerStats.vue';
import ActionPanel from './components/ActionPanel.vue';

// 移动端 Tab 控制
const mobileTab = ref<'log' | 'stats' | 'action'>('log');
</script>

<template>
  <div class="h-screen flex flex-col bg-ink-black text-paper-white overflow-hidden font-sans">
    <!-- 顶部标题 -->
    <header class="p-3 border-b border-gray-700 text-center flex items-center justify-center bg-gray-900 shadow z-10">
      <h1 class="font-bold text-xl text-gold-accent tracking-widest font-serif">凡人修仙 · 文字世界</h1>
    </header>

    <!-- 主体区域 -->
    <main class="flex-1 flex overflow-hidden relative">
      
      <!-- 左侧面板 (PC: 属性) -->
      <!-- 在移动端，只有当 tab 为 stats 时全屏显示，或者使用 slide-over -->
      <aside 
        class="md:flex md:w-72 border-r border-gray-700 flex-col p-4 bg-gray-900 overflow-y-auto transition-all"
        :class="mobileTab === 'stats' ? 'absolute inset-0 z-20 flex w-full' : 'hidden'"
      >
        <h2 class="text-lg mb-4 text-jade-green font-serif border-b border-gray-800 pb-2">道友属性</h2>
        <PlayerStats />
        
        <!-- 移动端关闭按钮 -->
        <button v-if="mobileTab === 'stats'" @click="mobileTab = 'log'" class="md:hidden mt-8 py-2 border border-gray-600 rounded text-gray-400">
          返回
        </button>
      </aside>

      <!-- 中央日志区 -->
      <section class="flex-1 flex flex-col p-2 md:p-4 overflow-hidden relative bg-gray-800/50">
        <GameLog />
      </section>

      <!-- 右侧面板 (PC: 操作) -->
      <aside 
        class="md:flex md:w-64 border-l border-gray-700 flex-col p-4 bg-gray-900 transition-all"
        :class="mobileTab === 'action' ? 'absolute inset-0 z-20 flex w-full' : 'hidden'"
      >
         <h2 class="text-lg mb-4 text-gold-accent font-serif border-b border-gray-800 pb-2">行动</h2>
         <ActionPanel />

         <!-- 移动端关闭按钮 -->
         <button v-if="mobileTab === 'action'" @click="mobileTab = 'log'" class="md:hidden mt-auto py-2 border border-gray-600 rounded text-gray-400">
          返回
        </button>
      </aside>
    </main>

    <!-- 移动端底部操作栏 -->
    <footer class="md:hidden p-3 border-t border-gray-700 bg-gray-900 flex justify-around items-center z-30">
      <button 
        @click="mobileTab = 'stats'" 
        class="px-4 py-2 rounded text-sm transition-colors"
        :class="mobileTab === 'stats' ? 'text-jade-green font-bold' : 'text-gray-400'"
      >
        属性
      </button>
      
      <button 
        @click="mobileTab = 'log'" 
        class="px-4 py-2 rounded text-sm transition-colors"
        :class="mobileTab === 'log' ? 'text-white font-bold' : 'text-gray-400'"
      >
        日志
      </button>

      <button 
        @click="mobileTab = 'action'" 
        class="px-4 py-2 rounded text-sm transition-colors"
        :class="mobileTab === 'action' ? 'text-gold-accent font-bold' : 'text-gray-400'"
      >
        行动
      </button>
    </footer>
  </div>
</template>

<style scoped>
/* 简单的淡入淡出过渡 */
.v-enter-active,
.v-leave-active {
  transition: opacity 0.2s ease;
}

.v-enter-from,
.v-leave-to {
  opacity: 0;
}
</style>
