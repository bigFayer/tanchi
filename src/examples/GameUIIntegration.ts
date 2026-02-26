/**
 * UI 组件集成示例
 * 展示如何在现有 GameScene 中集成所有 UI 组件
 */

import { ScorePanel, SettingsPanel, AchievementPopup, PauseMenu, AchievementData } from '../ui'

/**
 * 在 GameScene 中添加此代码
 */
export class GameUIIntegration {
  private scene: Phaser.Scene
  private scorePanel!: ScorePanel
  private settingsPanel!: SettingsPanel
  private achievementPopup!: AchievementPopup
  private pauseMenu!: PauseMenu
  private isPaused: boolean = false

  constructor(scene: Phaser.Scene) {
    this.scene = scene
    this.setupUI()
    this.setupKeyboard()
  }

  /**
   * 初始化 UI
   */
  private setupUI(): void {
    const { width, height } = this.scene.scale

    // 1. 分数面板（左上角）
    this.scorePanel = new ScorePanel(this.scene, 100, 80)

    // 加载最高分
    const highScore = this.loadHighScore()
    this.scorePanel.setHighScore(highScore)

    // 2. 设置面板（初始隐藏）
    this.settingsPanel = new SettingsPanel(this.scene)

    // 3. 成就弹窗（初始隐藏）
    this.achievementPopup = new AchievementPopup(this.scene)

    // 4. 暂停菜单（初始隐藏）
    this.pauseMenu = new PauseMenu(this.scene, {
      onResume: () => {
        this.resumeGame()
      },
      onRestart: () => {
        this.restartGame()
      },
      onReturnToMenu: () => {
        this.returnToMenu()
      }
    })

    // 5. 暂停按钮（右上角）
    this.createPauseButton()
  }

  /**
   * 创建暂停按钮
   */
  private createPauseButton(): void {
    const { width } = this.scene.scale

    // 使用 Graphics 绘制暂停图标
    const pauseButton = this.scene.add.graphics()
    pauseButton.fillStyle(0xffffff, 0.8)
    pauseButton.fillRoundedRect(width - 50, 15, 8, 25, 2)
    pauseButton.fillRoundedRect(width - 35, 15, 8, 25, 2)

    // 设置交互区域
    const hitArea = new Phaser.Geom.Rectangle(width - 60, 10, 40, 35)
    pauseButton.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains)

    pauseButton.on('pointerdown', () => {
      this.pauseGame()
    })

    pauseButton.on('pointerover', () => {
      pauseButton.setAlpha(1)
    })

    pauseButton.on('pointerout', () => {
      pauseButton.setAlpha(0.8)
    })
  }

  /**
   * 设置键盘快捷键
   */
  private setupKeyboard(): void {
    this.scene.input.keyboard?.on('keydown-ESC', () => {
      if (this.isPaused) {
        this.resumeGame()
      } else {
        this.pauseGame()
      }
    })

    this.scene.input.keyboard?.on('keydown-P', () => {
      if (this.isPaused) {
        this.resumeGame()
      } else {
        this.pauseGame()
      }
    })
  }

  /**
   * 更新分数（在吃到食物时调用）
   */
  updateScore(score: number): void {
    this.scorePanel.setScore(score)

    // 检查是否打破记录
    if (score > this.scorePanel.getScore()) {
      this.saveHighScore(score)
    }
  }

  /**
   * 显示连击效果
   */
  showCombo(combo: number): void {
    this.scorePanel.showCombo(combo)
  }

  /**
   * 触发成就
   */
  triggerAchievement(achievement: AchievementData): void {
    this.achievementPopup.show(achievement)
  }

  /**
   * 暂停游戏
   */
  pauseGame(): void {
    this.isPaused = true
    this.pauseMenu.show()
  }

  /**
   * 继续游戏
   */
  resumeGame(): void {
    this.isPaused = false
    this.pauseMenu.hide()
  }

  /**
   * 重新开始游戏
   */
  restartGame(): void {
    this.scorePanel.reset()
    this.scene.scene.restart()
  }

  /**
   * 返回主菜单
   */
  returnToMenu(): void {
    this.scene.scene.start('MenuScene')
  }

  /**
   * 加载最高分
   */
  private loadHighScore(): number {
    try {
      const stored = localStorage.getItem('snake_high_score')
      return stored ? parseInt(stored, 10) : 0
    } catch {
      return 0
    }
  }

  /**
   * 保存最高分
   */
  private saveHighScore(score: number): void {
    try {
      localStorage.setItem('snake_high_score', score.toString())
    } catch (error) {
      console.error('保存最高分失败:', error)
    }
  }

  /**
   * 获取设置
   */
  getSettings() {
    return this.settingsPanel.getSettings()
  }

  /**
   * 销毁
   */
  destroy(): void {
    this.scorePanel.destroy()
    this.settingsPanel.destroy()
    this.achievementPopup.destroy()
    this.pauseMenu.destroy()
  }
}

/**
 * 在 GameScene 中的使用示例：
 *
 * // 在 create() 中
 * this.gameUI = new GameUIIntegration(this)
 *
 * // 在吃到食物时
 * this.gameUI.updateScore(this.score)
 *
 * // 在连击时
 * this.gameUI.showCombo(comboCount)
 *
 * // 在触发成就时
 * this.gameUI.triggerAchievement({
 *   id: 'first_food',
 *   title: '初次尝试',
 *   description: '吃掉第一个食物',
 *   icon: '🍎',
 *   rarity: 'common'
 * })
 */
