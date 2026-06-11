<template>
  <view class="quota-bar">
    <view class="quota-bar__left">
      <text class="quota-bar__icon">⚡</text>
      <text class="quota-bar__text">今日剩余</text>
      <text class="quota-bar__count" :class="{ 'quota-bar__count--warn': remaining <= 1 }">
        {{ remaining }}
      </text>
      <text class="quota-bar__text">次</text>
    </view>
    <!-- #ifdef MP-WEIXIN -->
    <view v-if="remaining <= 1" class="quota-bar__right" @click="$emit('recharge')">
      <text class="quota-bar__recharge">获取更多次数 →</text>
    </view>
    <!-- #endif -->
    <!-- #ifdef H5 -->
    <view v-if="remaining <= 1" class="quota-bar__right">
      <text class="quota-bar__recharge" style="color: #EF4444;">今日次数即将用完</text>
    </view>
    <!-- #endif -->
  </view>
</template>

<script setup lang="ts">
defineProps<{
  remaining: number
}>()

defineEmits<{
  (e: 'recharge'): void
}>()
</script>

<style lang="scss" scoped>
.quota-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #F3E8FF 0%, #EDE9FE 100%);
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  margin: 0 32rpx 20rpx;

  &__left {
    display: flex;
    align-items: center;
    gap: 8rpx;
  }

  &__icon {
    font-size: 32rpx;
  }

  &__text {
    font-size: 26rpx;
    color: #6B7280;
  }

  &__count {
    font-size: 34rpx;
    font-weight: 800;
    color: #8B5CF6;

    &--warn {
      color: #EF4444;
    }
  }

  &__recharge {
    font-size: 24rpx;
    color: #8B5CF6;
    font-weight: 600;
    padding: 8rpx 20rpx;
    background: #fff;
    border-radius: 24rpx;
  }
}
</style>
