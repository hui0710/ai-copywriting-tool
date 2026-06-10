import { ref, computed } from 'vue'
import type { QuotaInfo } from '@/types'
import { getQuotaInfo, setQuotaInfo, getToday } from '@/utils/storage'

const MAX_SHARE_EARN_PER_DAY = 2

export function useQuota() {
  const quota = ref<QuotaInfo>(getQuotaInfo())

  /** 检查并重置每日配额 */
  function checkAndReset() {
    const today = getToday()
    if (quota.value.lastResetDate !== today) {
      quota.value = {
        remaining: 10,
        totalFree: 10,
        adEarned: 0,
        shareEarned: 0,
        lastResetDate: today
      }
      save()
    }
  }

  const remaining = computed(() => {
    checkAndReset()
    return quota.value.remaining
  })

  const isExhausted = computed(() => remaining.value <= 0)

  const canShareEarn = computed(() => quota.value.shareEarned < MAX_SHARE_EARN_PER_DAY)

  function save() {
    setQuotaInfo(quota.value)
  }

  /** 消耗一次 */
  function consume(): boolean {
    checkAndReset()
    if (quota.value.remaining > 0) {
      quota.value.remaining--
      save()
      return true
    }
    return false
  }

  /** 看广告获得次数 */
  function addByAd(count: number = 1) {
    checkAndReset()
    quota.value.remaining += count
    quota.value.adEarned += count
    save()
  }

  /** 分享获得次数 */
  function addByShare(count: number = 1): boolean {
    checkAndReset()
    if (quota.value.shareEarned >= MAX_SHARE_EARN_PER_DAY) {
      return false
    }
    quota.value.remaining += count
    quota.value.shareEarned += count
    save()
    return true
  }

  return {
    quota,
    remaining,
    isExhausted,
    canShareEarn,
    consume,
    addByAd,
    addByShare,
    checkAndReset
  }
}
