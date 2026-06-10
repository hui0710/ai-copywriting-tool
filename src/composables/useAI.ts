import { ref } from 'vue'
import type { Scene, CopyItem, ChatMessage } from '@/types'
import { chatCompletionStream, isApiKeyConfigured } from '@/services/api'
import { generateId } from '@/utils/storage'

/** 解析AI输出为结构化结果 */
function parseResults(text: string): CopyItem[] {
  const items: CopyItem[] = []
  const lines = text.split('\n').filter(l => l.trim())

  // 尝试匹配带标签的格式：【风格】内容
  const tagPattern = /^【(.+?)】\s*(.+)/
  // 尝试匹配带数字序号的格式：1. 内容 或 1️⃣ 内容
  const numPattern = /^(?:\d+[.、．]\s*|[\d①②③④⑤⑥⑦⑧⑨⑩]+️?⃣?\s*)(.+)/
  // 尝试匹配带emoji序号：1️⃣ 内容
  const emojiNumPattern = /^[\d]+️⃣\s*(.+)/

  let matched = false

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) continue

    // 跳过分隔线和标题行
    if (trimmed.startsWith('---') || trimmed.startsWith('📅')) continue

    const tagMatch = trimmed.match(tagPattern)
    if (tagMatch) {
      items.push({
        id: generateId(),
        text: tagMatch[2].trim(),
        style: tagMatch[1]
      })
      matched = true
      continue
    }

    const emojiMatch = trimmed.match(emojiNumPattern)
    if (emojiMatch) {
      items.push({
        id: generateId(),
        text: emojiMatch[1].trim()
      })
      matched = true
      continue
    }

    const numMatch = trimmed.match(numPattern)
    if (numMatch) {
      items.push({
        id: generateId(),
        text: numMatch[1].trim()
      })
      matched = true
      continue
    }
  }

  // 如果没有匹配到结构化格式，按段落分割
  if (!matched && text.trim()) {
    const paragraphs = text.split(/\n\n+/).filter(p => p.trim())
    if (paragraphs.length > 1) {
      paragraphs.forEach(p => {
        const clean = p.replace(/^(?:\d+[.、]\s*|[-*]\s*)/, '').trim()
        if (clean) {
          items.push({ id: generateId(), text: clean })
        }
      })
    } else {
      items.push({ id: generateId(), text: text.trim() })
    }
  }

  return items
}

/** 构建用户提示词 */
function buildUserPrompt(scene: Scene, inputs: Record<string, string>): string {
  let prompt = scene.userPromptTemplate
  // 替换必填字段
  for (const field of scene.fields) {
    const value = inputs[field.key] || ''
    const requiredPlaceholder = `{${field.key}}`
    prompt = prompt.replace(new RegExp(requiredPlaceholder.replace(/[{}]/g, '\\$&'), 'g'), value)
  }
  // 替换可选字段（带?标记的条件模板）
  const optionalPattern = /\{(\w+)\?([^}]+)\}/g
  prompt = prompt.replace(optionalPattern, (_, key, template) => {
    const value = inputs[key]
    if (value) {
      return template.replace(new RegExp(`\\{${key}\\}`, 'g'), value)
    }
    return ''
  })
  return prompt
}

export function useAI() {
  const isLoading = ref(false)
  const streamingText = ref('')
  const results = ref<CopyItem[]>([])
  const error = ref('')
  let abortFn: (() => void) | null = null

  /** 执行AI生成 */
  async function generate(scene: Scene, inputs: Record<string, string>) {
    isLoading.value = true
    streamingText.value = ''
    results.value = []
    error.value = ''

    // 检查 API Key 是否已配置
    if (!isApiKeyConfigured()) {
      error.value = '请先配置API Key'
      isLoading.value = false
      uni.showModal({
        title: '提示',
        content: '请先在「我的」页面配置 DeepSeek API Key 后再使用',
        showCancel: false
      })
      return []
    }

    const userPrompt = buildUserPrompt(scene, inputs)

    const messages: ChatMessage[] = [
      { role: 'system', content: scene.systemPrompt },
      { role: 'user', content: userPrompt }
    ]

    return new Promise<CopyItem[]>((resolve) => {
      abortFn = chatCompletionStream(
        messages,
        // onChunk
        (chunk) => {
          streamingText.value += chunk
        },
        // onDone
        (fullText) => {
          const parsed = parseResults(fullText)
          results.value = parsed
          isLoading.value = false
          resolve(parsed)
        },
        // onError
        (err) => {
          error.value = err.message || '生成失败，请重试'
          isLoading.value = false
          resolve([])
        }
      )
    })
  }

  /** 停止生成 */
  function stopGenerate() {
    if (abortFn) {
      abortFn()
      abortFn = null
    }
    isLoading.value = false
  }

  return {
    isLoading,
    streamingText,
    results,
    error,
    generate,
    stopGenerate
  }
}
