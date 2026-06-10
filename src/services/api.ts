import type { ChatMessage, AIResponse } from '@/types'
import { getApiKey } from '@/utils/storage'

/** DeepSeek API 配置 */
const API_BASE = 'https://api.deepseek.com/v1/chat/completions'
const MODEL = 'deepseek-chat'

/** 获取 API Key：优先 localStorage，其次环境变量 */
function resolveApiKey(): string {
  // 1. 优先从 localStorage 读取（用户在设置页输入的）
  const storedKey = getApiKey()
  if (storedKey) return storedKey

  // 2. 其次从环境变量读取（H5端 .env 文件配置）
  // @ts-ignore - uni-app 小程序端不存在 import.meta.env
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_DEEPSEEK_API_KEY) {
    const envKey = import.meta.env.VITE_DEEPSEEK_API_KEY
    // 过滤掉占位符
    if (envKey && envKey !== 'sk-your-deepseek-api-key-here') {
      return envKey
    }
  }

  return ''
}

/** 检查 API Key 是否已配置 */
export function isApiKeyConfigured(): boolean {
  return resolveApiKey() !== ''
}

/** 构建 Authorization header */
function buildAuthHeader(): Record<string, string> {
  const apiKey = resolveApiKey()
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`
  }
}

/** 处理 API 错误，返回用户友好的错误信息 */
function handleApiError(statusCode: number): string {
  switch (statusCode) {
    case 401:
      return 'API Key无效或未配置，请检查设置'
    case 402:
      return 'API余额不足，请充值后重试'
    case 429:
      return '请求过于频繁，请稍后再试'
    case 500:
    case 502:
    case 503:
      return 'AI服务暂时不可用，请稍后再试'
    default:
      return `请求失败（${statusCode}），请稍后重试`
  }
}

/** 非流式请求 */
export async function chatCompletion(
  messages: ChatMessage[],
  options?: { temperature?: number; max_tokens?: number }
): Promise<string> {
  const apiKey = resolveApiKey()
  if (!apiKey) {
    throw new Error('请先配置API Key')
  }

  try {
    const res = await new Promise<AIResponse>((resolve, reject) => {
      uni.request({
        url: API_BASE,
        method: 'POST',
        header: buildAuthHeader(),
        data: {
          model: MODEL,
          messages,
          temperature: options?.temperature ?? 0.8,
          max_tokens: options?.max_tokens ?? 2000,
          stream: false
        },
        success: (response) => {
          if (response.statusCode === 200) {
            resolve(response.data as AIResponse)
          } else {
            reject(new Error(handleApiError(response.statusCode)))
          }
        },
        fail: (err) => {
          reject(new Error(err.errMsg || '网络请求失败'))
        }
      })
    })

    return res.choices?.[0]?.message?.content || ''
  } catch (e: any) {
    console.error('chatCompletion error:', e)
    throw e
  }
}

/** 流式请求 - 通过 uni.request 分块读取（兼容H5和小程序） */
export function chatCompletionStream(
  messages: ChatMessage[],
  onChunk: (text: string) => void,
  onDone: (fullText: string) => void,
  onError: (error: Error) => void,
  options?: { temperature?: number; max_tokens?: number }
): () => void {
  // 先检查 API Key
  const apiKey = resolveApiKey()
  if (!apiKey) {
    onError(new Error('请先配置API Key'))
    return () => {}
  }

  let aborted = false
  let fullText = ''

  const abort = () => {
    aborted = true
  }

  // #ifdef H5
  // H5端使用原生fetch实现真正的流式输出
  ;(async () => {
    try {
      const response = await fetch(API_BASE, {
        method: 'POST',
        headers: buildAuthHeader(),
        body: JSON.stringify({
          model: MODEL,
          messages,
          temperature: options?.temperature ?? 0.8,
          max_tokens: options?.max_tokens ?? 2000,
          stream: true
        })
      })

      if (!response.ok) {
        throw new Error(handleApiError(response.status))
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error('无法读取响应流')

      const decoder = new TextDecoder()

      while (true) {
        if (aborted) {
          reader.cancel()
          break
        }

        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n').filter(line => line.trim() !== '')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') continue

            try {
              const parsed: AIResponse = JSON.parse(data)
              const content = parsed.choices?.[0]?.delta?.content
              if (content) {
                fullText += content
                onChunk(content)
              }
            } catch {
              // 忽略解析错误
            }
          }
        }
      }

      if (!aborted) {
        onDone(fullText)
      }
    } catch (e: any) {
      if (!aborted) {
        onError(e instanceof Error ? e : new Error(String(e)))
      }
    }
  })()
  // #endif

  // #ifdef MP-WEIXIN
  // 小程序端：使用requestTask + onChunkReceived 模拟流式
  const task = uni.request({
    url: API_BASE,
    method: 'POST',
    enableChunkedTransfer: true,
    header: buildAuthHeader(),
    data: {
      model: MODEL,
      messages,
      temperature: options?.temperature ?? 0.8,
      max_tokens: options?.max_tokens ?? 2000,
      stream: true
    },
    success: (res) => {
      if (res.statusCode !== 200 && !aborted) {
        onError(new Error(handleApiError(res.statusCode)))
      }
    },
    fail: (err) => {
      if (!aborted) {
        onError(new Error(err.errMsg || '请求失败'))
      }
    }
  }) as any

  // 小程序流式接收
  if (task && task.onChunkReceived) {
    let buffer = ''
    task.onChunkReceived((res: any) => {
      if (aborted) return
      try {
        const text = arrayBufferToString(res.data)
        buffer += text
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') continue
            try {
              const parsed: AIResponse = JSON.parse(data)
              const content = parsed.choices?.[0]?.delta?.content
              if (content) {
                fullText += content
                onChunk(content)
              }
            } catch {
              // ignore
            }
          }
        }
      } catch {
        // ignore
      }
    })
  }

  // 等待完成（小程序端通过success回调判断完成）
  task.then?.(() => {
    if (!aborted) {
      onDone(fullText)
    }
  })?.catch?.(() => {})
  // #endif

  return abort
}

/** ArrayBuffer 转字符串 */
function arrayBufferToString(buffer: ArrayBuffer): string {
  const uint8Array = new Uint8Array(buffer)
  let text = ''
  const chunkSize = 8192
  for (let i = 0; i < uint8Array.length; i += chunkSize) {
    const chunk = uint8Array.subarray(i, Math.min(i + chunkSize, uint8Array.length))
    text += String.fromCharCode(...chunk)
  }
  try {
    return decodeURIComponent(escape(text))
  } catch {
    return text
  }
}
