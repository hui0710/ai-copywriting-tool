import type { QuotaInfo, FavoriteItem, GenerateRecord, AppSettings } from '@/types'

const PREFIX = 'ai_copy_'

/** 获取存储key */
function getKey(key: string): string {
  return `${PREFIX}${key}`
}

/** 同步获取 */
export function getStorage<T>(key: string, defaultValue: T): T {
  try {
    const value = uni.getStorageSync(getKey(key))
    if (value === '' || value === null || value === undefined) {
      return defaultValue
    }
    return value as T
  } catch {
    return defaultValue
  }
}

/** 同步设置 */
export function setStorage<T>(key: string, value: T): void {
  try {
    uni.setStorageSync(getKey(key), value)
  } catch (e) {
    console.error('setStorage error:', e)
  }
}

/** 移除 */
export function removeStorage(key: string): void {
  try {
    uni.removeStorageSync(getKey(key))
  } catch (e) {
    console.error('removeStorage error:', e)
  }
}

// ========== 配额相关 ==========
export function getQuotaInfo(): QuotaInfo {
  return getStorage<QuotaInfo>('quota', {
    remaining: 10,
    totalFree: 10,
    adEarned: 0,
    shareEarned: 0,
    lastResetDate: getToday()
  })
}

export function setQuotaInfo(info: QuotaInfo): void {
  setStorage('quota', info)
}

// ========== 收藏相关 ==========
export function getFavorites(): FavoriteItem[] {
  return getStorage<FavoriteItem[]>('favorites', [])
}

export function setFavorites(list: FavoriteItem[]): void {
  setStorage('favorites', list)
}

// ========== 生成历史 ==========
export function getHistory(): GenerateRecord[] {
  return getStorage<GenerateRecord[]>('history', [])
}

export function setHistory(list: GenerateRecord[]): void {
  setStorage('history', list)
}

// ========== 设置 ==========
export function getSettings(): AppSettings {
  return getStorage<AppSettings>('settings', {
    theme: 'light',
    autoCopy: false
  })
}

export function setSettings(settings: AppSettings): void {
  setStorage('settings', settings)
}

// ========== API Key ==========
export function getApiKey(): string {
  return getStorage<string>('api_key', '')
}

export function setApiKey(key: string): void {
  setStorage('api_key', key)
}

// ========== 工具函数 ==========
export function getToday(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}
