<template>
  <view class="page">
    <!-- 用户头像区 -->
    <view class="user-header">
      <view class="user-avatar">
        <text class="user-avatar__text">AI</text>
      </view>
      <text class="user-name">文案达人</text>
      <view class="user-member" v-if="appStore.isMember">
        <text>👑 会员</text>
      </view>
    </view>

    <!-- 数据统计 -->
    <view class="stats">
      <view class="stats__item">
        <text class="stats__value">{{ remaining }}</text>
        <text class="stats__label">今日剩余</text>
      </view>
      <view class="stats__divider" />
      <view class="stats__item">
        <text class="stats__value">{{ appStore.history.length }}</text>
        <text class="stats__label">生成次数</text>
      </view>
      <view class="stats__divider" />
      <view class="stats__item">
        <text class="stats__value">{{ favStore.count }}</text>
        <text class="stats__label">我的收藏</text>
      </view>
    </view>

    <!-- 功能列表 -->
    <view class="menu-list">
      <view class="menu-item" @click="goFavorites">
        <text class="menu-item__icon">❤️</text>
        <text class="menu-item__text">我的收藏</text>
        <text class="menu-item__arrow">›</text>
      </view>
      <view class="menu-item" @click="showQuotaTip">
        <text class="menu-item__icon">⚡</text>
        <text class="menu-item__text">获取次数</text>
        <text class="menu-item__arrow">›</text>
      </view>
      <view class="menu-item" @click="showMemberTip">
        <text class="menu-item__icon">👑</text>
        <text class="menu-item__text">开通会员</text>
        <text class="menu-item__badge">即将上线</text>
        <text class="menu-item__arrow">›</text>
      </view>
      <view class="menu-item" @click="handleClearHistory">
        <text class="menu-item__icon">🗑️</text>
        <text class="menu-item__text">清除历史</text>
        <text class="menu-item__arrow">›</text>
      </view>
      <view class="menu-item" @click="handleAbout">
        <text class="menu-item__icon">ℹ️</text>
        <text class="menu-item__text">关于</text>
        <text class="menu-item__arrow">›</text>
      </view>
    </view>

    <!-- 版本信息 -->
    <view class="version">
      <text class="version__text">AI文案生成助手 v1.0.0</text>
    </view>

    <!-- 广告弹窗 -->
    <AdReward v-model:visible="showAdDialog" @rewarded="onRewarded" />
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import AdReward from '@/components/AdReward.vue'
import { useAppStore } from '@/stores/app'
import { useFavoritesStore } from '@/stores/favorites'
import { useQuota } from '@/composables/useQuota'

const appStore = useAppStore()
const favStore = useFavoritesStore()
const { remaining } = useQuota()
const showAdDialog = ref(false)

function goFavorites() {
  uni.navigateTo({
    url: '/pages/favorites/favorites'
  })
}

function showQuotaTip() {
  showAdDialog.value = true
}

function showMemberTip() {
  uni.showModal({
    title: '会员功能即将上线',
    content: '会员可无限次生成文案，敬请期待！',
    showCancel: false
  })
}

function handleClearHistory() {
  uni.showModal({
    title: '确认清除',
    content: '将清除所有生成历史记录，此操作不可恢复',
    success: (res) => {
      if (res.confirm) {
        appStore.clearHistory()
        uni.showToast({ title: '已清除', icon: 'success' })
      }
    }
  })
}

function handleAbout() {
  uni.showModal({
    title: 'AI文案生成助手',
    content: '一站式AI文案生成工具，覆盖日常高频文案场景。\n\n版本：1.0.0\n技术支持：DeepSeek AI',
    showCancel: false
  })
}

function onRewarded() {
  uni.showToast({ title: '次数已增加！', icon: 'success' })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #FAF5FF;
  padding-bottom: env(safe-area-inset-bottom);
}

.user-header {
  background: linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%);
  padding: 60rpx 32rpx 48rpx;
  text-align: center;
  border-radius: 0 0 40rpx 40rpx;
}

.user-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20rpx;
  border: 4rpx solid rgba(255, 255, 255, 0.3);

  &__text {
    font-size: 40rpx;
    font-weight: 800;
    color: #fff;
  }
}

.user-name {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  color: #fff;
  margin-bottom: 12rpx;
}

.user-member {
  display: inline-block;
  background: linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%);
  color: #fff;
  font-size: 22rpx;
  font-weight: 600;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}

.stats {
  display: flex;
  align-items: center;
  justify-content: space-around;
  background: #fff;
  margin: -24rpx 32rpx 24rpx;
  border-radius: 20rpx;
  padding: 32rpx 0;
  box-shadow: 0 4rpx 20rpx rgba(139, 92, 246, 0.08);
  position: relative;

  &__item {
    text-align: center;
    flex: 1;
  }

  &__value {
    display: block;
    font-size: 40rpx;
    font-weight: 800;
    color: #8B5CF6;
  }

  &__label {
    display: block;
    font-size: 22rpx;
    color: #999;
    margin-top: 4rpx;
  }

  &__divider {
    width: 1rpx;
    height: 48rpx;
    background: #E5E7EB;
  }
}

.menu-list {
  margin: 0 32rpx;
  background: #fff;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 16rpx rgba(139, 92, 246, 0.06);
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 32rpx 28rpx;
  border-bottom: 1rpx solid #f5f0ff;
  position: relative;

  &:last-child {
    border-bottom: none;
  }

  &:active {
    background: #FAF5FF;
  }

  &__icon {
    font-size: 36rpx;
    margin-right: 20rpx;
  }

  &__text {
    font-size: 28rpx;
    color: #333;
    flex: 1;
  }

  &__badge {
    font-size: 20rpx;
    color: #fff;
    background: #F59E0B;
    padding: 2rpx 12rpx;
    border-radius: 12rpx;
    margin-right: 8rpx;
  }

  &__arrow {
    font-size: 32rpx;
    color: #ccc;
  }
}

.version {
  text-align: center;
  padding: 48rpx 32rpx;

  &__text {
    font-size: 22rpx;
    color: #bbb;
  }
}
</style>
