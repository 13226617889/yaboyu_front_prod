export interface HighlightElementItem {
  id: string
  rank: string
  elementType: string
  statType: string
  contentType: string
  caseSnippet: string
  copyExample: string
}

export interface ScriptSummaryItem {
  id: string
  videoLabel: string
  coverUrl: string
  hookText: string
  score: number
  category: string
}

export interface ScriptFactor {
  id: string
  title: string
  description: string
}

export interface StoryboardScene {
  id: string
  sceneNo: string
  shotName: string
  durationPercent: string
  subtitleText: string
  narration: string
  visualDescription: string
  isHighFrequency?: boolean
}

export interface ScriptDetailData {
  id: string
  title: string
  positioning: string
  platform: string
  targetAudience: string
  factors: ScriptFactor[]
  storyboard: StoryboardScene[]
}

export interface AnalysisReportData {
  generatedDate: string
  selectedCategory: string
  categories: string[]
  totalVideoCount: number
  highlightElements: HighlightElementItem[]
  relatedTags: string[]
  summaryText: string
  recommendedScripts: ScriptSummaryItem[]
  analyzedScripts: ScriptSummaryItem[]
}

const cover = (seed: string) =>
  `https://picsum.photos/seed/${seed}/320/180`

const mockScripts: ScriptSummaryItem[] = [
  {
    id: 'script-01',
    videoLabel: '[推荐] 行业干货类',
    coverUrl: cover('industry-1'),
    hookText: '为什么 99% 的人都在错误的领域努力...',
    score: 5,
    category: '行业干货类'
  },
  {
    id: 'script-02',
    videoLabel: '[推荐] 生活方式类',
    coverUrl: cover('life-1'),
    hookText: '这就是我如何在 30 天内彻底改变生活习惯的。',
    score: 4.5,
    category: '生活方式类'
  },
  {
    id: 'script-03',
    videoLabel: '<TK爆款视频>',
    coverUrl: cover('all-1'),
    hookText: '那个阻碍你月入一万美金的习惯...',
    score: 4.5,
    category: '行业干货类'
  },
  {
    id: 'script-04',
    videoLabel: '<TK爆款视频>',
    coverUrl: cover('all-2'),
    hookText: '大多数 CEO 在凌晨 5 点前都会做这件事，而且不是喝咖啡。',
    score: 4.5,
    category: '职场成长类'
  },
  {
    id: 'script-05',
    videoLabel: '<TK爆款视频>',
    coverUrl: cover('all-3'),
    hookText: '为什么我要退掉 2023 年最贵的手机。',
    score: 4,
    category: '产品评测类'
  },
  {
    id: 'script-06',
    videoLabel: '<TK爆款视频>',
    coverUrl: cover('all-4'),
    hookText: '健身博主隐藏的关于腹肌的真相。',
    score: 5,
    category: '生活方式类'
  },
  {
    id: 'script-07',
    videoLabel: '<TK爆款视频>',
    coverUrl: cover('all-5'),
    hookText: '如何以经济舱的价格坐头等舱。',
    score: 4,
    category: '生活方式类'
  }
]

const mockDetailMap: Record<string, ScriptDetailData> = {
  'script-01': {
    id: 'script-01',
    title: '《Video ID-01 生产力技巧》',
    positioning: '职场效率 | 干货类 | 建立人设 | 痛点+方案',
    platform: 'TikTok / 抖音',
    targetAudience: '职场新人 / 效率达人',
    factors: [
      { id: 'f1', title: '强力钩子设计', description: '开场5秒通过强烈的视觉对比和痛点提问，极大地提高了完播率。' },
      { id: 'f2', title: '情绪价值共鸣', description: '直击职场新人"忙而无功"的焦虑，提供切实可行的解决方案。' },
      { id: 'f3', title: '快节奏剪辑', description: '核心干货部分采用快动作演示，保持观众注意力，避免枯燥。' },
      { id: 'f4', title: '清晰的转化逻辑', description: '结尾通过"关注我"明确引导，将流量转化为粉丝，逻辑闭环。' }
    ],
    storyboard: [
      {
        id: 's1',
        sceneNo: '01',
        shotName: '[开场钩子] 桌面凌乱对比',
        durationPercent: '5%',
        subtitleText: '每天忙到飞起？',
        narration: '你是不是也觉得每天忙到飞起，却什么都没干成？其实你只需要这3个技巧。',
        visualDescription: '近景，博主指着杂乱的桌面，随后一闪而过变成整洁的桌面。背景有轻微的电流音效。',
        isHighFrequency: true
      },
      {
        id: 's2',
        sceneNo: '02',
        shotName: '[核心干货] 任务管理演示',
        durationPercent: '50%',
        subtitleText: '拒绝碎片化任务',
        narration: '第一步：拒绝碎片化任务。把所有待办放进这个系统，只保留前三个最重要的。',
        visualDescription: '第一人称视角，快速演示使用 Notion 或 Trello 设置"任务优先级"的操作画面。',
        isHighFrequency: true
      },
      {
        id: 's3',
        sceneNo: '03',
        shotName: '[沉浸体验] 专注模式开启',
        durationPercent: '30%',
        subtitleText: '设定专注窗口',
        narration: '第二步：设定专注窗口。屏蔽所有通知，给自己 25 分钟的深度工作时间。',
        visualDescription: '博主戴上降噪耳机，手机开启"专注模式"的特写动画，背景音转为轻柔的Lo-fi音乐。'
      },
      {
        id: 's4',
        sceneNo: '04',
        shotName: '[收尾转化] 引导关注',
        durationPercent: '15%',
        subtitleText: '关注我，拆解秘诀',
        narration: '第三步其实最简单，就是现在关注我. 每天为你拆解一个高效生产力秘诀。',
        visualDescription: '中景，博主对着镜头微笑并做出点赞手势，屏幕右侧弹出关注按钮提醒。'
      },
      {
        id: 's5',
        sceneNo: '05',
        shotName: '[补充案例] 对比实验',
        durationPercent: '10%',
        subtitleText: '看看数据对比',
        narration: '我做了一个为期两周的对比实验，使用这套方法后效率提升了 47%。',
        visualDescription: '分屏对比画面——左侧传统工作流 vs 右侧新方法，配合数据图表叠加。',
        isHighFrequency: true
      },
      {
        id: 's6',
        sceneNo: '06',
        shotName: '[用户证言] 真实反馈',
        durationPercent: '8%',
        subtitleText: '他们都说有效',
        narration: '不信你看评论区，已经有上千人亲测有效，这不是我一个人说的。',
        visualDescription: '滚动展示评论区截图拼贴，重点评论放大高亮，配合"Ding"音效。'
      },
      {
        id: 's7',
        sceneNo: '07',
        shotName: '[知识延展] 底层逻辑',
        durationPercent: '12%',
        subtitleText: '为什么有效？',
        narration: '这背后的原理叫做"认知卸载"——把大脑的决策负担转移到系统上。',
        visualDescription: '白板手绘动画，用箭头和方框演示认知卸载模型，背景渐变为深蓝色调。'
      },
      {
        id: 's8',
        sceneNo: '08',
        shotName: '[彩蛋预告] 下期预告',
        durationPercent: '5%',
        subtitleText: '下一期更猛',
        narration: '下期我会教你一个更狠的方法，让你的阅读速度提升 3 倍，记得关注。',
        visualDescription: '快速闪过下期内容的预览画面（故意做模糊处理），右下角出现倒计时标签。',
        isHighFrequency: true
      },
      {
        id: 's9',
        sceneNo: '09',
        shotName: '[互动引导] 评论区话题',
        durationPercent: '3%',
        subtitleText: '你怎么看？',
        narration: '你觉得哪个技巧对你帮助最大？评论区告诉我，点赞最高的我专门做一期。',
        visualDescription: '博主面对镜头提问，画面下方弹出评论框动画和点赞按钮。'
      },
      {
        id: 's10',
        sceneNo: '10',
        shotName: '[品牌露出] 工具推荐',
        durationPercent: '4%',
        subtitleText: '我用的工具',
        narration: '对了，我用的这个效率工具链接放在主页了，感兴趣的可以去看看。',
        visualDescription: '产品界面截图 + 主页链接指向动画，配合箭头引导视线。'
      }
    ]
  }
}

export const getAnalysisReportMock = (_taskId?: string): AnalysisReportData => {
  // TODO(api): 后续替换为 report API 返回数据
  return {
    generatedDate: '2023年10月24日',
    selectedCategory: '行业干货类',
    categories: ['行业干货类', '生活方式类', '产品评测类', '职场成长类'],
    totalVideoCount: 12,
    highlightElements: [
      {
        id: 'h1',
        rank: 'TOP 1 (18次)',
        elementType: '视觉钩子 (Visual Hook)',
        statType: '行业干货 / 知识',
        contentType: '悬念设置',
        caseSnippet: '快速剪辑/对比',
        copyExample: '为什么 99% 的人都在错误的领域努力...'
      },
      {
        id: 'h2',
        rank: 'TOP 2 (12次)',
        elementType: '认知反差',
        statType: '生活方式 / 职场',
        contentType: '否定钩子',
        caseSnippet: '道具引导/手绘',
        copyExample: '如果你还在这样做，那你真的落后了...'
      }
    ],
    relatedTags: ['动态进度条', '评论区互动诱导', '特定音效(Ding)', '核心结论贴纸', 'BGM节点卡点'],
    summaryText:
      '分析结果显示，爆款视频的成功高度依赖于前3秒的"视觉钩子"与"认知反差"的结合。通过高频次的悬念设置配合特定的音效反馈（如Ding声），能显著提升用户的平均停留时长。建议在制作脚本时，优先嵌入已验证的文案结构，并辅以动态进度条以降低用户的认知负担。',
    recommendedScripts: mockScripts.slice(0, 2),
    analyzedScripts: mockScripts.slice(2)
  }
}

export const getScriptDetailMock = (scriptId: string): ScriptDetailData => {
  // TODO(api): 后续替换为 script detail API 返回数据
  return mockDetailMap[scriptId] || mockDetailMap['script-01']
}
