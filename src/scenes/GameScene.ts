import Phaser from 'phaser'
import { GAME_SIZE, FOOD_CONFIG, STORAGE_KEYS, VISUAL_CONFIG } from '../config/GameConfig'
import { Snake, Direction } from '../entities/Snake'
import { FoodManager, FoodType } from '../entities/Food'
import { ParticleManager } from '../managers/ParticleManager'
import { InputManager } from '../managers/InputManager'

/**
 * 游戏主场景
 * 负责整合所有游戏模块，管理游戏循环
 */
export class GameScene extends Phaser.Scene {
  // 游戏实体
  private snake!: Snake
  private foodManager!: FoodManager

  // 管理器
  private particleManager!: ParticleManager
  private inputManager!: InputManager

  // 游戏状态
  private score: number = 0
  private highScore: number = 0
  private combo: number = 0
  private lastEatTime: number = 0
  private readonly COMBO_TIMEOUT = 2000 // 连击超时时间

  // UI元素
  private scoreText!: Phaser.GameObjects.Text
  private highScoreText!: Phaser.GameObjects.Text
  private comboText!: Phaser.GameObjects.Text

  // 背景网格
  private gridGraphics!: Phaser.GameObjects.Graphics

  constructor() {
    super({ key: 'GameScene' })
  }

  create(): void {
    // 初始化
    this.score = 0
    this.combo = 0
    this.highScore = parseInt(localStorage.getItem(STORAGE_KEYS.HIGH_SCORE) || '0', 10)

    // 创建背景
    this.createBackground()

    // 初始化管理器
    this.particleManager = new ParticleManager(this)
    this.inputManager = new InputManager(this)

    // 创建蛇
    const startX = Math.floor(GAME_SIZE.COLS / 4)
    const startY = Math.floor(GAME_SIZE.ROWS / 2)
    this.snake = new Snake(this, startX, startY)

    // 创建食物管理器
    this.foodManager = new FoodManager(this)
    this.foodManager.spawn(this.snake.getAllPositions())

    // 设置输入回调
    this.inputManager.onDirectionChange((direction) => {
      this.snake.setDirection(direction)
    })

    // 设置蛇死亡回调
    this.snake.onDeath(() => {
      this.handleGameOver()
    })

    // 创建UI
    this.createUI()

    // 启动游戏
    this.snake.startMoving()

    // 定时生成奖励食物
    this.time.addEvent({
      delay: FOOD_CONFIG.SPAWN_INTERVAL,
      callback: this.spawnBonusFood,
      callbackScope: this,
      loop: true
    })

    // 入场动画
    this.cameras.main.fadeIn(300)
  }

  /**
   * 创建背景
   */
  private createBackground(): void {
    // 主背景
    this.cameras.main.setBackgroundColor(VISUAL_CONFIG.BACKGROUND.PRIMARY)

    // 绘制网格
    this.gridGraphics = this.add.graphics()
    this.gridGraphics.lineStyle(1, VISUAL_CONFIG.BACKGROUND.GRID, 0.1)

    for (let x = 0; x <= GAME_SIZE.WIDTH; x += GAME_SIZE.GRID_SIZE) {
      this.gridGraphics.moveTo(x, 0)
      this.gridGraphics.lineTo(x, GAME_SIZE.HEIGHT)
    }

    for (let y = 0; y <= GAME_SIZE.HEIGHT; y += GAME_SIZE.GRID_SIZE) {
      this.gridGraphics.moveTo(0, y)
      this.gridGraphics.lineTo(GAME_SIZE.WIDTH, y)
    }

    this.gridGraphics.strokePath()

    // 边框
    const border = this.add.graphics()
    border.lineStyle(3, 0x4ade80, 0.5)
    border.strokeRect(0, 0, GAME_SIZE.WIDTH, GAME_SIZE.HEIGHT)
  }

  /**
   * 创建UI
   */
  private createUI(): void {
    // 分数背景
    const scoreBg = this.add.graphics()
    scoreBg.fillStyle(0x000000, 0.5)
    scoreBg.fillRoundedRect(10, 10, 180, 70, 10)
    scoreBg.setDepth(20)

    // 当前分数
    this.scoreText = this.add.text(20, 20, `分数: 0`, {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setDepth(21)

    // 最高分
    this.highScoreText = this.add.text(20, 50, `最高: ${this.highScore}`, {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: '#94a3b8'
    }).setDepth(21)

    // 连击显示（初始隐藏）
    this.comboText = this.add.text(GAME_SIZE.WIDTH / 2, 80, '', {
      fontFamily: 'Arial Black',
      fontSize: '28px',
      color: '#fbbf24'
    }).setOrigin(0.5).setDepth(21).setAlpha(0)
  }

  /**
   * 生成奖励食物
   */
  private spawnBonusFood(): void {
    if (this.snake.getIsAlive()) {
      this.foodManager.spawnBonus(this.snake.getAllPositions())
    }
  }

  /**
   * 游戏主更新循环
   */
  update(time: number): void {
    if (!this.snake.getIsAlive()) return

    // 检测食物碰撞
    const headPos = this.snake.getHeadPosition()
    const collision = this.foodManager.checkCollision(headPos.gridX, headPos.gridY)

    if (collision.hit) {
      this.handleEatFood(collision.type, time)
    }

    // 检测连击超时
    if (this.combo > 0 && time - this.lastEatTime > this.COMBO_TIMEOUT) {
      this.combo = 0
      this.hideCombo()
    }
  }

  /**
   * 处理吃到食物
   */
  private handleEatFood(type: FoodType, time: number): void {
    const isBonus = type === FoodType.BONUS
    const baseScore = this.foodManager.getScore(type)

    // 更新连击
    if (time - this.lastEatTime < this.COMBO_TIMEOUT) {
      this.combo++
    } else {
      this.combo = 1
    }
    this.lastEatTime = time

    // 计算最终分数（连击加成）
    const comboMultiplier = Math.min(1 + (this.combo - 1) * 0.1, 3) // 最高3倍
    const finalScore = Math.floor(baseScore * comboMultiplier)

    // 更新分数
    this.score += finalScore
    this.updateScoreDisplay()

    // 蛇增长
    this.snake.grow()

    // 获取蛇头世界坐标
    const headPos = this.snake.getHeadPosition()
    const worldX = headPos.gridX * GAME_SIZE.GRID_SIZE + 10
    const worldY = headPos.gridY * GAME_SIZE.GRID_SIZE + 10

    // 视觉效果
    const color = isBonus ? 0xfbbf24 : 0x4ade80
    this.particleManager.createEatEffect(worldX, worldY, color)
    this.particleManager.createScorePopup(worldX, worldY - 20, finalScore, isBonus)

    // 显示连击
    if (this.combo >= 3) {
      this.showCombo()
      this.particleManager.createComboEffect(GAME_SIZE.WIDTH / 2, GAME_SIZE.HEIGHT / 2, this.combo)
    }

    // 生成新食物
    this.foodManager.spawn(this.snake.getAllPositions())
  }

  /**
   * 更新分数显示
   */
  private updateScoreDisplay(): void {
    this.scoreText.setText(`分数: ${this.score}`)

    // 更新最高分
    if (this.score > this.highScore) {
      this.highScore = this.score
      this.highScoreText.setText(`最高: ${this.highScore}`)
      this.highScoreText.setColor('#4ade80')

      // 闪烁效果
      this.tweens.add({
        targets: this.highScoreText,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 100,
        yoyo: true
      })
    }
  }

  /**
   * 显示连击
   */
  private showCombo(): void {
    this.comboText.setText(`${this.combo}连击!`)

    if (this.comboText.alpha === 0) {
      this.tweens.add({
        targets: this.comboText,
        alpha: 1,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 200,
        ease: 'Back.easeOut'
      })
    }
  }

  /**
   * 隐藏连击
   */
  private hideCombo(): void {
    this.tweens.add({
      targets: this.comboText,
      alpha: 0,
      scaleX: 0.8,
      scaleY: 0.8,
      duration: 200
    })
  }

  /**
   * 处理游戏结束
   */
  private handleGameOver(): void {
    // 保存最高分
    if (this.score > this.highScore) {
      localStorage.setItem(STORAGE_KEYS.HIGH_SCORE, this.score.toString())
    }

    // 死亡效果
    const headPos = this.snake.getHeadPosition()
    const worldX = headPos.gridX * GAME_SIZE.GRID_SIZE + 10
    const worldY = headPos.gridY * GAME_SIZE.GRID_SIZE + 10
    this.particleManager.createDeathEffect(worldX, worldY)
    this.particleManager.createBorderFlash(0xef4444)

    // 延迟跳转
    this.time.delayedCall(1500, () => {
      this.scene.start('GameOverScene', {
        score: this.score,
        highScore: this.highScore
      })
    })
  }

  /**
   * 场景关闭清理
   */
  shutdown(): void {
    this.snake?.destroy()
    this.foodManager?.destroy()
    this.inputManager?.destroy()
  }
}
