# AI文案生成助手 - 微信小程序 & H5

## 项目简介

一站式AI文案生成工具，基于DeepSeek大模型，覆盖朋友圈文案、小红书笔记、短视频脚本、商品描述、营销话术等高频场景，支持流式输出和多种风格，通过每日免费次数+激励视频广告实现冷启动变现。

## 技术栈

- 框架：uni-app (Vue 3 + TypeScript)
- UI：@climblee/uv-ui
- 状态管理：Pinia
- 构建工具：Vite + @dcloudio/vite-plugin-uni
- CSS预处理：Sass
- AI模型：DeepSeek Chat API（流式SSE输出）

## 目录结构

```
src/
├── App.vue                 # 应用入口
├── main.ts                 # 入口文件
├── manifest.json           # uni-app 应用配置（AppID/权限/H5代理等）
├── pages.json              # 页面路由与 tabBar 配置
├── uni.scss                # 全局样式变量
├── env.d.ts                # 类型声明
├── components/             # 公共组件
│   ├── AdReward.vue        # 激励视频广告组件
│   ├── CopyResult.vue      # 结果复制组件
│   ├── QuotaBar.vue        # 配额进度条
│   ├── SceneCard.vue       # 场景卡片（首页展示）
│   └── TypeWriter.vue      # 打字机效果组件（流式输出展示）
├── composables/            # 组合式函数
│   ├── useAI.ts            # AI生成核心（构建提示词/流式调用/结果解析）
│   ├── useAd.ts            # 广告逻辑（激励视频展示与回调）
│   ├── useQuota.ts         # 次数管理（每日10次/广告奖励/分享奖励）
│   └── useScenes.ts        # 场景管理（获取场景列表/按ID查找）
├── services/
│   └── api.ts              # DeepSeek API封装（流式SSE/错误处理/Key管理）
├── stores/
│   ├── app.ts              # 全局状态（生成历史/设置/会员状态预留）
│   └── favorites.ts        # 收藏管理（添加/删除/分组/去重）
├── config/
│   └── scenes.ts           # 场景配置（13+种文案场景的完整定义）
├── types/
│   └── index.ts            # 类型定义（Scene/FormField/CopyItem/QuotaInfo等）
├── utils/
│   └── storage.ts          # 本地存储封装（配额/历史/收藏/设置/API Key）
├── pages/
│   ├── index/              # 首页（场景选择入口）
│   ├── generate/           # 生成文案页（填写表单→AI生成）
│   ├── result/             # 生成结果页（查看/复制/收藏）
│   ├── favorites/          # 收藏页（按场景分组展示）
│   └── mine/               # 个人中心（API Key配置/设置）
└── static/                 # 静态资源（tabBar图标等）
```

## 页面/路由说明

| 页面路径 | 导航栏标题 | TabBar | 功能说明 |
|---------|-----------|--------|---------|
| pages/index/index | AI文案生成助手 | 首页 | 场景卡片网格，选择文案类型进入生成页 |
| pages/generate/generate | 生成文案 | - | 填写场景表单，触发AI生成，流式展示结果 |
| pages/result/result | 生成结果 | - | 查看生成结果列表，支持复制/收藏/重新生成 |
| pages/favorites/favorites | 我的收藏 | 收藏 | 按场景分组展示收藏的文案，可取消收藏 |
| pages/mine/mine | 我的 | 我的 | API Key配置、生成历史、设置（主题/自动复制） |

- TabBar 配置3个标签：首页、收藏、我的
- 主题色：`#8B5CF6`（紫色），背景色 `#FAF5FF`

## 核心模块说明

### composables/

| 模块 | 职责 |
|------|------|
| `useAI` | AI生成核心：构建system/user提示词、调用流式API、解析结构化结果（支持【风格】标签、数字序号、段落分割三种解析模式） |
| `useQuota` | 次数管理：每日10次免费、看广告+1、分享+1（每日最多2次分享奖励）、自动重置 |
| `useAd` | 广告逻辑：激励视频广告创建/展示/回调 |
| `useScenes` | 场景查询：获取全部场景列表、按ID查找场景配置 |

### services/

| 模块 | 职责 |
|------|------|
| `api` | DeepSeek API封装：流式SSE请求、API Key管理（localStorage > 环境变量）、错误码映射（401/402/429/500）、中断控制 |

### stores/

| 模块 | 职责 |
|------|------|
| `app` | 全局状态：生成历史（最多100条）、应用设置（主题/自动复制）、会员状态预留 |
| `favorites` | 收藏管理：添加/删除/按场景分组/去重/时间倒序排序 |

### config/

| 模块 | 职责 |
|------|------|
| `scenes` | 场景定义（约13种）：每种场景包含id/name/icon/表单字段/systemPrompt/userPromptTemplate，涵盖朋友圈、小红书、短视频、商品描述、营销话术等 |

## 本地开发

```bash
# 安装依赖
npm install

# 复制环境配置
cp .env.example .env
# 编辑 .env 填入 DeepSeek API Key

# H5开发模式
npm run dev:h5

# 微信小程序开发模式
npm run dev:mp-weixin
# 然后用微信开发者工具打开 dist/dev/mp-weixin 目录
```

## 构建部署

```bash
# 构建H5版本
npm run build:h5
# 输出目录：dist/build/h5

# 构建微信小程序版本
npm run build:mp-weixin
# 输出目录：dist/build/mp-weixin
# 通过微信开发者工具上传代码 → 提交审核
```

## 配置项

| 配置项 | 位置 | 说明 |
|-------|------|------|
| DeepSeek API Key | `.env` → `VITE_DEEPSEEK_API_KEY` 或小程序「我的」页手动输入 | DeepSeek平台的API密钥 |
| 微信小程序 AppID | `src/manifest.json` → `mp-weixin.appid` | 微信小程序的AppID |
| 广告位 ID | `src/composables/useAd.ts` → `AD_UNIT_ID` | 微信流量主广告单元ID |
| 每日免费次数 | `src/composables/useQuota.ts` → `remaining` 初始值 | 默认每日10次 |
| 每日分享奖励上限 | `src/composables/useQuota.ts` → `MAX_SHARE_EARN_PER_DAY` | 默认每日最多2次分享奖励 |
| 场景配置 | `src/config/scenes.ts` | 所有文案场景的定义，可增删改 |

## 开发指引

- **新增文案场景**：编辑 `src/config/scenes.ts`，按Scene接口定义添加新场景（id/name/icon/fields/systemPrompt/userPromptTemplate），首页会自动展示新场景卡片
- **修改AI调用逻辑**：编辑 `src/composables/useAI.ts` 的 `generate()` 函数
- **修改API接口**：编辑 `src/services/api.ts`，可替换为其他OpenAI兼容API
- **调整配额策略**：编辑 `src/composables/useQuota.ts` 中的初始次数和奖励规则
- **新增页面**：1) 在 `src/pages/` 下创建目录和vue文件；2) 在 `src/pages.json` 的 `pages` 数组中注册
- **修改TabBar**：编辑 `src/pages.json` 的 `tabBar.list` 数组
- **样式规范**：全局变量在 `src/uni.scss`，主题色为 `#8B5CF6`
- **流式输出**：结果页使用TypeWriter组件实现打字机效果，基于SSE流式数据
- **Prompt工程**：每个场景的systemPrompt控制输出质量和格式，userPromptTemplate使用`{key}`占位符，可选字段用`{key?条件模板}`语法

## 变现模式

- **当前策略**：每日10次免费，用完后看激励视频广告+1次，分享好友+1次（每日最多2次分享奖励）
- **API Key成本**：用户可自行配置DeepSeek API Key，或使用开发者内置Key
- **未来扩展**：会员制无限次生成、高级场景（品牌文案/长文）付费、批量生成收费
