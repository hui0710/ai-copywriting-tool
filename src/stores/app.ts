import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { GenerateRecord, AppSettings } from '@/types'
import { getHistory, setHistory, getSettings, setSettings } from '@/utils/storage'

export const useAppStore = defineStore('app', () => {
  const history = ref<GenerateRecord[]>(getHistory())
  const settings = ref<AppSettings>(getSettings())
  const isMember = ref(false) // 会员状态（预留）

  /** 添加生成记录 */
  function addRecord(record: GenerateRecord) {
    history.value.unshift(record)
    // 最多保留100条
    if (history.value.length > 100) {
      history.value = history.value.slice(0, 100)
    }
    setHistory(history.value)
  }

  /** 清空历史 */
  function clearHistory() {
    history.value = []
    setHistory([])
  }

  /** 更新设置 */
  function updateSettings(partial: Partial<AppSettings>) {
    settings.value = { ...settings.value, ...partial }
    setSettings(settings.value)
  }

  /** 设置会员状态 */
  function setMember(status: boolean) {
    isMember.value = status
  }

  return {
    history,
    settings,
    isMember,
    addRecord,
    clearHistory,
    updateSettings,
    setMember
  }
})
