<script setup lang="ts">
import { usePlayerStore } from '../stores/player';

const player = usePlayerStore();
</script>

<template>
  <div class="space-y-4">
    <div class="border-b border-gray-700 pb-2">
      <h3 class="text-xl font-bold text-gold-accent">{{ player.name }}</h3>
      <div class="text-jade-green">{{ player.realmName }}</div>
    </div>

    <!-- 状态条 -->
    <div>
      <div class="flex justify-between text-xs mb-1">
        <span>生命</span>
        <span>{{ Math.floor(player.health) }}/{{ player.maxHealth }}</span>
      </div>
      <div class="h-2 bg-gray-700 rounded-full overflow-hidden">
        <div class="h-full bg-red-600 transition-all duration-300" :style="{ width: (player.health / player.maxHealth * 100) + '%' }"></div>
      </div>
    </div>

    <div>
      <div class="flex justify-between text-xs mb-1">
        <span>修为</span>
        <span>{{ Math.floor(player.cultivation) }}/{{ player.maxCultivation }}</span>
      </div>
      <div class="h-2 bg-gray-700 rounded-full overflow-hidden">
        <div class="h-full bg-blue-500 transition-all duration-500" :style="{ width: player.progressPercent + '%' }"></div>
      </div>
    </div>

    <!-- 属性 -->
    <div class="grid grid-cols-2 gap-2 text-sm text-gray-300 mt-4">
      <div>体魄: <span class="text-white">{{ player.attributes.body }}</span></div>
      <div>神识: <span class="text-white">{{ player.attributes.spirit }}</span></div>
      <div>身法: <span class="text-white">{{ player.attributes.agility }}</span></div>
      <div>机缘: <span class="text-white">{{ player.attributes.luck }}</span></div>
    </div>

    <!-- 背包简略 -->
    <div class="mt-4">
      <h4 class="font-bold text-gray-400 mb-2">行囊</h4>
      <ul class="text-xs space-y-1">
        <li v-for="(count, item) in player.inventory" :key="item" class="flex justify-between">
          <span>{{ item }}</span>
          <span class="text-gold-accent">x{{ count }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

