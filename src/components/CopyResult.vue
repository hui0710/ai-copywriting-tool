<template>
  <view class="copy-result">
    <view class="copy-result__header" v-if="item.style">
      <text class="copy-result__style-tag">{{ item.style }}</text>
    </view>
    <view class="copy-result__body">
      <text class="copy-result__text">{{ item.text }}</text>
    </view>
    <view class="copy-result__actions">
      <view class="copy-result__btn" @click="handleCopy">
        <text class="copy-result__btn-icon">📋</text>
        <text class="copy-result__btn-text">复制</text>
      </view>
      <view class="copy-result__btn" @click="handleFavorite">
        <text class="copy-result__btn-icon">{{ isFav ? '❤️' : '🤍' }}</text>
        <text class="copy-result__btn-text">{{ isFav ? '已收藏' : '收藏' }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { CopyItem } from '@/types'
import { useFavoritesStore } from '@/stores/favorites'

const props = defineProps<{
  item: CopyItem
  sceneId: string
  sceneName: string
}>()

const favStore = useFavoritesStore()

const isFav = computed(() => favStore.isFavorited(props.item.text))

function handleCopy() {
  uni.setClipboardData({
    data: props.item.text,
    success: () => {
      uni.showToast({ title: '已复制', icon: 'success' })
    }
  })
}

function handleFavorite() {
  if (isFav.value) {
    favStore.removeByText(props.item.text)
    uni.showToast({ title: '已取消收藏', icon: 'none' })
  } else {
    favStore.add({
      text: props.item.text,
      sceneId: props.sceneId,
      sceneName: props.sceneName,
      style: props.item.style
    })
  }
}
</script>

<style lang="scss" scoped>
.copy-result {
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(139, 92, 246, 0.06);

  &__header {
    margin-bottom: 16rpx;
  }

  &__style-tag {
    display: inline-block;
    padding: 4rpx 16rpx;
    background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
    color: #fff;
    border-radius: 20rpx;
    font-size: 22rpx;
    font-weight: 500;
  }

  &__body {
    margin-bottom: 20rpx;
  }

  &__text {
    font-size: 28rpx;
    line-height: 1.8;
    color: #333;
    word-break: break-all;
  }

  &__actions {
    display: flex;
    gap: 24rpx;
    border-top: 1rpx solid #f0e6ff;
    padding-top: 16rpx;
  }

  &__btn {
    display: flex;
    align-items: center;
    gap: 8rpx;
    padding: 8rpx 16rpx;
    border-radius: 12rpx;
    transition: background 0.2s;

    &:active {
      background: #f5f0ff;
    }
  }

  &__btn-icon {
    font-size: 28rpx;
  }

  &__btn-text {
    font-size: 24rpx;
    color: #666;
  }
}
</style>
