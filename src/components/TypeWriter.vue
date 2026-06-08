<template>
  <view class="typewriter">
    <text class="typewriter__text">{{ displayText }}</text>
    <text v-if="isTyping" class="typewriter__cursor">|</text>
  </view>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'

const props = defineProps<{
  text: string
  speed?: number
}>()

const emit = defineEmits<{
  (e: 'done'): void
}>()

const charIndex = ref(0)
const isTyping = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

const displayText = computed(() => props.text.slice(0, charIndex.value))

function startTyping() {
  charIndex.value = 0
  isTyping.value = true
  typeNext()
}

function typeNext() {
  if (charIndex.value >= props.text.length) {
    isTyping.value = false
    emit('done')
    return
  }
  const speed = props.speed ?? 30
  timer = setTimeout(() => {
    charIndex.value++
    typeNext()
  }, speed)
}

function stopTyping() {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  charIndex.value = props.text.length
  isTyping.value = false
}

watch(() => props.text, (newVal) => {
  if (newVal) {
    if (timer) clearTimeout(timer)
    startTyping()
  }
}, { immediate: true })

defineExpose({ stopTyping })
</script>

<style lang="scss" scoped>
.typewriter {
  &__text {
    font-size: 28rpx;
    line-height: 1.8;
    color: #333;
    word-break: break-all;
  }

  &__cursor {
    animation: blink 0.8s infinite;
    color: #8B5CF6;
    font-weight: bold;
  }
}

@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}
</style>
