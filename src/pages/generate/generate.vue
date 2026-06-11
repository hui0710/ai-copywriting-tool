<template>
  <view class="page">
    <!-- 场景头部 -->
    <view class="scene-header" :style="{ background: scene?.gradient }">
      <text class="scene-header__icon">{{ scene?.icon }}</text>
      <text class="scene-header__name">{{ scene?.name }}</text>
      <text class="scene-header__desc">{{ scene?.description }}</text>
    </view>

    <!-- 表单区域 -->
    <view class="form" v-if="scene">
      <view class="form__field" v-for="field in scene.fields" :key="field.key">
        <view class="form__label">
          <text>{{ field.label }}</text>
          <text v-if="field.required" class="form__required">*</text>
        </view>

        <!-- 文本输入 -->
        <textarea
          v-if="field.type === 'textarea'"
          class="form__textarea"
          v-model="formData[field.key]"
          :placeholder="field.placeholder"
          :maxlength="field.maxLength || 500"
          :auto-height="false"
          :style="{ minHeight: (field.rows || 3) * 80 + 'rpx' }"
        />

        <!-- 单行输入 -->
        <input
          v-else-if="field.type === 'input'"
          class="form__input"
          v-model="formData[field.key]"
          :placeholder="field.placeholder"
          :maxlength="field.maxLength || 100"
        />

        <!-- 下拉选择 -->
        <picker
          v-else-if="field.type === 'select'"
          :range="field.options?.map(o => o.label) || []"
          @change="(e: any) => onSelectChange(field.key, field.options!, e)"
        >
          <view class="form__select">
            <text :class="{ 'form__select--placeholder': !formData[field.key] }">
              {{ getSelectedLabel(field) }}
            </text>
            <text class="form__select-arrow">▾</text>
          </view>
        </picker>

        <!-- 单选 -->
        <view v-else-if="field.type === 'radio'" class="form__radio-group">
          <view
            v-for="opt in field.options"
            :key="opt.value"
            class="form__radio"
            :class="{ 'form__radio--active': formData[field.key] === opt.value }"
            @click="formData[field.key] = opt.value"
          >
            <text>{{ opt.label }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部操作区 -->
    <view class="bottom-action">
      <button
        class="btn-generate"
        :class="{ 'btn-generate--loading': isLoading }"
        :disabled="isLoading"
        @click="handleGenerate"
      >
        <text v-if="!isLoading">✨ 一键生成</text>
        <text v-else>🔄 正在生成中...</text>
      </button>
    </view>

    <!-- 流式输出预览 -->
    <view class="stream-preview" v-if="isLoading && streamingText">
      <view class="stream-preview__header">
        <text class="stream-preview__title">📝 生成中...</text>
      </view>
      <TypeWriter :text="streamingText" :speed="20" />
    </view>

    <!-- #ifdef MP-WEIXIN -->
    <!-- 广告弹窗 -->
    <AdReward v-model:visible="showAdDialog" @rewarded="onRewarded" />
    <!-- #endif -->
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import TypeWriter from '@/components/TypeWriter.vue'
import AdReward from '@/components/AdReward.vue'
import { useScenes } from '@/composables/useScenes'
import { useAI } from '@/composables/useAI'
import { useQuota } from '@/composables/useQuota'
import { useAppStore } from '@/stores/app'
import type { Scene, FormField, GenerateRecord } from '@/types'
import { generateId } from '@/utils/storage'

const { getScene } = useScenes()
const { isLoading, streamingText, results, error, generate } = useAI()
const { remaining, isExhausted, consume } = useQuota()
const appStore = useAppStore()

const scene = ref<Scene | undefined>()
const formData = reactive<Record<string, string>>({})
const showAdDialog = ref(false)

onLoad((options) => {
  if (options?.sceneId) {
    scene.value = getScene(options.sceneId)
    if (scene.value) {
      uni.setNavigationBarTitle({ title: scene.value.name })
      // 初始化表单默认值
      for (const field of scene.value.fields) {
        if (field.type === 'radio' && field.options?.length) {
          formData[field.key] = field.options[0].value
        } else {
          formData[field.key] = ''
        }
      }
    }
  }
})

function getSelectedLabel(field: FormField): string {
  const val = formData[field.key]
  if (!val) return field.placeholder
  const opt = field.options?.find(o => o.value === val)
  return opt?.label || val
}

function onSelectChange(key: string, options: { label: string; value: string }[], e: any) {
  const index = e.detail.value
  formData[key] = options[index].value
}

/** 验证表单 */
function validate(): boolean {
  if (!scene.value) return false
  for (const field of scene.value.fields) {
    if (field.required && !formData[field.key]?.trim()) {
      uni.showToast({ title: `请填写${field.label}`, icon: 'none' })
      return false
    }
  }
  return true
}

/** 处理生成 */
async function handleGenerate() {
  if (!scene.value || !validate()) return

  // 检查次数
  if (isExhausted.value) {
    // #ifdef MP-WEIXIN
    showAdDialog.value = true
    // #endif
    // #ifdef H5
    uni.showModal({
      title: '次数已用完',
      content: '今日次数已用完，明天再来吧！',
      showCancel: false
    })
    // #endif
    return
  }

  // 消耗次数
  consume()

  // 执行AI生成
  const result = await generate(scene.value, { ...formData })

  if (result.length > 0) {
    // 保存历史记录
    const record: GenerateRecord = {
      id: generateId(),
      sceneId: scene.value.id,
      sceneName: scene.value.name,
      inputs: { ...formData },
      results: result,
      createdAt: Date.now()
    }
    appStore.addRecord(record)

    // 跳转结果页
    uni.navigateTo({
      url: `/pages/result/result?recordId=${record.id}`
    })
  } else if (error.value) {
    uni.showToast({ title: error.value, icon: 'none', duration: 3000 })
  }
}

function onRewarded() {
  // 获得次数后可以继续生成
  uni.showToast({ title: '次数已增加，请重新点击生成', icon: 'none' })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #FAF5FF;
  padding-bottom: 200rpx;
}

.scene-header {
  padding: 48rpx 32rpx;
  color: #fff;
  text-align: center;

  &__icon {
    font-size: 72rpx;
    display: block;
    margin-bottom: 12rpx;
  }

  &__name {
    display: block;
    font-size: 36rpx;
    font-weight: 700;
    margin-bottom: 8rpx;
  }

  &__desc {
    display: block;
    font-size: 24rpx;
    opacity: 0.85;
  }
}

.form {
  padding: 32rpx;

  &__field {
    margin-bottom: 32rpx;
  }

  &__label {
    font-size: 28rpx;
    font-weight: 600;
    color: #333;
    margin-bottom: 12rpx;
    display: flex;
    align-items: center;
    gap: 4rpx;
  }

  &__required {
    color: #EF4444;
  }

  &__textarea {
    width: 100%;
    background: #fff;
    border: 2rpx solid #E5E7EB;
    border-radius: 16rpx;
    padding: 24rpx;
    font-size: 28rpx;
    color: #333;
    line-height: 1.6;
    box-sizing: border-box;

    &:focus {
      border-color: #8B5CF6;
    }
  }

  &__input {
    width: 100%;
    height: 88rpx;
    background: #fff;
    border: 2rpx solid #E5E7EB;
    border-radius: 16rpx;
    padding: 0 24rpx;
    font-size: 28rpx;
    color: #333;
    box-sizing: border-box;

    &:focus {
      border-color: #8B5CF6;
    }
  }

  &__select {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 88rpx;
    background: #fff;
    border: 2rpx solid #E5E7EB;
    border-radius: 16rpx;
    padding: 0 24rpx;
    font-size: 28rpx;
    color: #333;

    &--placeholder {
      color: #9CA3AF;
    }
  }

  &__select-arrow {
    color: #9CA3AF;
    font-size: 28rpx;
  }

  &__radio-group {
    display: flex;
    flex-wrap: wrap;
    gap: 16rpx;
  }

  &__radio {
    padding: 16rpx 32rpx;
    border: 2rpx solid #E5E7EB;
    border-radius: 40rpx;
    font-size: 26rpx;
    color: #666;
    background: #fff;
    transition: all 0.2s;

    &--active {
      background: #8B5CF6;
      color: #fff;
      border-color: #8B5CF6;
    }
  }
}

.bottom-action {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24rpx 32rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.btn-generate {
  width: 100%;
  height: 96rpx;
  line-height: 96rpx;
  background: linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%);
  color: #fff;
  font-size: 32rpx;
  font-weight: 700;
  border-radius: 48rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(139, 92, 246, 0.3);

  &--loading {
    opacity: 0.7;
  }

  &:active {
    transform: scale(0.98);
  }
}

.stream-preview {
  margin: 0 32rpx;
  padding: 28rpx;
  background: #fff;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(139, 92, 246, 0.06);

  &__header {
    margin-bottom: 16rpx;
  }

  &__title {
    font-size: 26rpx;
    font-weight: 600;
    color: #8B5CF6;
  }
}
</style>
