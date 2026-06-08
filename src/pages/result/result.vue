<template>
  <view class="page">
    <!-- 场景信息 -->
    <view class="result-header" v-if="record">
      <text class="result-header__icon">🎉</text>
      <text class="result-header__title">生成完成</text>
      <text class="result-header__subtitle">{{ record.sceneName }} · 共{{ record.results.length }}条结果</text>
    </view>

    <!-- 结果列表 -->
    <view class="result-list" v-if="record">
      <CopyResult
        v-for="(item, index) in record.results"
        :key="item.id"
        :item="item"
        :scene-id="record.sceneId"
        :scene-name="record.sceneName"
      />
    </view>

    <!-- 全部复制 -->
    <view class="bottom-actions" v-if="record && record.results.length > 1">
      <button class="btn-copy-all" @click="handleCopyAll">
        📋 一键复制全部
      </button>
      <button class="btn-regenerate" @click="handleRegenerate">
        🔄 重新生成
      </button>
    </view>

    <!-- 空状态 -->
    <view class="empty" v-if="!record">
      <text class="empty__icon">📭</text>
      <text class="empty__text">暂无生成结果</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import CopyResult from '@/components/CopyResult.vue'
import { useAppStore } from '@/stores/app'
import type { GenerateRecord } from '@/types'

const appStore = useAppStore()

const record = ref<GenerateRecord | null>(null)

onLoad((options) => {
  if (options?.recordId) {
    const found = appStore.history.find(r => r.id === options.recordId)
    if (found) {
      record.value = found
    }
  }
})

/** 复制全部 */
function handleCopyAll() {
  if (!record.value) return
  const allText = record.value.results
    .map((item, i) => {
      const prefix = item.style ? `【${item.style}】` : `${i + 1}.`
      return `${prefix} ${item.text}`
    })
    .join('\n\n')

  uni.setClipboardData({
    data: allText,
    success: () => {
      uni.showToast({ title: '已复制全部', icon: 'success' })
    }
  })
}

/** 重新生成 */
function handleRegenerate() {
  if (!record.value) return
  uni.navigateTo({
    url: `/pages/generate/generate?sceneId=${record.value.sceneId}`
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #FAF5FF;
  padding-bottom: 200rpx;
}

.result-header {
  text-align: center;
  padding: 48rpx 32rpx;
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
  border-radius: 0 0 40rpx 40rpx;
  color: #fff;

  &__icon {
    font-size: 64rpx;
    display: block;
    margin-bottom: 12rpx;
  }

  &__title {
    display: block;
    font-size: 36rpx;
    font-weight: 700;
    margin-bottom: 8rpx;
  }

  &__subtitle {
    display: block;
    font-size: 24rpx;
    opacity: 0.85;
  }
}

.result-list {
  padding: 24rpx 32rpx;
}

.bottom-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 32rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.05);
  display: flex;
  gap: 20rpx;
}

.btn-copy-all {
  flex: 1;
  height: 88rpx;
  line-height: 88rpx;
  background: linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%);
  color: #fff;
  font-size: 28rpx;
  font-weight: 600;
  border-radius: 44rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-regenerate {
  flex: 1;
  height: 88rpx;
  line-height: 88rpx;
  background: #F3E8FF;
  color: #8B5CF6;
  font-size: 28rpx;
  font-weight: 600;
  border-radius: 44rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;

  &__icon {
    font-size: 80rpx;
    margin-bottom: 20rpx;
  }

  &__text {
    font-size: 28rpx;
    color: #999;
  }
}
</style>
