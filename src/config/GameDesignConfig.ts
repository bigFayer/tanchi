/**
 * 贪吃蛇豪华版 - 游戏数值设计配置
 *
 * 设计原则:
 * 1. 数据驱动 - 所有数值可配置，便于热更新
 * 2. 心流优化 - 前3分钟关键留存点
 * 3. 微信生态 - 适配碎片化时间
 */

// ============================================
// 1. 难度递进系统
// ============================================

export const DIFFICULTY_CONFIG = {
  // 速度公式: 移动间隔 = max(基础间隔 - floor(分数/分数系数) * 递减量, 最小间隔)
  SPEED: {
    BASE_INTERVAL: 150,      // 基础移动间隔 (ms)
    MIN_INTERVAL: 60,        // 最小移动间隔 (ms) - 极限速度
    DECREMENT: 5,            // 每级递减量 (ms)
    SCORE_PER_LEVEL: 50,     // 每升一级所需分数
  },

  // 等级阈值对照表 (用于UI显示)
  LEVEL_THRESHOLDS: [
    { level: 1, minScore: 0, interval: 150, label: '新手' },
    { level: 5, minScore: 200, interval: 130, label: '入门' },
    { level: 10, minScore: 450, interval: 105, label: '熟练' },
    { level: 15, minScore: 700, interval: 80, label: '高手' },
    { level: 20, minScore: 950, interval: 60, label: '大师' },
  ],

  /**
   * 根据分数计算当前移动间隔
   * @param score 当前分数
   * @returns 移动间隔 (ms)
   */
  getMoveInterval: (score: number): number => {
    const { BASE_INTERVAL, MIN_INTERVAL, DECREMENT, SCORE_PER_LEVEL } = DIFFICULTY_CONFIG.SPEED
    const level = Math.floor(score / SCORE_PER_LEVEL)
    return Math.max(BASE_INTERVAL - level * DECREMENT, MIN_INTERVAL)
  },

  /**
   * 根据分数计算当前等级
   */
  getLevel: (score: number): number => {
    return Math.floor(score / DIFFICULTY_CONFIG.SPEED.SCORE_PER_LEVEL) + 1
  },
} as const


// ============================================
// 2. 特殊食物系统
// ============================================

export enum SpecialFoodType {
  NONE = 'none',           // 普通食物
  SPEED_UP = 'speed_up',   // 加速 (危险)
  SLOW_DOWN = 'slow_down', // 减速 (安全)
  INVINCIBLE = 'invincible', // 无敌
  DOUBLE_SCORE = 'double_score', // 双倍分数
  SHRINK = 'shrink',       // 缩短蛇身 (高级)
}

export interface SpecialFoodConfig {
  type: SpecialFoodType
  name: string
  description: string
  color: number
  duration: number        // 持续时间 (ms), 0表示立即生效
  scoreBonus: number      // 额外分数
  coinBonus: number       // 额外金币
  spawnWeight: number     // 生成权重
  iconIndex: number       // 图标索引 (用于sprite sheet)
}

export const SPECIAL_FOOD_CONFIG: Record<SpecialFoodType, SpecialFoodConfig> = {
  [SpecialFoodType.NONE]: {
    type: SpecialFoodType.NONE,
    name: '普通食物',
    description: '基础得分',
    color: 0xef4444,
    duration: 0,
    scoreBonus: 0,
    coinBonus: 1,
    spawnWeight: 70,  // 70% 概率
    iconIndex: 0,
  },
  [SpecialFoodType.SPEED_UP]: {
    type: SpecialFoodType.SPEED_UP,
    name: '辣椒',
    description: '加速5秒，分数翻倍',
    color: 0xff4757,
    duration: 5000,
    scoreBonus: 0,
    coinBonus: 3,
    spawnWeight: 8,
    iconIndex: 1,
  },
  [SpecialFoodType.SLOW_DOWN]: {
    type: SpecialFoodType.SLOW_DOWN,
    name: '冰块',
    description: '减速5秒，更易控制',
    color: 0x00d2d3,
    duration: 5000,
    scoreBonus: 0,
    coinBonus: 2,
    spawnWeight: 10,
    iconIndex: 2,
  },
  [SpecialFoodType.INVINCIBLE]: {
    type: SpecialFoodType.INVINCIBLE,
    name: '星星',
    description: '无敌3秒，穿越障碍',
    color: 0xffd700,
    duration: 3000,
    scoreBonus: 20,
    coinBonus: 5,
    spawnWeight: 5,
    iconIndex: 3,
  },
  [SpecialFoodType.DOUBLE_SCORE]: {
    type: SpecialFoodType.DOUBLE_SCORE,
    name: '钻石',
    description: '双倍分数10秒',
    color: 0xa29bfe,
    duration: 10000,
    scoreBonus: 0,
    coinBonus: 4,
    spawnWeight: 5,
    iconIndex: 4,
  },
  [SpecialFoodType.SHRINK]: {
    type: SpecialFoodType.SHRINK,
    name: '剪刀',
    description: '蛇身缩短3节',
    color: 0x576574,
    duration: 0,
    scoreBonus: 30,
    coinBonus: 4,
    spawnWeight: 2,
    iconIndex: 5,
  },
}

/**
 * 根据权重随机选择特殊食物类型
 */
export function getRandomFoodType(): SpecialFoodType {
  const totalWeight = Object.values(SPECIAL_FOOD_CONFIG)
    .reduce((sum, config) => sum + config.spawnWeight, 0)

  let random = Math.random() * totalWeight

  for (const [type, config] of Object.entries(SPECIAL_FOOD_CONFIG)) {
    random -= config.spawnWeight
    if (random <= 0) {
      return type as SpecialFoodType
    }
  }

  return SpecialFoodType.NONE
}


// ============================================
// 3. 成就系统配置
// ============================================

export interface AchievementConfig {
  id: string
  name: string
  description: string
  iconIndex: number        // 图标索引
  category: 'score' | 'length' | 'combo' | 'special' | 'social'
  reward: {
    coins: number
    title?: string         // 称号奖励
  }
  hidden?: boolean         // 是否为隐藏成就
}

export const ACHIEVEMENT_DEFINITIONS: AchievementConfig[] = [
  // === 分数类成就 ===
  {
    id: 'score_100',
    name: '初试锋芒',
    description: '单局得分超过100',
    iconIndex: 0,
    category: 'score',
    reward: { coins: 20 },
  },
  {
    id: 'score_500',
    name: '小有所成',
    description: '单局得分超过500',
    iconIndex: 1,
    category: 'score',
    reward: { coins: 50 },
  },
  {
    id: 'score_1000',
    name: '登峰造极',
    description: '单局得分超过1000',
    iconIndex: 2,
    category: 'score',
    reward: { coins: 100, title: '蛇王' },
  },

  // === 长度类成就 ===
  {
    id: 'length_20',
    name: '茁壮成长',
    description: '蛇身达到20节',
    iconIndex: 3,
    category: 'length',
    reward: { coins: 30 },
  },
  {
    id: 'length_50',
    name: '庞然大物',
    description: '蛇身达到50节',
    iconIndex: 4,
    category: 'length',
    reward: { coins: 80 },
  },

  // === 特殊食物类成就 ===
  {
    id: 'special_eat_5',
    name: '美食家',
    description: '单局吃到5个特殊食物',
    iconIndex: 5,
    category: 'special',
    reward: { coins: 40 },
  },
  {
    id: 'invincible_eat_3',
    name: '星之守护',
    description: '单局吃到3个无敌星星',
    iconIndex: 6,
    category: 'special',
    reward: { coins: 60 },
  },

  // === 连击类成就 ===
  {
    id: 'combo_10',
    name: '势如破竹',
    description: '连续吃到10个食物不间断',
    iconIndex: 7,
    category: 'combo',
    reward: { coins: 50 },
  },

  // === 社交类成就 ===
  {
    id: 'share_first',
    name: '分享达人',
    description: '首次分享游戏到微信群',
    iconIndex: 8,
    category: 'social',
    reward: { coins: 30 },
  },

  // === 隐藏成就 ===
  {
    id: 'survive_5min',
    name: '生存大师',
    description: '单局存活超过5分钟',
    iconIndex: 9,
    category: 'score',
    reward: { coins: 100 },
    hidden: true,
  },
]


// ============================================
// 4. 每日挑战系统
// ============================================

export enum ChallengeType {
  SCORE = 'score',           // 达到指定分数
  LENGTH = 'length',         // 达到指定长度
  SURVIVE_TIME = 'survive_time', // 存活指定时间
  SPECIAL_FOOD = 'special_food', // 吃到指定数量特殊食物
  COMBO = 'combo',           // 达到指定连击数
  NO_SKILL = 'no_skill',     // 不使用技能完成目标
}

export interface ChallengeConfig {
  id: string
  type: ChallengeType
  name: string
  description: string
  difficulty: 'easy' | 'normal' | 'hard'
  target: number            // 目标数值
  reward: {
    coins: number
    exp?: number
  }
  iconIndex: number
}

// 每日挑战模板池 (根据难度随机抽取)
export const DAILY_CHALLENGE_POOL: Record<string, ChallengeConfig[]> = {
  easy: [
    {
      id: 'daily_score_100',
      type: ChallengeType.SCORE,
      name: '热身运动',
      description: '单局得分达到100',
      difficulty: 'easy',
      target: 100,
      reward: { coins: 30 },
      iconIndex: 0,
    },
    {
      id: 'daily_length_10',
      type: ChallengeType.LENGTH,
      name: '小蛇成长',
      description: '蛇身达到10节',
      difficulty: 'easy',
      target: 10,
      reward: { coins: 25 },
      iconIndex: 1,
    },
    {
      id: 'daily_survive_60',
      type: ChallengeType.SURVIVE_TIME,
      name: '坚持一分钟',
      description: '单局存活60秒',
      difficulty: 'easy',
      target: 60,
      reward: { coins: 30 },
      iconIndex: 2,
    },
  ],
  normal: [
    {
      id: 'daily_score_300',
      type: ChallengeType.SCORE,
      name: '渐入佳境',
      description: '单局得分达到300',
      difficulty: 'normal',
      target: 300,
      reward: { coins: 60 },
      iconIndex: 3,
    },
    {
      id: 'daily_special_3',
      type: ChallengeType.SPECIAL_FOOD,
      name: '美食探索',
      description: '单局吃到3个特殊食物',
      difficulty: 'normal',
      target: 3,
      reward: { coins: 50 },
      iconIndex: 4,
    },
    {
      id: 'daily_combo_5',
      type: ChallengeType.COMBO,
      name: '连击新手',
      description: '达成5连击',
      difficulty: 'normal',
      target: 5,
      reward: { coins: 55 },
      iconIndex: 5,
    },
  ],
  hard: [
    {
      id: 'daily_score_800',
      type: ChallengeType.SCORE,
      name: '高分挑战',
      description: '单局得分达到800',
      difficulty: 'hard',
      target: 800,
      reward: { coins: 120 },
      iconIndex: 6,
    },
    {
      id: 'daily_length_30',
      type: ChallengeType.LENGTH,
      name: '巨蛇养成',
      description: '蛇身达到30节',
      difficulty: 'hard',
      target: 30,
      reward: { coins: 100 },
      iconIndex: 7,
    },
    {
      id: 'daily_no_skill_200',
      type: ChallengeType.NO_SKILL,
      name: '纯粹挑战',
      description: '不使用特殊效果得分200',
      difficulty: 'hard',
      target: 200,
      reward: { coins: 150 },
      iconIndex: 8,
    },
  ],
}

/**
 * 生成每日挑战 (基于日期种子)
 */
export function generateDailyChallenges(date: Date = new Date()): ChallengeConfig[] {
  // 使用日期作为随机种子，确保同一天生成相同挑战
  const daySeed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()

  const challenges: ChallengeConfig[] = []

  // 从每个难度池中随机抽取1个
  const difficulties: Array<'easy' | 'normal' | 'hard'> = ['easy', 'normal', 'hard']

  difficulties.forEach((difficulty, index) => {
    const pool = DAILY_CHALLENGE_POOL[difficulty]
    const seedValue = (daySeed + index * 17) % pool.length
    challenges.push(pool[seedValue])
  })

  return challenges
}


// ============================================
// 5. 经济系统配置
// ============================================

export const ECONOMY_CONFIG = {
  // 金币产出
  COIN_REWARDS: {
    NORMAL_FOOD: 1,       // 普通食物
    SPECIAL_FOOD_MIN: 2,  // 特殊食物最小
    SPECIAL_FOOD_MAX: 5,  // 特殊食物最大
    DAILY_CHALLENGE_EASY: 30,
    DAILY_CHALLENGE_NORMAL: 60,
    DAILY_CHALLENGE_HARD: 120,
    FIRST_BLOOD: 10,      // 每日首局奖励
  },

  // 金币消耗
  COIN_COSTS: {
    REVIVE_FIRST: 0,      // 首次复活免费
    REVIVE_BASE: 50,      // 基础复活费用
    REVIVE_INCREMENT: 25, // 每次递增
    SKIN_COMMON: 100,
    SKIN_RARE: 300,
    SKIN_LEGENDARY: 500,
  },

  // 复活次数限制
  REVIVE: {
    MAX_PER_GAME: 3,      // 每局最多复活次数
    COOLDOWN: 0,          // 无冷却
  },
} as const


// ============================================
// 6. 玩家心流配置 (前3分钟留存点)
// ============================================

export const PLAYER_FLOW_CONFIG = {
  // 关键时间节点 (秒)
  MILESTONES: {
    FIRST_FOOD: 5,        // 首次吃到食物
    FIRST_DEATH: 30,      // 预计首次死亡
    FIRST_ACHIEVEMENT: 60, // 预计首个成就
    FIRST_SPECIAL_FOOD: 45, // 首个特殊食物
  },

  // 新手引导
  TUTORIAL: {
    ENABLED: true,
    SKIP_AFTER_SECONDS: 10, // 10秒后可跳过
    HIGHLIGHT_FIRST_FOOD: true, // 高亮首个食物
  },

  // 首局特殊配置
  FIRST_GAME: {
    START_WITH_INVINCIBLE: true, // 开局3秒无敌
    INVINCIBLE_DURATION: 3000,
    EXTRA_COINS: 10, // 首局额外金币
  },
} as const


// ============================================
// 7. 社交与分享配置
// ============================================

export const SOCIAL_CONFIG = {
  // 分享触发点
  SHARE_TRIGGERS: {
    HIGH_SCORE: true,     // 打破最高分时提示分享
    ACHIEVEMENT: true,    // 解锁成就时提示分享
    DAILY_COMPLETE: true, // 完成每日挑战时提示分享
  },

  // 分享奖励
  SHARE_REWARDS: {
    FREE_REVIVE: true,    // 分享获得免费复活
    BONUS_COINS: 20,      // 分享奖励金币
  },

  // 排行榜配置
  LEADERBOARD: {
    FRIENDS_MAX: 100,     // 好友榜最大显示
    WORLD_MAX: 100,       // 世界榜最大显示
    UPDATE_INTERVAL: 30000, // 排行榜刷新间隔 (ms)
  },
} as const


// ============================================
// 8. 广告配置 (激励视频)
// ============================================

export const AD_CONFIG = {
  // 广告位配置
  PLACEMENTS: {
    REVIVE: {
      enabled: true,
      cooldown: 0,        // 无冷却
      maxPerGame: 1,      // 每局最多1次
    },
    DOUBLE_COINS: {
      enabled: true,
      cooldown: 86400000, // 24小时冷却
      maxPerDay: 1,
    },
    DOUBLE_ACHIEVEMENT: {
      enabled: true,
      cooldown: 0,
      maxPerAchievement: 1,
    },
  },

  // 广告奖励倍率
  MULTIPLIERS: {
    REVIVE_CONTINUE: 1,   // 继续游戏
    COINS_DOUBLE: 2,      // 金币翻倍
    ACHIEVEMENT_DOUBLE: 2, // 成就奖励翻倍
  },
} as const


// ============================================
// 9. 统计数据结构
// ============================================

export interface PlayerStats {
  // 基础数据
  totalGames: number          // 总游戏次数
  totalScore: number          // 累计分数
  highScore: number           // 最高分
  maxLength: number           // 最长蛇身

  // 时间数据
  totalPlayTime: number       // 总游戏时长 (秒)
  longestSurvive: number      // 最长存活时间 (秒)

  // 食物数据
  totalFoodEaten: number      // 累计吃食物数
  specialFoodEaten: number    // 累计特殊食物数
  maxCombo: number            // 最大连击数

  // 社交数据
  totalShares: number         // 总分享次数
  revivesUsed: number         // 使用复活次数

  // 成就数据
  achievementsUnlocked: string[] // 已解锁成就ID列表

  // 经济数据
  totalCoinsEarned: number    // 累计获得金币
  totalCoinsSpent: number     // 累计消耗金币
  currentCoins: number        // 当前金币
}


// ============================================
// 10. 工具函数
// ============================================

/**
 * 计算复活费用
 */
export function calculateReviveCost(reviveCount: number): number {
  if (reviveCount === 0) return ECONOMY_CONFIG.COIN_COSTS.REVIVE_FIRST

  const { REVIVE_BASE, REVIVE_INCREMENT } = ECONOMY_CONFIG.COIN_COSTS
  return REVIVE_BASE + (reviveCount - 1) * REVIVE_INCREMENT
}

/**
 * 计算今日是否可领取双倍金币
 */
export function canClaimDoubleCoinsToday(lastClaimDate: number): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return lastClaimDate < today.getTime()
}

/**
 * 检查成就解锁条件
 */
export function checkAchievement(
  achievementId: string,
  stats: PlayerStats,
  currentGameStats: Partial<PlayerStats>
): boolean {
  const combinedStats = { ...stats, ...currentGameStats }

  switch (achievementId) {
    case 'score_100':
      return (currentGameStats.highScore ?? 0) >= 100
    case 'score_500':
      return (currentGameStats.highScore ?? 0) >= 500
    case 'score_1000':
      return (currentGameStats.highScore ?? 0) >= 1000
    case 'length_20':
      return (currentGameStats.maxLength ?? 0) >= 20
    case 'length_50':
      return (currentGameStats.maxLength ?? 0) >= 50
    case 'special_eat_5':
      return (currentGameStats.specialFoodEaten ?? 0) >= 5
    case 'invincible_eat_3':
      return true // 需要额外追踪无敌星星数量
    case 'combo_10':
      return (currentGameStats.maxCombo ?? 0) >= 10
    case 'share_first':
      return stats.totalShares > 0
    case 'survive_5min':
      return (currentGameStats.longestSurvive ?? 0) >= 300
    default:
      return false
  }
}
