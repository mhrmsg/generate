<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';

const props = defineProps<{
  text: string;
  speed?: number;
}>();

const emit = defineEmits(['done']);

const displayedText = ref('');
const isDone = ref(false);

const startTyping = () => {
  displayedText.value = '';
  isDone.value = false;
  let i = 0;
  const speed = props.speed || 30;

  const typeChar = () => {
    if (i < props.text.length) {
      displayedText.value += props.text.charAt(i);
      i++;
      // 遇到标点符号稍微停顿
      const char = props.text.charAt(i-1);
      let delay = speed;
      if (['，', '。', '！', '？', '...'].includes(char)) {
        delay = speed * 5;
      }
      setTimeout(typeChar, delay);
    } else {
      isDone.value = true;
      emit('done');
    }
  };
  
  typeChar();
};

watch(() => props.text, () => {
  startTyping();
});

onMounted(() => {
  startTyping();
});
</script>

<template>
  <span>{{ displayedText }}<span v-if="!isDone" class="animate-pulse">|</span></span>
</template>

