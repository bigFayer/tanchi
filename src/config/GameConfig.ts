/**
 * 游戏全局配置
 * 所有数值集中管理，便于调参
 */

// 游戏尺寸配置
export const GAME_SIZE = {
  WIDTH: 800,
  HEIGHT: 600,
  GRID_SIZE: 20,        // 网格单元大小
  COLS: 40,             // 横向格子数
  ROWS: 30              // 纵向格子数
} as const

// 蛇的配置
export const SNAKE_CONFIG = {
  INITIAL_LENGTH: 3,    // 初始长度
  BASE_SPEED: 150,      // 基础移动间隔(ms)
  SPEED_INCREMENT: 5,   // 每吃一个食物速度提升(ms)
  MIN_SPEED: 60,        // 最快速度限制(ms)
  COLORS: {
    HEAD: 0x4ade80,     // 蛇头颜色 - 翠绿
    BODY: 0x22c55e,     // 蛇身颜色 - 绿色
    GRADIENT: true      // 是否启用渐变
  }
} as const

// 食物配置
export const FOOD_CONFIG = {
  COLORS: [              // 食物颜色池
    0xef4444,            // 红色
    0xf59e0b,            // 橙色
    0x8b5cf6,            // 紫色
    0x06b6d4,            // 青色
  ],
  SCORE: {
    NORMAL: 10,          // 普通食物分数
    BONUS: 50            // 奖励食物分数
  },
  SPAWN_INTERVAL: 5000,  // 奖励食物出现间隔(ms)
  BONUS_DURATION: 3000   // 奖励食物持续时间(ms)
} as const

// 视觉效果配置
export const VISUAL_CONFIG = {
  BACKGROUND: {
    PRIMARY: 0x0f172a,   // 主背景色
    SECONDARY: 0x1e293b, // 次背景色
    GRID: 0x334155       // 网格线颜色
  },
  PARTICLES: {
    EAT_COUNT: 8,        // 吃食物粒子数量
    DEATH_COUNT: 30,     // 死亡粒子数量
    TRAIL_ALPHA: 0.3     // 轨迹透明度
  },
  CAMERA: {
    SHAKE_INTENSITY: 0.01,
    SHAKE_DURATION: 100
  }
} as const

// 动画配置
export const ANIMATION_CONFIG = {
  TWEEN_EASE: 'Power2',
  SCORE_POP: {
    DURATION: 800,
    Y_OFFSET: -50
  },
  FOOD_PULSE: {
    SCALE_MIN: 0.8,
    SCALE_MAX: 1.2,
    DURATION: 500
  }
} as const

// 存档Key
export const STORAGE_KEYS = {
  HIGH_SCORE: 'snake_high_score',
  SETTINGS: 'snake_settings'
} as const
