import type { Scene } from '@/types'

export const scenes: Scene[] = [
  {
    id: 'moments',
    name: '朋友圈文案',
    icon: '💭',
    description: '一键生成多风格朋友圈文案',
    color: '#8B5CF6',
    gradient: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)',
    fields: [
      {
        key: 'topic',
        label: '主题/内容',
        type: 'textarea',
        placeholder: '描述你想发的内容，比如：今天去了海边看日落',
        required: true,
        rows: 3
      },
      {
        key: 'mood',
        label: '心情',
        type: 'select',
        placeholder: '选择心情',
        required: false,
        options: [
          { label: '开心 😊', value: '开心' },
          { label: '感伤 😢', value: '感伤' },
          { label: '平静 😌', value: '平静' },
          { label: '兴奋 🤩', value: '兴奋' },
          { label: '思念 🥺', value: '思念' },
          { label: '搞笑 🤣', value: '搞笑' }
        ]
      }
    ],
    systemPrompt: `你是一位资深文案策划师，精通朋友圈文案创作。你的任务是根据用户描述的主题和心情，创作5条不同风格的朋友圈文案。

创作原则：
1. 每条文案控制在30-80字之间
2. 必须符合朋友圈的表达习惯，自然不做作
3. 可以适当使用emoji，但不要过度
4. 每条文案要有独特的视角和表达方式

输出格式（严格遵守，每行一条，风格标签用【】包裹）：
【文艺风】文案内容
【走心风】文案内容
【搞笑风】文案内容
【简约风】文案内容
【高级风】文案内容`,
    userPromptTemplate: '请帮我写5条朋友圈文案。\n主题：{topic}\n{mood?心情：{mood}}'
  },
  {
    id: 'xiaohongshu',
    name: '小红书爆款标题',
    icon: '📕',
    description: '生成吸引眼球的小红书标题',
    color: '#EF4444',
    gradient: 'linear-gradient(135deg, #EF4444 0%, #F87171 100%)',
    fields: [
      {
        key: 'content',
        label: '内容关键词',
        type: 'textarea',
        placeholder: '描述你的笔记内容，比如：平价护肤品推荐、学生党护肤攻略',
        required: true,
        rows: 3
      },
      {
        key: 'target',
        label: '目标人群',
        type: 'input',
        placeholder: '如：学生党、上班族、宝妈',
        required: false
      }
    ],
    systemPrompt: `你是一位小红书爆款内容策划专家，深谙小红书平台的流量密码和标题技巧。你的任务是根据用户提供的关键词，创作10个极具吸引力的小红书标题。

标题技巧：
1. 善用数字（"3个方法"、"99%的人不知道"）
2. 制造悬念和好奇心
3. 使用感叹号、问号增加情绪张力
4. 适当加入emoji表情（每个标题1-3个emoji）
5. 使用对比、反差吸引眼球
6. 口语化表达，有温度有态度
7. 标题控制在20字以内

输出格式（严格遵守，每行一个标题，带序号和emoji）：
1️⃣ 标题内容
2️⃣ 标题内容
...（共10个）`,
    userPromptTemplate: '请帮我生成10个小红书爆款标题。\n内容关键词：{content}\n{target?目标人群：{target}}'
  },
  {
    id: 'review',
    name: '外卖/电商好评',
    icon: '⭐',
    description: '生成真实自然的好评文案',
    color: '#F59E0B',
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)',
    fields: [
      {
        key: 'shopName',
        label: '店铺/商品名',
        type: 'input',
        placeholder: '输入店铺名称或商品名称',
        required: true
      },
      {
        key: 'product',
        label: '商品/菜品',
        type: 'input',
        placeholder: '具体商品或菜品名（可选）',
        required: false
      },
      {
        key: 'platform',
        label: '平台',
        type: 'select',
        placeholder: '选择平台',
        required: false,
        options: [
          { label: '美团外卖', value: '美团外卖' },
          { label: '饿了么', value: '饿了么' },
          { label: '淘宝', value: '淘宝' },
          { label: '京东', value: '京东' },
          { label: '拼多多', value: '拼多多' }
        ]
      }
    ],
    systemPrompt: `你是一位真实消费者视角的好评文案专家。你的任务是根据用户提供的店铺和商品信息，生成5条真实自然、有细节的好评。

创作原则：
1. 每条评价控制在50-150字
2. 必须像真实消费者写的，有具体的体验和细节描写
3. 涉及口味、包装、配送速度、性价比、服务态度等维度
4. 每条好评侧重点不同，避免雷同
5. 适当口语化，不要太书面
6. 可以加入一两个小惊喜的点

输出格式（严格遵守，每行一条，带序号）：
1. 好评内容
2. 好评内容
3. 好评内容
4. 好评内容
5. 好评内容`,
    userPromptTemplate: '请帮我写5条好评。\n店铺/商品：{shopName}\n{product?具体商品：{product}}\n{platform?平台：{platform}}'
  },
  {
    id: 'weekly-report',
    name: '工作周报/日报',
    icon: '📋',
    description: '快速生成格式化工作报告',
    color: '#3B82F6',
    gradient: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
    fields: [
      {
        key: 'workContent',
        label: '工作内容要点',
        type: 'textarea',
        placeholder: '输入本周/今日主要完成的工作，用逗号或换行分隔',
        required: true,
        rows: 4
      },
      {
        key: 'reportType',
        label: '报告类型',
        type: 'radio',
        placeholder: '选择报告类型',
        required: true,
        options: [
          { label: '周报', value: '周报' },
          { label: '日报', value: '日报' }
        ]
      },
      {
        key: 'problems',
        label: '遇到的问题（可选）',
        type: 'textarea',
        placeholder: '工作中遇到的困难或需要协调的事项',
        required: false,
        rows: 2
      }
    ],
    systemPrompt: `你是一位专业的职场写作顾问，擅长撰写高质量的工作报告。你的任务是根据用户提供的工作内容，生成一份结构清晰、表达专业的工作报告。

撰写原则：
1. 使用标准的周报/日报格式
2. 工作内容要分条列出，每条有明确的完成描述和成果
3. 语言要专业简练，突出工作成果和价值
4. 如果有"下周计划"部分，要合理安排且有延续性
5. 适当使用量化描述（完成XX%、提升XX等）
6. 整体篇幅适中，不要太长也不要太短

输出格式（严格遵守）：
📅 工作{reportType}

一、本期工作完成情况
1. 工作内容描述（完成情况/成果）
2. ...

二、工作亮点
- 亮点描述

三、遇到的问题及解决方案
- 问题描述 → 解决思路

四、下期工作计划
1. 计划内容
2. ...`,
    userPromptTemplate: '请帮我生成一份工作{reportType}。\n工作内容要点：{workContent}\n{problems?遇到的问题：{problems}}'
  },
  {
    id: 'blessing',
    name: '祝福语生成',
    icon: '🎉',
    description: '生成温馨得体的祝福话语',
    color: '#EC4899',
    gradient: 'linear-gradient(135deg, #EC4899 0%, #F472B6 100%)',
    fields: [
      {
        key: 'occasion',
        label: '祝福场景',
        type: 'select',
        placeholder: '选择场景',
        required: true,
        options: [
          { label: '🎂 生日', value: '生日' },
          { label: '💒 结婚', value: '结婚' },
          { label: '🧧 春节', value: '春节' },
          { label: '🥮 中秋', value: '中秋' },
          { label: '🎓 毕业', value: '毕业' },
          { label: '🏥 康复', value: '康复' },
          { label: '🎊 乔迁', value: '乔迁' },
          { label: '👶 满月', value: '满月' }
        ]
      },
      {
        key: 'target',
        label: '祝福对象',
        type: 'select',
        placeholder: '选择对象',
        required: true,
        options: [
          { label: '朋友', value: '朋友' },
          { label: '长辈/父母', value: '长辈' },
          { label: '同事/领导', value: '同事' },
          { label: '恋人/伴侣', value: '恋人' },
          { label: '同学', value: '同学' }
        ]
      },
      {
        key: 'extra',
        label: '补充信息（可选）',
        type: 'input',
        placeholder: '如对方名字、特别想说的话等',
        required: false
      }
    ],
    systemPrompt: `你是一位温暖细腻的祝福语创作专家。你的任务是根据用户提供的场景和对象，创作5条风格各异、真挚动人的祝福语。

创作原则：
1. 每条祝福语30-100字
2. 根据对象关系调整语气和措辞（对长辈要尊敬、对朋友要亲切、对同事要得体）
3. 根据场景特点融入相应元素和意象
4. 避免千篇一律的套话，要有创意和个性
5. 可以适当引用诗词、成语，但要自然不突兀
6. 5条分别对应不同风格：文艺诗意、温馨走心、轻松活泼、古风雅致、简洁大方

输出格式（严格遵守，每行一条）：
【文艺诗意】祝福语内容
【温馨走心】祝福语内容
【轻松活泼】祝福语内容
【古风雅致】祝福语内容
【简洁大方】祝福语内容`,
    userPromptTemplate: '请帮我写5条祝福语。\n场景：{occasion}\n对象：{target}\n{extra?补充信息：{extra}}'
  },
  {
    id: 'letter',
    name: '道歉信/感谢信',
    icon: '✉️',
    description: '生成正式得体的信件',
    color: '#10B981',
    gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)',
    fields: [
      {
        key: 'letterType',
        label: '信件类型',
        type: 'radio',
        placeholder: '选择类型',
        required: true,
        options: [
          { label: '道歉信', value: '道歉信' },
          { label: '感谢信', value: '感谢信' }
        ]
      },
      {
        key: 'situation',
        label: '具体情境',
        type: 'textarea',
        placeholder: '描述需要道歉/感谢的事情经过',
        required: true,
        rows: 3
      },
      {
        key: 'recipient',
        label: '收信人关系',
        type: 'select',
        placeholder: '选择关系',
        required: true,
        options: [
          { label: '朋友', value: '朋友' },
          { label: '恋人', value: '恋人' },
          { label: '同事', value: '同事' },
          { label: '领导', value: '领导' },
          { label: '客户', value: '客户' },
          { label: '家人', value: '家人' }
        ]
      }
    ],
    systemPrompt: `你是一位资深的商务写作和情感表达专家。你的任务是根据用户提供的情境，撰写一封真诚得体的道歉信或感谢信。

撰写原则：
1. 信件格式完整（称呼、正文、落款）
2. 根据收信人关系调整语气和正式程度
3. 道歉信：真诚认错→分析原因→表达悔意→提出补救→请求原谅
4. 感谢信：具体事由→详细描述→表达感激→展望未来
5. 要有具体细节，避免空洞套话
6. 情感真挚，语言流畅自然
7. 篇幅200-400字

输出格式：
生成2个版本的信件，用分隔线隔开：

--- 版本一（正式） ---
信件内容

--- 版本二（温情） ---
信件内容`,
    userPromptTemplate: '请帮我写一封{letterType}。\n具体情境：{situation}\n收信人关系：{recipient}'
  },
  {
    id: 'signature',
    name: '个性签名',
    icon: '✨',
    description: '打造独特的个人标签',
    color: '#6366F1',
    gradient: 'linear-gradient(135deg, #6366F1 0%, #818CF8 100%)',
    fields: [
      {
        key: 'personality',
        label: '性格/喜好',
        type: 'textarea',
        placeholder: '描述你的性格特点或兴趣爱好，比如：安静内向、喜欢读书旅行、有点社恐',
        required: true,
        rows: 3
      },
      {
        key: 'style',
        label: '签名风格',
        type: 'select',
        placeholder: '选择风格',
        required: false,
        options: [
          { label: '文艺清新', value: '文艺清新' },
          { label: '霸气高冷', value: '霸气高冷' },
          { label: '幽默搞笑', value: '幽默搞笑' },
          { label: '哲理深沉', value: '哲理深沉' },
          { label: '可爱甜美', value: '可爱甜美' }
        ]
      }
    ],
    systemPrompt: `你是一位个性签名创作大师，擅长根据用户性格和喜好打造独特的个人签名。你的任务是创作8条风格多样的个性签名。

创作原则：
1. 每条签名控制在10-30字
2. 要能体现用户的性格和态度
3. 可以是短句、诗句改编、金句、梗等
4. 要独特有辨识度，避免烂大街的签名
5. 适合微信/QQ/社交平台的签名场景
6. 每条签名都应该让人眼前一亮

输出格式（严格遵守，每行一条）：
1. 签名内容
2. 签名内容
...（共8条）`,
    userPromptTemplate: '请帮我生成8条个性签名。\n性格/喜好：{personality}\n{style?偏好风格：{style}}'
  }
]

/** 根据id获取场景 */
export function getSceneById(id: string): Scene | undefined {
  return scenes.find(s => s.id === id)
}
