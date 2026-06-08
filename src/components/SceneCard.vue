<template>
  <view class="scene-card" :style="{ background: scene.gradient }" @click="handleClick">
    <view class="scene-card__icon">{{ scene.icon }}</view>
    <view class="scene-card__info">
      <text class="scene-card__name">{{ scene.name }}</text>
      <text class="scene-card__desc">{{ scene.description }}</text>
    </view>
    <view class="scene-card__arrow">›</view>
  </view>
</template>

<script setup lang="ts">
import type { Scene } from '@/types'

const props = defineProps<{
  scene: Scene
}>()

const emit = defineEmits<{
  (e: 'click', scene: Scene): void
}>()

function handleClick() {
  emit('click', props.scene)
}
</script>

<style lang="scss" scoped>
.scene-card {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  border-radius: 24rpx;
  color: #fff;
  position: relative;
  overflow: hidden;
  min-height: 140rpx;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.1);

  &::after {
    content: '';
    position: absolute;
    right: -20rpx;
    top: -20rpx;
    width: 120rpx;
    height: 120rpx;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 50%;
  }

  &__icon {
    font-size: 56rpx;
    margin-right: 20rpx;
    flex-shrink: 0;
  }

  &__info {
    flex: 1;
    min-width: 0;
  }

  &__name {
    display: block;
    font-size: 30rpx;
    font-weight: 700;
    margin-bottom: 6rpx;
  }

  &__desc {
    display: block;
    font-size: 22rpx;
    opacity: 0.85;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__arrow {
    font-size: 36rpx;
    opacity: 0.6;
    flex-shrink: 0;
    margin-left: 8rpx;
  }
}
</style>
