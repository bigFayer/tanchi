/**
 * 贪吃蛇豪华版 - 成就系统数据定义
 *
 * 架构说明:
 * - 成就解锁条件使用函数式定义，支持复杂逻辑
 * - 支持增量追踪和一次性检查两种模式
 * - 与 GameDesignConfig.ts 中的定义保持同步
 */

import type { PlayerStats } from '../config/GameDesignConfig'

// ============================================
// 类型定义
// ============================================

export type AchievementCategory = 'score' | 'length' | 'combo' | 'special' | 'social' | 'hidden'

export interface AchievementReward {
  coins: number
  title?: string       // 称号奖励
  exp?: number         // 经验值 (预留)
}

export interface AchievementDefinition {
  id: string
  name: string
  description: string
  iconIndex: number
  category: AchievementCategory
  reward: AchievementReward
  hidden: boolean

  // 解锁条件函数
  checkCondition: (stats: PlayerStats, sessionStats: SessionStats) => boolean

  // 进度追踪 (可选，用于显示进度条)
  getProgress?: (stats: PlayerStats, sessionStats: SessionStats) => AchievementProgress
}

export interface AchievementProgress {
  current: number      // 当前进度
  target: number       // 目标值
  isCompleted: boolean // 是否完成
}

export interface SessionStats {
  // 单局游戏数据
  score: number
  length: number
  surviveTime: number      // 秒
  foodEaten: number
  specialFoodEaten: number
  invincibleFoodEaten: number
  maxCombo: number
  usedSpecialEffect: boolean // 是否使用了特殊效果
}

// ============================================
// 成就数据定义
// ============================================

export const ACHIEVEMENTS: AchievementDefinition[] = [
  // ========================================
  // 分数类成就
  // ========================================
  {
    id: 'score_100',
    name: '初试锋芒',
    description: '单局得分超过100',
    iconIndex: 0,
    category: 'score',
    reward: { coins: 20 },
    hidden: false,
    checkCondition: (_, session) => session.score >= 100,
    getProgress: (_, session) => ({
      current: session.score,
      target: 100,
      isCompleted: session.score >= 100,
    }),
  },
  {
    id: 'score_500',
    name: '小有所成',
    description: '单局得分超过500',
    iconIndex: 1,
    category: 'score',
    reward: { coins: 50 },
    hidden: false,
    checkCondition: (_, session) => session.score >= 500,
    getProgress: (_, session) => ({
      current: session.score,
      target: 500,
      isCompleted: session.score >= 500,
    }),
  },
  {
    id: 'score_1000',
    name: '登峰造极',
    description: '单局得分超过1000',
    iconIndex: 2,
    category: 'score',
    reward: { coins: 100, title: '蛇王' },
    hidden: false,
    checkCondition: (_, session) => session.score >= 1000,
    getProgress: (_, session) => ({
      current: session.score,
      target: 1000,
      isCompleted: session.score >= 1000,
    }),
  },

  // ========================================
  // 长度类成就
  // ========================================
  {
    id: 'length_20',
    name: '茁壮成长',
    description: '蛇身达到20节',
    iconIndex: 3,
    category: 'length',
    reward: { coins: 30 },
    hidden: false,
    checkCondition: (_, session) => session.length >= 20,
    getProgress: (_, session) => ({
      current: session.length,
      target: 20,
      isCompleted: session.length >= 20,
    }),
  },
  {
    id: 'length_50',
    name: '庞然大物',
    description: '蛇身达到50节',
    iconIndex: 4,
    category: 'length',
    reward: { coins: 80 },
    hidden: false,
    checkCondition: (_, session) => session.length >= 50,
    getProgress: (_, session) => ({
      current: session.length,
      target: 50,
      isCompleted: session.length >= 50,
    }),
  },

  // ========================================
  // 特殊食物类成就
  // ========================================
  {
    id: 'special_eat_5',
    name: '美食家',
    description: '单局吃到5个特殊食物',
    iconIndex: 5,
    category: 'special',
    reward: { coins: 40 },
    hidden: false,
    checkCondition: (_, session) => session.specialFoodEaten >= 5,
    getProgress: (_, session) => ({
      current: session.specialFoodEaten,
      target: 5,
      isCompleted: session.specialFoodEaten >= 5,
    }),
  },
  {
    id: 'invincible_eat_3',
    name: '星之守护',
    description: '单局吃到3个无敌星星',
    iconIndex: 6,
    category: 'special',
    reward: { coins: 60 },
    hidden: false,
    checkCondition: (_, session) => session.invincibleFoodEaten >= 3,
    getProgress: (_, session) => ({
      current: session.invincibleFoodEaten,
      target: 3,
      isCompleted: session.invincibleFoodEaten >= 3,
    }),
  },

  // ========================================
  // 连击类成就
  // ========================================
  {
    id: 'combo_10',
    name: '势如破竹',
    description: '连续吃到10个食物不间断',
    iconIndex: 7,
    category: 'combo',
    reward: { coins: 50 },
    hidden: false,
    checkCondition: (_, session) => session.maxCombo >= 10,
    getProgress: (_, session) => ({
      current: session.maxCombo,
      target: 10,
      isCompleted: session.maxCombo >= 10,
    }),
  },

  // ========================================
  // 社交类成就
  // ========================================
  {
    id: 'share_first',
    name: '分享达人',
    description: '首次分享游戏到微信群',
    iconIndex: 8,
    category: 'social',
    reward: { coins: 30 },
    hidden: false,
    checkCondition: (stats) => stats.totalShares > 0,
    // 社交成就无进度条
  },

  // ========================================
  // 隐藏成就
  // ========================================
  {
    id: 'survive_5min',
    name: '生存大师',
    description: '单局存活超过5分钟',
    iconIndex: 9,
    category: 'hidden',
    reward: { coins: 100 },
    hidden: true, // 隐藏成就，解锁前不显示描述
    checkCondition: (_, session) => session.surviveTime >= 300,
    getProgress: (_, session) => ({
      current: session.surviveTime,
      target: 300,
      isCompleted: session.surviveTime >= 300,
    }),
  },
  {
    id: 'no_skill_master',
    name: '纯粹主义者',
    description: '不使用任何特殊效果得分500',
    iconIndex: 10,
    category: 'hidden',
    reward: { coins: 150, title: '纯粹主义者' },
    hidden: true,
    checkCondition: (_, session) =>
      session.score >= 500 && !session.usedSpecialEffect && session.specialFoodEaten === 0,
  },
  {
    id: 'speed_demon',
    name: '极速恶魔',
    description: '在最高速度下存活30秒',
    iconIndex: 11,
    category: 'hidden',
    reward: { coins: 120 },
    hidden: true,
    // 需要额外追踪最高速度存活时间
    checkCondition: () => false, // 需要游戏逻辑支持
  },
]


// ============================================
// 成就管理器
// ============================================

export class AchievementManager {
  private unlockedIds: Set<string>
  private playerStats: PlayerStats

  constructor(playerStats: PlayerStats, unlockedIds: string[] = []) {
    this.playerStats = playerStats
    this.unlockedIds = new Set(unlockedIds)
  }

  /**
   * 检查所有成就并返回新解锁的成就
   */
  checkAllAchievements(sessionStats: SessionStats): AchievementDefinition[] {
    const newlyUnlocked: AchievementDefinition[] = []

    for (const achievement of ACHIEVEMENTS) {
      // 跳过已解锁的成就
      if (this.unlockedIds.has(achievement.id)) {
        continue
      }

      // 检查解锁条件
      if (achievement.checkCondition(this.playerStats, sessionStats)) {
        this.unlockedIds.add(achievement.id)
        newlyUnlocked.push(achievement)
      }
    }

    return newlyUnlocked
  }

  /**
   * 获取成就进度
   */
  getProgress(
    achievementId: string,
    sessionStats: SessionStats
  ): AchievementProgress | null {
    const achievement = ACHIEVEMENTS.find(a => a.id === achievementId)
    if (!achievement || !achievement.getProgress) {
      return null
    }
    return achievement.getProgress(this.playerStats, sessionStats)
  }

  /**
   * 获取所有已解锁成就
   */
  getUnlockedAchievements(): AchievementDefinition[] {
    return ACHIEVEMENTS.filter(a => this.unlockedIds.has(a.id))
  }

  /**
   * 获取所有未解锁成就 (非隐藏)
   */
  getLockedAchievements(): AchievementDefinition[] {
    return ACHIEVEMENTS.filter(
      a => !this.unlockedIds.has(a.id) && !a.hidden
    )
  }

  /**
   * 获取所有可见成就 (已解锁 + 非隐藏未解锁)
   */
  getVisibleAchievements(): AchievementDefinition[] {
    return ACHIEVEMENTS.filter(
      a => this.unlockedIds.has(a.id) || !a.hidden
    )
  }

  /**
   * 计算成就完成率
   */
  getCompletionRate(): { completed: number; total: number; percentage: number } {
    const total = ACHIEVEMENTS.length
    const completed = this.unlockedIds.size
    const percentage = Math.round((completed / total) * 100)

    return { completed, total, percentage }
  }

  /**
   * 获取已解锁成就ID列表 (用于存档)
   */
  getUnlockedIds(): string[] {
    return Array.from(this.unlockedIds)
  }

  /**
   * 检查单个成就是否已解锁
   */
  isUnlocked(achievementId: string): boolean {
    return this.unlockedIds.has(achievementId)
  }

  /**
   * 获取成就定义
   */
  getAchievement(achievementId: string): AchievementDefinition | undefined {
    return ACHIEVEMENTS.find(a => a.id === achievementId)
  }

  /**
   * 按分类获取成就
   */
  getAchievementsByCategory(category: AchievementCategory): AchievementDefinition[] {
    return ACHIEVEMENTS.filter(a => a.category === category)
  }
}


// ============================================
// 导出工具函数
// ============================================

/**
 * 获取成就总奖励金币
 */
export function getTotalAchievementReward(): number {
  return ACHIEVEMENTS.reduce((sum, a) => sum + a.reward.coins, 0)
}

/**
 * 根据ID获取成就
 */
export function getAchievementById(id: string): AchievementDefinition | undefined {
  return ACHIEVEMENTS.find(a => a.id === id)
}

/**
 * 获取所有成就分类
 */
export function getAchievementCategories(): AchievementCategory[] {
  return ['score', 'length', 'combo', 'special', 'social', 'hidden']
}
