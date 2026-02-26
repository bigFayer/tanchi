/**
 * 微信小游戏存储适配器
 * 统一封装本地存储 API
 */

declare const wx: any

import { isWeChatMiniGame } from './WeChatAdapter'

/**
 * 存储适配器
 * 提供微信小游戏和 Web 环境的统一存储接口
 */
export class StorageAdapter {
  private static instance: StorageAdapter | null = null
  private isWeChat: boolean

  private constructor() {
    this.isWeChat = isWeChatMiniGame()
  }

  /**
   * 获取单例实例
   */
  static getInstance(): StorageAdapter {
    if (!StorageAdapter.instance) {
      StorageAdapter.instance = new StorageAdapter()
    }
    return StorageAdapter.instance
  }

  /**
   * 存储数据
   */
  setItem(key: string, value: any): boolean {
    try {
      const data = JSON.stringify(value)
      if (this.isWeChat) {
        wx.setStorageSync(key, data)
      } else {
        localStorage.setItem(key, data)
      }
      return true
    } catch (error) {
      console.error(`[Storage] 保存失败: ${key}`, error)
      return false
    }
  }

  /**
   * 读取数据
   */
  getItem<T = any>(key: string, defaultValue: T | null = null): T | null {
    try {
      let data: string | null = null
      if (this.isWeChat) {
        data = wx.getStorageSync(key)
      } else {
        data = localStorage.getItem(key)
      }

      if (data === null || data === undefined || data === '') {
        return defaultValue
      }

      return JSON.parse(data) as T
    } catch (error) {
      console.error(`[Storage] 读取失败: ${key}`, error)
      return defaultValue
    }
  }

  /**
   * 删除数据
   */
  removeItem(key: string): boolean {
    try {
      if (this.isWeChat) {
        wx.removeStorageSync(key)
      } else {
        localStorage.removeItem(key)
      }
      return true
    } catch (error) {
      console.error(`[Storage] 删除失败: ${key}`, error)
      return false
    }
  }

  /**
   * 清空所有数据
   */
  clear(): boolean {
    try {
      if (this.isWeChat) {
        wx.clearStorageSync()
      } else {
        localStorage.clear()
      }
      return true
    } catch (error) {
      console.error('[Storage] 清空失败', error)
      return false
    }
  }

  /**
   * 获取所有键
   */
  getAllKeys(): string[] {
    try {
      if (this.isWeChat) {
        const info = wx.getStorageInfoSync()
        return info.keys || []
      } else {
        const keys: string[] = []
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key) keys.push(key)
        }
        return keys
      }
    } catch (error) {
      console.error('[Storage] 获取键列表失败', error)
      return []
    }
  }

  /**
   * 获取存储信息
   */
  getStorageInfo(): { keys: string[]; currentSize: number; limitSize: number } {
    try {
      if (this.isWeChat) {
        const info = wx.getStorageInfoSync()
        return {
          keys: info.keys || [],
          currentSize: info.currentSize || 0,
          limitSize: info.limitSize || 10240
        }
      } else {
        let currentSize = 0
        const keys = this.getAllKeys()
        keys.forEach(key => {
          const value = localStorage.getItem(key)
          if (value) {
            currentSize += value.length * 2 // UTF-16 字符
          }
        })
        return {
          keys,
          currentSize: Math.ceil(currentSize / 1024), // KB
          limitSize: 5120 // 5MB 限制
        }
      }
    } catch (error) {
      console.error('[Storage] 获取存储信息失败', error)
      return { keys: [], currentSize: 0, limitSize: 10240 }
    }
  }
}

// 导出单例
export const storageAdapter = StorageAdapter.getInstance()

/**
 * 游戏存档数据结构
 */
export interface GameSaveData {
  // 玩家数据
  highScore: number
  totalGames: number
  totalScore: number
  maxLength: number

  // 成就
  unlockedAchievements: string[]

  // 设置
  soundEnabled: boolean
  vibrationEnabled: boolean

  // 每日挑战
  lastChallengeDate: string
  completedChallenges: string[]

  // 统计
  totalFoodEaten: number
  totalPlayTime: number
  maxCombo: number

  // 版本
  version: string
}

/**
 * 默认存档数据
 */
export const DEFAULT_SAVE_DATA: GameSaveData = {
  highScore: 0,
  totalGames: 0,
  totalScore: 0,
  maxLength: 3,
  unlockedAchievements: [],
  soundEnabled: true,
  vibrationEnabled: true,
  lastChallengeDate: '',
  completedChallenges: [],
  totalFoodEaten: 0,
  totalPlayTime: 0,
  maxCombo: 0,
  version: '1.0.0'
}

/**
 * 存档管理器
 */
export class SaveDataManager {
  private static instance: SaveDataManager | null = null
  private static readonly SAVE_KEY = 'snake_deluxe_save'
  private data: GameSaveData
  private storage: StorageAdapter

  private constructor() {
    this.storage = StorageAdapter.getInstance()
    this.data = this.load()
  }

  static getInstance(): SaveDataManager {
    if (!SaveDataManager.instance) {
      SaveDataManager.instance = new SaveDataManager()
    }
    return SaveDataManager.instance
  }

  /**
   * 加载存档
   */
  private load(): GameSaveData {
    const saved = this.storage.getItem<GameSaveData>(SaveDataManager.SAVE_KEY)
    if (saved) {
      // 合并默认值，确保新增字段有默认值
      return { ...DEFAULT_SAVE_DATA, ...saved }
    }
    return { ...DEFAULT_SAVE_DATA }
  }

  /**
   * 保存存档
   */
  save(): boolean {
    return this.storage.setItem(SaveDataManager.SAVE_KEY, this.data)
  }

  /**
   * 获取存档数据
   */
  getData(): Readonly<GameSaveData> {
    return this.data
  }

  /**
   * 更新存档数据
   */
  update(updates: Partial<GameSaveData>): boolean {
    this.data = { ...this.data, ...updates }
    return this.save()
  }

  /**
   * 更新最高分
   */
  updateHighScore(score: number): boolean {
    if (score > this.data.highScore) {
      return this.update({ highScore: score })
    }
    return false
  }

  /**
   * 记录游戏结束
   */
  recordGameEnd(score: number, length: number, combo: number): void {
    const updates: Partial<GameSaveData> = {
      totalGames: this.data.totalGames + 1,
      totalScore: this.data.totalScore + score,
      totalFoodEaten: this.data.totalFoodEaten + (length - 3)
    }

    if (score > this.data.highScore) {
      updates.highScore = score
    }

    if (length > this.data.maxLength) {
      updates.maxLength = length
    }

    if (combo > this.data.maxCombo) {
      updates.maxCombo = combo
    }

    this.update(updates)
  }

  /**
   * 解锁成就
   */
  unlockAchievement(achievementId: string): boolean {
    if (this.data.unlockedAchievements.includes(achievementId)) {
      return false
    }

    const updated = [...this.data.unlockedAchievements, achievementId]
    return this.update({ unlockedAchievements: updated })
  }

  /**
   * 重置存档
   */
  reset(): boolean {
    this.data = { ...DEFAULT_SAVE_DATA }
    return this.save()
  }
}

// 导出存档管理器单例
export const saveDataManager = SaveDataManager.getInstance()
