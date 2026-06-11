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

    <!-- API Key 配置区 -->
    <view class="api-key-section">
      <view class="api-key-header" @click="showApiKeyInput = !showApiKeyInput">
        <text class="api-key-header__icon">🔑</text>
        <text class="api-key-header__text">API Key 配置</text>
        <view class="api-key-header__status">
          <text v-if="hasApiKey" class="api-key-header__tag api-key-header__tag--active">已配置</text>
          <text v-else class="api-key-header__tag api-key-header__tag--inactive">未配置</text>
        </view>
        <text class="api-key-header__arrow" :class="{ 'api-key-header__arrow--open': showApiKeyInput }">›</text>
      </view>
      <view class="api-key-body" v-if="showApiKeyInput">
        <text class="api-key-body__hint">请输入 DeepSeek API Key（从 platform.deepseek.com 获取）</text>
        <view class="api-key-body__input-wrap">
          <input
            class="api-key-body__input"
            v-model="apiKeyInput"
            :type="showApiKey ? 'text' : 'password'"
            placeholder="sk-xxxxxxxxxxxxxxxx"
            :maxlength="100"
          />
          <text class="api-key-body__toggle" @click="showApiKey = !showApiKey">
            {{ showApiKey ? '🙈' : '👁️' }}
          </text>
        </view>
        <view class="api-key-body__actions">
          <button class="api-key-body__btn api-key-body__btn--save" @click="handleSaveApiKey">
            保存
          </button>
          <button class="api-key-body__btn api-key-body__btn--clear" @click="handleClearApiKey" v-if="hasApiKey">
            清除
          </button>
        </view>
      </view>
    </view>

    <!-- 功能列表 -->
    <view class="menu-list">
      <view class="menu-item" @click="goFavorites">
        <text class="menu-item__icon">❤️</text>
        <text class="menu-item__text">我的收藏</text>
        <text class="menu-item__arrow">›</text>
      </view>
      <!-- #ifdef MP-WEIXIN -->
      <view class="menu-item" @click="showQuotaTip">
        <text class="menu-item__icon">⚡</text>
        <text class="menu-item__text">获取次数</text>
        <text class="menu-item__arrow">›</text>
      </view>
      <!-- #endif -->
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
      <button class="menu-item feedback-btn" open-type="feedback">
        <text class="menu-item__icon">💬</text>
        <text class="menu-item__text">意见反馈</text>
        <text class="menu-item__arrow">›</text>
      </button>
    </view>

    <!-- 更多好玩工具 -->
    <view class="recommend-section">
      <text class="recommend-title">更多好玩工具</text>
      <scroll-view scroll-x class="recommend-list">
        <view class="recommend-card" v-for="item in recommendApps" :key="item.appId" @click="navigateToApp(item)">
          <text class="recommend-card__icon">{{ item.icon }}</text>
          <text class="recommend-card__name">{{ item.name }}</text>
          <text class="recommend-card__desc">{{ item.desc }}</text>
        </view>
      </scroll-view>
    </view>

    <!-- 版本信息 -->
    <view class="version">
      <text class="version__text">AI文案生成助手 v1.0.0</text>
      <text class="version__disclaimer">AI生成内容仅供参考，请自行判断后使用。本工具不对生成内容的准确性负责。</text>
    </view>

    <!-- #ifdef MP-WEIXIN -->
    <!-- 广告弹窗 -->
    <AdReward v-model:visible="showAdDialog" @rewarded="onRewarded" />
    <!-- #endif -->
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import AdReward from '@/components/AdReward.vue'
import { useAppStore } from '@/stores/app'
import { useFavoritesStore } from '@/stores/favorites'
import { useQuota } from '@/composables/useQuota'
import { getApiKey, setApiKey } from '@/utils/storage'
import { isApiKeyConfigured } from '@/services/api'

const appStore = useAppStore()
const favStore = useFavoritesStore()
const { remaining } = useQuota()
const showAdDialog = ref(false)

// API Key 相关
const showApiKeyInput = ref(false)
const showApiKey = ref(false)
const apiKeyInput = ref('')
const hasApiKey = ref(false)

onShow(() => {
  // 每次显示页面时刷新 API Key 状态
  hasApiKey.value = isApiKeyConfigured()
  const storedKey = getApiKey()
  if (storedKey) {
    // 显示脱敏的 key
    apiKeyInput.value = storedKey.slice(0, 6) + '****' + storedKey.slice(-4)
  } else {
    apiKeyInput.value = ''
  }
})

function handleSaveApiKey() {
  const key = apiKeyInput.value.trim()
  if (!key) {
    uni.showToast({ title: '请输入 API Key', icon: 'none' })
    return
  }
  if (key.includes('****')) {
    // 脱敏显示的key，说明没有修改
    uni.showToast({ title: 'API Key 未修改', icon: 'none' })
    return
  }
  if (!key.startsWith('sk-')) {
    uni.showModal({
      title: '格式提示',
      content: 'DeepSeek API Key 通常以 sk- 开头，请确认是否输入正确',
      success: (res) => {
        if (res.confirm) {
          doSaveApiKey(key)
        }
      }
    })
    return
  }
  doSaveApiKey(key)
}

function doSaveApiKey(key: string) {
  setApiKey(key)
  hasApiKey.value = true
  apiKeyInput.value = key.slice(0, 6) + '****' + key.slice(-4)
  uni.showToast({ title: 'API Key 保存成功', icon: 'success' })
}

function handleClearApiKey() {
  uni.showModal({
    title: '确认清除',
    content: '将清除已保存的 API Key，清除后无法使用AI生成功能',
    success: (res) => {
      if (res.confirm) {
        setApiKey('')
        hasApiKey.value = false
        apiKeyInput.value = ''
        uni.showToast({ title: '已清除', icon: 'success' })
      }
    }
  })
}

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

/** 互推推荐数据 */
const recommendApps = [
  {
    appId: 'wx_placeholder_cutout',
    name: '抠图工具',
    desc: '一键去除照片背景',
    icon: '✂️',
    path: 'pages/index/index'
  },
  {
    appId: 'wx_placeholder_idiom',
    name: '成语答题',
    desc: '每天学成语，涨知识',
    icon: '📖',
    path: 'pages/index/index'
  }
]

/** 跳转其他小程序 */
function navigateToApp(item: typeof recommendApps[0]) {
  // #ifdef MP-WEIXIN
  uni.navigateToMiniProgram({
    appId: item.appId,
    path: item.path,
    fail: () => {
      uni.showToast({ title: '暂未上线，敬请期待', icon: 'none' })
    }
  })
  // #endif
  // #ifndef MP-WEIXIN
  uni.showToast({ title: '仅支持微信小程序', icon: 'none' })
  // #endif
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

// API Key 配置区
.api-key-section {
  margin: 0 32rpx 24rpx;
  background: #fff;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 16rpx rgba(139, 92, 246, 0.06);
}

.api-key-header {
  display: flex;
  align-items: center;
  padding: 32rpx 28rpx;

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
    font-weight: 600;
  }

  &__status {
    margin-right: 12rpx;
  }

  &__tag {
    font-size: 20rpx;
    padding: 4rpx 16rpx;
    border-radius: 16rpx;
    font-weight: 500;

    &--active {
      color: #059669;
      background: #D1FAE5;
    }

    &--inactive {
      color: #DC2626;
      background: #FEE2E2;
    }
  }

  &__arrow {
    font-size: 32rpx;
    color: #ccc;
    transition: transform 0.2s;

    &--open {
      transform: rotate(90deg);
    }
  }
}

.api-key-body {
  padding: 0 28rpx 28rpx;
  border-top: 1rpx solid #f5f0ff;

  &__hint {
    display: block;
    font-size: 22rpx;
    color: #999;
    margin: 20rpx 0 16rpx;
    line-height: 1.5;
  }

  &__input-wrap {
    display: flex;
    align-items: center;
    background: #F9FAFB;
    border: 2rpx solid #E5E7EB;
    border-radius: 16rpx;
    padding: 0 20rpx;
    height: 80rpx;
  }

  &__input {
    flex: 1;
    font-size: 26rpx;
    color: #333;
    height: 80rpx;
  }

  &__toggle {
    font-size: 32rpx;
    padding: 0 8rpx;
  }

  &__actions {
    display: flex;
    gap: 16rpx;
    margin-top: 20rpx;
  }

  &__btn {
    flex: 1;
    height: 72rpx;
    line-height: 72rpx;
    font-size: 26rpx;
    font-weight: 600;
    border-radius: 36rpx;
    border: none;
    text-align: center;

    &--save {
      background: linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%);
      color: #fff;
    }

    &--clear {
      background: #F3F4F6;
      color: #6B7280;
    }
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

.feedback-btn {
  all: unset;
  display: flex;
  align-items: center;
  padding: 32rpx 28rpx;
  border-bottom: 1rpx solid #f5f0ff;
  width: 100%;
  line-height: normal;
  margin: 0;
  font-size: inherit;
  text-align: left;
  background: transparent;
  position: relative;

  &::after {
    display: none;
  }

  &:active {
    background: #FAF5FF;
  }
}

.recommend-section {
  margin: 0 32rpx 24rpx;
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx;
  box-shadow: 0 4rpx 16rpx rgba(139, 92, 246, 0.06);
}

.recommend-title {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  color: #6b7280;
  margin-bottom: 16rpx;
}

.recommend-list {
  white-space: nowrap;
}

.recommend-card {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  width: 200rpx;
  padding: 20rpx;
  margin-right: 16rpx;
  background: #FAF5FF;
  border-radius: 16rpx;
  transition: all 0.2s;

  &:active {
    transform: scale(0.97);
  }

  &__icon {
    font-size: 56rpx;
    margin-bottom: 8rpx;
  }

  &__name {
    font-size: 28rpx;
    font-weight: 600;
    color: #333;
    margin-bottom: 4rpx;
  }

  &__desc {
    font-size: 22rpx;
    color: #999;
    white-space: normal;
    text-align: center;
  }
}

.version {
  text-align: center;
  padding: 48rpx 32rpx;

  &__text {
    font-size: 22rpx;
    color: #bbb;
  }

  &__disclaimer {
    display: block;
    font-size: 20rpx;
    color: #ccc;
    margin-top: 12rpx;
    line-height: 1.6;
    text-align: center;
    padding: 0 32rpx;
  }
}
</style>
