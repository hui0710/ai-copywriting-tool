<template>
  <view class="ad-reward-mask" v-if="visible" @click.self="handleClose">
    <view class="ad-reward">
      <view class="ad-reward__close" @click="handleClose">✕</view>
      <view class="ad-reward__icon">🎬</view>
      <text class="ad-reward__title">次数用完啦</text>
      <text class="ad-reward__desc">观看一段短视频，即可获得1次免费生成机会</text>
      <view class="ad-reward__actions">
        <button class="ad-reward__btn ad-reward__btn--primary" @click="handleWatchAd">
          🎬 看广告 +1次
        </button>
        <button class="ad-reward__btn ad-reward__btn--secondary" @click="handleShare">
          📤 分享给好友 +1次
        </button>
      </view>
      <text class="ad-reward__tip">每日分享最多获得2次</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { useAd } from '@/composables/useAd'
import { useQuota } from '@/composables/useQuota'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  (e: 'update:visible', val: boolean): void
  (e: 'rewarded'): void
}>()

const { showAd } = useAd()
const { addByAd, addByShare, canShareEarn } = useQuota()

function handleClose() {
  emit('update:visible', false)
}

async function handleWatchAd() {
  const completed = await showAd()
  if (completed) {
    addByAd(1)
    uni.showToast({ title: '获得1次机会！', icon: 'success' })
    emit('rewarded')
    handleClose()
  }
}

function handleShare() {
  if (!canShareEarn.value) {
    uni.showToast({ title: '今日分享次数已达上限', icon: 'none' })
    return
  }

  // #ifdef MP-WEIXIN
  // 小程序分享
  addByShare(1)
  uni.showToast({ title: '获得1次机会！', icon: 'success' })
  emit('rewarded')
  handleClose()
  // #endif

  // #ifdef H5
  // H5端模拟分享
  if (navigator.share) {
    navigator.share({
      title: 'AI文案生成助手',
      text: '超好用的AI文案生成工具，快来试试！',
      url: window.location.href
    }).then(() => {
      addByShare(1)
      uni.showToast({ title: '获得1次机会！', icon: 'success' })
      emit('rewarded')
      handleClose()
    }).catch(() => {})
  } else {
    // 模拟分享成功
    addByShare(1)
    uni.showToast({ title: '获得1次机会！', icon: 'success' })
    emit('rewarded')
    handleClose()
  }
  // #endif
}
</script>

<style lang="scss" scoped>
.ad-reward-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  padding: 48rpx;
}

.ad-reward {
  background: #fff;
  border-radius: 32rpx;
  padding: 48rpx 40rpx;
  width: 100%;
  max-width: 600rpx;
  position: relative;
  text-align: center;

  &__close {
    position: absolute;
    top: 20rpx;
    right: 24rpx;
    font-size: 36rpx;
    color: #999;
    padding: 8rpx;
  }

  &__icon {
    font-size: 80rpx;
    margin-bottom: 20rpx;
  }

  &__title {
    display: block;
    font-size: 36rpx;
    font-weight: 700;
    color: #333;
    margin-bottom: 16rpx;
  }

  &__desc {
    display: block;
    font-size: 26rpx;
    color: #666;
    margin-bottom: 40rpx;
    line-height: 1.6;
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: 20rpx;
  }

  &__btn {
    width: 100%;
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    font-size: 30rpx;
    font-weight: 600;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;

    &--primary {
      background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
      color: #fff;
    }

    &--secondary {
      background: #F3E8FF;
      color: #8B5CF6;
    }
  }

  &__tip {
    display: block;
    font-size: 22rpx;
    color: #999;
    margin-top: 20rpx;
  }
}
</style>
