/**
 * 贪吃蛇豪华版 - 每日挑战系统数据定义
 *
 * 设计理念:
 * - 每日3个挑战 (简单/普通/困难各1个)
 * - 基于日期种子随机生成，确保全球玩家同一天看到相同挑战
 * - 完成奖励金币，激励每日登录
 */

import type { SessionStats } from './Achievements'

// ============================================
// 类型定义
// ============================================

export type ChallengeDifficulty = 'easy' | 'normal' | 'hard'
export type ChallengeType =
  | 'score'           // 达到指定分数
  | 'length'          // 达到指定长度
  | 'survive_time'    // 存活指定时间 (秒)
  | 'special_food'    // 吃到指定数量特殊食物
  | 'combo'           // 达到指定连击数
  | 'no_skill'        // 不使用特殊效果完成目标

export interface ChallengeReward {
  coins: number
  exp?: number        // 预留经验值
  item?: string       // 预留道具奖励
}

export interface ChallengeDefinition {
  id: string
  type: ChallengeType
  name: string
  description: string
  difficulty: ChallengeDifficulty
  target: number
  reward: ChallengeReward
  iconIndex: number
}

export interface ChallengeProgress {
  challengeId: string
  current: number
  target: number
  isCompleted: boolean
  isClaimed: boolean  // 是否已领取奖励
}

export interface DailyChallengeState {
  date: string          // 日期标识 YYYY-MM-DD
  challenges: ChallengeProgress[]
  lastUpdateTime: number
}


// ============================================
// 挑战模板池
// ============================================

export const CHALLENGE_TEMPLATES: Record<ChallengeDifficulty, ChallengeDefinition[]> = {
  // ========================================
  // 简单难度 (约80%玩家可完成)
  // ========================================
  easy: [
    {
      id: 'easy_score_100',
      type: 'score',
      name: '热身运动',
      description: '单局得分达到100',
      difficulty: 'easy',
      target: 100,
      reward: { coins: 30 },
      iconIndex: 0,
    },
    {
      id: 'easy_length_10',
      type: 'length',
      name: '小蛇成长',
      description: '蛇身达到10节',
      difficulty: 'easy',
      target: 10,
      reward: { coins: 25 },
      iconIndex: 1,
    },
    {
      id: 'easy_survive_60',
      type: 'survive_time',
      name: '坚持一分钟',
      description: '单局存活60秒',
      difficulty: 'easy',
      target: 60,
      reward: { coins: 30 },
      iconIndex: 2,
    },
    {
      id: 'easy_food_5',
      type: 'special_food',
      name: '尝鲜者',
      description: '吃到1个特殊食物',
      difficulty: 'easy',
      target: 1,
      reward: { coins: 25 },
      iconIndex: 3,
    },
    {
      id: 'easy_combo_3',
      type: 'combo',
      name: '小连击',
      description: '达成3连击',
      difficulty: 'easy',
      target: 3,
      reward: { coins: 25 },
      iconIndex: 4,
    },
  ],

  // ========================================
  // 普通难度 (约40%玩家可完成)
  // ========================================
  normal: [
    {
      id: 'normal_score_300',
      type: 'score',
      name: '渐入佳境',
      description: '单局得分达到300',
      difficulty: 'normal',
      target: 300,
      reward: { coins: 60 },
      iconIndex: 5,
    },
    {
      id: 'normal_length_20',
      type: 'length',
      name: '成长之路',
      description: '蛇身达到20节',
      difficulty: 'normal',
      target: 20,
      reward: { coins: 55 },
      iconIndex: 6,
    },
    {
      id: 'normal_survive_120',
      type: 'survive_time',
      name: '两分钟挑战',
      description: '单局存活120秒',
      difficulty: 'normal',
      target: 120,
      reward: { coins: 60 },
      iconIndex: 7,
    },
    {
      id: 'normal_special_3',
      type: 'special_food',
      name: '美食探索',
      description: '单局吃到3个特殊食物',
      difficulty: 'normal',
      target: 3,
      reward: { coins: 50 },
      iconIndex: 8,
    },
    {
      id: 'normal_combo_5',
      type: 'combo',
      name: '连击新手',
      description: '达成5连击',
      difficulty: 'normal',
      target: 5,
      reward: { coins: 55 },
      iconIndex: 9,
    },
    {
      id: 'normal_no_skill_150',
      type: 'no_skill',
      name: '纯粹挑战',
      description: '不使用特殊效果得分150',
      difficulty: 'normal',
      target: 150,
      reward: { coins: 70 },
      iconIndex: 10,
    },
  ],

  // ========================================
  // 困难难度 (约10%玩家可完成)
  // ========================================
  hard: [
    {
      id: 'hard_score_800',
      type: 'score',
      name: '高分挑战',
      description: '单局得分达到800',
      difficulty: 'hard',
      target: 800,
      reward: { coins: 120 },
      iconIndex: 11,
    },
    {
      id: 'hard_length_40',
      type: 'length',
      name: '巨蛇养成',
      description: '蛇身达到40节',
      difficulty: 'hard',
      target: 40,
      reward: { coins: 100 },
      iconIndex: 12,
    },
    {
      id: 'hard_survive_180',
      type: 'survive_time',
      name: '生存专家',
      description: '单局存活180秒',
      difficulty: 'hard',
      target: 180,
      reward: { coins: 110 },
      iconIndex: 13,
    },
    {
      id: 'hard_special_5',
      type: 'special_food',
      name: '美食大师',
      description: '单局吃到5个特殊食物',
      difficulty: 'hard',
      target: 5,
      reward: { coins: 100 },
      iconIndex: 14,
    },
    {
      id: 'hard_combo_10',
      type: 'combo',
      name: '连击大师',
      description: '达成10连击',
      difficulty: 'hard',
      target: 10,
      reward: { coins: 110 },
      iconIndex: 15,
    },
    {
      id: 'hard_no_skill_400',
      type: 'no_skill',
      name: '硬核挑战',
      description: '不使用特殊效果得分400',
      difficulty: 'hard',
      target: 400,
      reward: { coins: 150 },
      iconIndex: 16,
    },
  ],
}


// ============================================
// 每日挑战生成器
// ============================================

/**
 * 伪随机数生成器 (基于种子)
 * 使用线性同余生成器算法
 */
class SeededRandom {
  private seed: number

  constructor(seed: number) {
    this.seed = seed
  }

  /**
   * 生成 [0, 1) 范围的随机数
   */
  next(): number {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff
    return this.seed / 0x7fffffff
  }

  /**
   * 生成 [0, max) 范围的整数
   */
  nextInt(max: number): number {
    return Math.floor(this.next() * max)
  }
}

/**
 * 获取日期标识字符串
 */
export function getDateString(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * 计算日期种子
 */
function calculateDateSeed(date: Date): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
}

/**
 * 生成每日挑战
 * @param date 日期，默认为今天
 * @returns 3个每日挑战 (简单/普通/困难各1个)
 */
export function generateDailyChallenges(date: Date = new Date()): ChallengeDefinition[] {
  const seed = calculateDateSeed(date)
  const random = new SeededRandom(seed)

  const challenges: ChallengeDefinition[] = []

  // 从每个难度池中随机抽取1个
  const difficulties: ChallengeDifficulty[] = ['easy', 'normal', 'hard']

  for (const difficulty of difficulties) {
    const pool = CHALLENGE_TEMPLATES[difficulty]
    const selectedIndex = random.nextInt(pool.length)
    challenges.push(pool[selectedIndex])
  }

  return challenges
}

/**
 * 初始化每日挑战状态
 */
export function initDailyChallengeState(date: Date = new Date()): DailyChallengeState {
  const challenges = generateDailyChallenges(date)

  return {
    date: getDateString(date),
    challenges: challenges.map(c => ({
      challengeId: c.id,
      current: 0,
      target: c.target,
      isCompleted: false,
      isClaimed: false,
    })),
    lastUpdateTime: Date.now(),
  }
}

/**
 * 检查是否需要重置每日挑战 (新的一天)
 */
export function shouldResetDailyChallenges(state: DailyChallengeState): boolean {
  const today = getDateString()
  return state.date !== today
}


// ============================================
// 挑战进度追踪器
// ============================================

export class ChallengeTracker {
  private state: DailyChallengeState
  private definitions: Map<string, ChallengeDefinition>

  constructor(state: DailyChallengeState) {
    this.state = state

    // 构建定义映射表
    this.definitions = new Map()
    const allChallenges = [
      ...CHALLENGE_TEMPLATES.easy,
      ...CHALLENGE_TEMPLATES.normal,
      ...CHALLENGE_TEMPLATES.hard,
    ]
    for (const challenge of allChallenges) {
      this.definitions.set(challenge.id, challenge)
    }
  }

  /**
   * 更新挑战进度
   */
  updateProgress(sessionStats: SessionStats): ChallengeProgress[] {
    const updatedProgresses: ChallengeProgress[] = []

    for (const progress of this.state.challenges) {
      if (progress.isCompleted) {
        continue
      }

      const definition = this.definitions.get(progress.challengeId)
      if (!definition) {
        continue
      }

      // 根据挑战类型计算当前进度
      let currentValue = 0

      switch (definition.type) {
        case 'score':
          currentValue = sessionStats.score
          break
        case 'length':
          currentValue = sessionStats.length
          break
        case 'survive_time':
          currentValue = sessionStats.surviveTime
          break
        case 'special_food':
          currentValue = sessionStats.specialFoodEaten
          break
        case 'combo':
          currentValue = sessionStats.maxCombo
          break
        case 'no_skill':
          // 特殊处理: 需要同时满足不使用特殊效果的条件
          if (!sessionStats.usedSpecialEffect) {
            currentValue = sessionStats.score
          }
          break
      }

      // 更新进度
      progress.current = Math.max(progress.current, currentValue)

      // 检查是否完成
      if (progress.current >= progress.target) {
        progress.isCompleted = true
      }

      updatedProgresses.push(progress)
    }

    this.state.lastUpdateTime = Date.now()
    return updatedProgresses
  }

  /**
   * 领取挑战奖励
   * @returns 奖励内容，如果已领取或未完成则返回null
   */
  claimReward(challengeId: string): ChallengeReward | null {
    const progress = this.state.challenges.find(c => c.challengeId === challengeId)

    if (!progress || !progress.isCompleted || progress.isClaimed) {
      return null
    }

    const definition = this.definitions.get(challengeId)
    if (!definition) {
      return null
    }

    progress.isClaimed = true
    return definition.reward
  }

  /**
   * 获取所有挑战进度
   */
  getAllProgress(): ChallengeProgress[] {
    return this.state.challenges
  }

  /**
   * 获取指定挑战进度
   */
  getProgress(challengeId: string): ChallengeProgress | undefined {
    return this.state.challenges.find(c => c.challengeId === challengeId)
  }

  /**
   * 获取挑战定义
   */
  getDefinition(challengeId: string): ChallengeDefinition | undefined {
    return this.definitions.get(challengeId)
  }

  /**
   * 获取完整挑战信息 (定义 + 进度)
   */
  getChallengeInfo(challengeId: string): {
    definition: ChallengeDefinition
    progress: ChallengeProgress
  } | undefined {
    const definition = this.definitions.get(challengeId)
    const progress = this.getProgress(challengeId)

    if (!definition || !progress) {
      return undefined
    }

    return { definition, progress }
  }

  /**
   * 获取所有完整挑战信息
   */
  getAllChallengeInfo(): Array<{
    definition: ChallengeDefinition
    progress: ChallengeProgress
  }> {
    return this.state.challenges
      .map(p => this.getChallengeInfo(p.challengeId))
      .filter((info): info is NonNullable<typeof info> => info !== undefined)
  }

  /**
   * 计算今日完成率
   */
  getCompletionRate(): { completed: number; total: number; percentage: number } {
    const total = this.state.challenges.length
    const completed = this.state.challenges.filter(c => c.isCompleted).length
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0

    return { completed, total, percentage }
  }

  /**
   * 计算今日可领取总奖励
   */
  getTotalAvailableRewards(): ChallengeReward {
    let coins = 0

    for (const progress of this.state.challenges) {
      if (progress.isCompleted && !progress.isClaimed) {
        const definition = this.definitions.get(progress.challengeId)
        if (definition) {
          coins += definition.reward.coins
        }
      }
    }

    return { coins }
  }

  /**
   * 一键领取所有奖励
   * @returns 总奖励内容
   */
  claimAllRewards(): ChallengeReward {
    let coins = 0

    for (const progress of this.state.challenges) {
      if (progress.isCompleted && !progress.isClaimed) {
        const reward = this.claimReward(progress.challengeId)
        if (reward) {
          coins += reward.coins
        }
      }
    }

    return { coins }
  }

  /**
   * 获取状态 (用于存档)
   */
  getState(): DailyChallengeState {
    return { ...this.state }
  }

  /**
   * 检查是否有未领取的奖励
   */
  hasUnclaimedRewards(): boolean {
    return this.state.challenges.some(c => c.isCompleted && !c.isClaimed)
  }
}


// ============================================
// 导出工具函数
// ============================================

/**
 * 获取挑战类型中文名
 */
export function getChallengeTypeName(type: ChallengeType): string {
  const names: Record<ChallengeType, string> = {
    score: '分数挑战',
    length: '长度挑战',
    survive_time: '生存挑战',
    special_food: '美食挑战',
    combo: '连击挑战',
    no_skill: '纯粹挑战',
  }
  return names[type]
}

/**
 * 获取难度中文名
 */
export function getDifficultyName(difficulty: ChallengeDifficulty): string {
  const names: Record<ChallengeDifficulty, string> = {
    easy: '简单',
    normal: '普通',
    hard: '困难',
  }
  return names[difficulty]
}

/**
 * 获取难度颜色
 */
export function getDifficultyColor(difficulty: ChallengeDifficulty): number {
  const colors: Record<ChallengeDifficulty, number> = {
    easy: 0x22c55e,    // 绿色
    normal: 0xf59e0b,  // 橙色
    hard: 0xef4444,    // 红色
  }
  return colors[difficulty]
}

/**
 * 格式化进度显示
 */
export function formatProgress(current: number, target: number, type: ChallengeType): string {
  if (type === 'survive_time') {
    const currentSec = Math.floor(current)
    const targetSec = Math.floor(target)
    return `${currentSec}秒 / ${targetSec}秒`
  }
  return `${current} / ${target}`
}
