import { scenes, getSceneById } from '@/config/scenes'
import type { Scene } from '@/types'

export function useScenes() {
  return {
    /** 所有场景列表 */
    scenes,
    /** 根据id获取场景 */
    getScene: (id: string): Scene | undefined => getSceneById(id)
  }
}
