/** 表单字段类型 */
export type FieldType = 'input' | 'textarea' | 'select' | 'radio'

/** 表单字段定义 */
export interface FormField {
  key: string
  label: string
  type: FieldType
  placeholder: string
  required: boolean
  options?: { label: string; value: string }[]
  maxLength?: number
  rows?: number
}

/** 场景定义 */
export interface Scene {
  id: string
  name: string
  icon: string
  description: string
  color: string
  gradient: string
  fields: FormField[]
  systemPrompt: string
  userPromptTemplate: string
}

/** 生成结果条目 */
export interface CopyItem {
  id: string
  text: string
  style?: string
}

/** 生成记录 */
export interface GenerateRecord {
  id: string
  sceneId: string
  sceneName: string
  inputs: Record<string, string>
  results: CopyItem[]
  createdAt: number
}

/** 收藏条目 */
export interface FavoriteItem {
  id: string
  text: string
  sceneId: string
  sceneName: string
  style?: string
  createdAt: number
}

/** 用户配额信息 */
export interface QuotaInfo {
  remaining: number
  totalFree: number
  adEarned: number
  shareEarned: number
  lastResetDate: string
}

/** AI 请求消息 */
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

/** AI 请求参数 */
export interface AIRequestParams {
  messages: ChatMessage[]
  stream?: boolean
  temperature?: number
  max_tokens?: number
}

/** DeepSeek API 响应 */
export interface AIResponse {
  id: string
  choices: {
    index: number
    message?: {
      role: string
      content: string
    }
    delta?: {
      role?: string
      content?: string
    }
    finish_reason: string | null
  }[]
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

/** 设置项 */
export interface AppSettings {
  theme: 'light' | 'dark'
  autoCopy: boolean
}
