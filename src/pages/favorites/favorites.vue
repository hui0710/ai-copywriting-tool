<template>
  <view class="page">
    <!-- 收藏列表 -->
    <view class="fav-list" v-if="favStore.sorted.length > 0">
      <view
        class="fav-item"
        v-for="item in favStore.sorted"
        :key="item.id"
      >
        <view class="fav-item__header">
          <text class="fav-item__scene">{{ item.sceneName }}</text>
          <text class="fav-item__style" v-if="item.style">· {{ item.style }}</text>
          <text class="fav-item__time">{{ formatTime(item.createdAt) }}</text>
        </view>
        <text class="fav-item__text">{{ item.text }}</text>
        <view class="fav-item__actions">
          <view class="fav-item__btn" @click="handleCopy(item.text)">
            <text>📋 复制</text>
          </view>
          <view class="fav-item__btn fav-item__btn--danger" @click="handleRemove(item.id)">
            <text>🗑️ 删除</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty" v-else>
      <text class="empty__icon">💝</text>
      <text class="empty__text">还没有收藏内容哦</text>
      <text class="empty__tip">去生成文案，收藏你喜欢的吧</text>
    </view>

    <!-- 清空按钮 -->
    <view class="clear-action" v-if="favStore.count > 0">
      <text class="clear-action__text" @click="handleClear">清空全部收藏</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { useFavoritesStore } from '@/stores/favorites'

const favStore = useFavoritesStore()

function formatTime(ts: number): string {
  const d = new Date(ts)
  const month = d.getMonth() + 1
  const day = d.getDate()
  const hours = String(d.getHours()).padStart(2, '0')
  const mins = String(d.getMinutes()).padStart(2, '0')
  return `${month}/${day} ${hours}:${mins}`
}

function handleCopy(text: string) {
  uni.setClipboardData({
    data: text,
    success: () => {
      uni.showToast({ title: '已复制', icon: 'success' })
    }
  })
}

function handleRemove(id: string) {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这条收藏吗？',
    success: (res) => {
      if (res.confirm) {
        favStore.remove(id)
      }
    }
  })
}

function handleClear() {
  uni.showModal({
    title: '确认清空',
    content: '确定要清空全部收藏吗？',
    success: (res) => {
      if (res.confirm) {
        favStore.clear()
        uni.showToast({ title: '已清空', icon: 'success' })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #FAF5FF;
  padding-bottom: env(safe-area-inset-bottom);
}

.fav-list {
  padding: 24rpx 32rpx;
}

.fav-item {
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(139, 92, 246, 0.06);

  &__header {
    display: flex;
    align-items: center;
    gap: 8rpx;
    margin-bottom: 16rpx;
    flex-wrap: wrap;
  }

  &__scene {
    font-size: 22rpx;
    color: #8B5CF6;
    background: #F3E8FF;
    padding: 4rpx 12rpx;
    border-radius: 12rpx;
    font-weight: 500;
  }

  &__style {
    font-size: 22rpx;
    color: #999;
  }

  &__time {
    font-size: 22rpx;
    color: #bbb;
    margin-left: auto;
  }

  &__text {
    font-size: 28rpx;
    line-height: 1.8;
    color: #333;
    margin-bottom: 20rpx;
    word-break: break-all;
  }

  &__actions {
    display: flex;
    gap: 24rpx;
    border-top: 1rpx solid #f0e6ff;
    padding-top: 16rpx;
  }

  &__btn {
    font-size: 24rpx;
    color: #666;
    padding: 8rpx 16rpx;
    border-radius: 12rpx;

    &--danger {
      color: #EF4444;
    }

    &:active {
      background: #f5f0ff;
    }
  }
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 240rpx;

  &__icon {
    font-size: 80rpx;
    margin-bottom: 20rpx;
  }

  &__text {
    font-size: 30rpx;
    color: #666;
    margin-bottom: 8rpx;
  }

  &__tip {
    font-size: 24rpx;
    color: #999;
  }
}

.clear-action {
  text-align: center;
  padding: 32rpx;

  &__text {
    font-size: 26rpx;
    color: #EF4444;
  }
}
</style>
