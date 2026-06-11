<template>
  <view class="page">
    <!-- 顶部横幅 -->
    <view class="banner">
      <view class="banner__content">
        <text class="banner__title">✨ AI文案生成助手</text>
        <text class="banner__subtitle">选择场景，一键生成优质文案</text>
      </view>
      <view class="banner__decoration">🪄</view>
    </view>

    <!-- 剩余次数 -->
    <QuotaBar :remaining="remaining" @recharge="showAdDialog = true" />

    <!-- 场景网格 -->
    <view class="scene-grid">
      <view class="scene-grid__item" v-for="scene in scenes" :key="scene.id">
        <SceneCard :scene="scene" @click="goGenerate" />
      </view>
    </view>

    <!-- #ifdef MP-WEIXIN -->
    <!-- 广告弹窗 -->
    <AdReward v-model:visible="showAdDialog" @rewarded="onRewarded" />
    <!-- #endif -->
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import SceneCard from '@/components/SceneCard.vue'
import QuotaBar from '@/components/QuotaBar.vue'
import AdReward from '@/components/AdReward.vue'
import { useScenes } from '@/composables/useScenes'
import { useQuota } from '@/composables/useQuota'
import type { Scene } from '@/types'

const { scenes } = useScenes()
const { remaining } = useQuota()
const showAdDialog = ref(false)

function goGenerate(scene: Scene) {
  uni.navigateTo({
    url: `/pages/generate/generate?sceneId=${scene.id}`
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

.banner {
  background: linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%);
  padding: 48rpx 32rpx 60rpx;
  position: relative;
  overflow: hidden;
  border-radius: 0 0 40rpx 40rpx;

  &__content {
    position: relative;
    z-index: 1;
  }

  &__title {
    display: block;
    font-size: 40rpx;
    font-weight: 800;
    color: #fff;
    margin-bottom: 12rpx;
  }

  &__subtitle {
    display: block;
    font-size: 26rpx;
    color: rgba(255, 255, 255, 0.85);
  }

  &__decoration {
    position: absolute;
    right: 32rpx;
    top: 50%;
    transform: translateY(-50%);
    font-size: 80rpx;
    opacity: 0.3;
  }

  &::before {
    content: '';
    position: absolute;
    right: -60rpx;
    top: -60rpx;
    width: 240rpx;
    height: 240rpx;
    background: rgba(255, 255, 255, 0.08);
    border-radius: 50%;
  }

  &::after {
    content: '';
    position: absolute;
    right: 80rpx;
    bottom: -40rpx;
    width: 160rpx;
    height: 160rpx;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 50%;
  }
}

.scene-grid {
  padding: 24rpx 32rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;

  &__item {
    width: calc(50% - 10rpx);
  }
}

/* 最后一个卡片如果是奇数则占满宽度 */
.scene-grid__item:last-child:nth-child(odd) {
  width: 100%;
}
</style>
