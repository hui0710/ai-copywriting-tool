import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { FavoriteItem } from '@/types'
import { getFavorites, setFavorites, generateId } from '@/utils/storage'

export const useFavoritesStore = defineStore('favorites', () => {
  const list = ref<FavoriteItem[]>(getFavorites())

  /** 按时间倒序 */
  const sorted = computed(() =>
    [...list.value].sort((a, b) => b.createdAt - a.createdAt)
  )

  /** 按场景分组 */
  const grouped = computed(() => {
    const map: Record<string, FavoriteItem[]> = {}
    for (const item of sorted.value) {
      if (!map[item.sceneId]) {
        map[item.sceneId] = []
      }
      map[item.sceneId].push(item)
    }
    return map
  })

  /** 检查是否已收藏 */
  function isFavorited(text: string): boolean {
    return list.value.some(item => item.text === text)
  }

  /** 添加收藏 */
  function add(item: Omit<FavoriteItem, 'id' | 'createdAt'>) {
    if (isFavorited(item.text)) {
      uni.showToast({ title: '已收藏过啦', icon: 'none' })
      return false
    }
    const newItem: FavoriteItem = {
      ...item,
      id: generateId(),
      createdAt: Date.now()
    }
    list.value.push(newItem)
    save()
    uni.showToast({ title: '收藏成功', icon: 'success' })
    return true
  }

  /** 取消收藏 */
  function remove(id: string) {
    list.value = list.value.filter(item => item.id !== id)
    save()
    uni.showToast({ title: '已取消收藏', icon: 'none' })
  }

  /** 通过文本取消收藏 */
  function removeByText(text: string) {
    list.value = list.value.filter(item => item.text !== text)
    save()
  }

  /** 清空收藏 */
  function clear() {
    list.value = []
    save()
  }

  function save() {
    setFavorites(list.value)
  }

  const count = computed(() => list.value.length)

  return {
    list,
    sorted,
    grouped,
    count,
    isFavorited,
    add,
    remove,
    removeByText,
    clear
  }
})
