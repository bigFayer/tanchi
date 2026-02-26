import Phaser from 'phaser'
import { GAME_SIZE, FOOD_CONFIG, ANIMATION_CONFIG } from '../config/GameConfig'

/**
 * 食物类型
 */
export enum FoodType {
  NORMAL = 'NORMAL',
  BONUS = 'BONUS'
}

/**
 * 食物数据结构
 */
interface FoodItem {
  sprite: Phaser.GameObjects.Sprite
  gridX: number
  gridY: number
  type: FoodType
  glow?: Phaser.GameObjects.Graphics
}

/**
 * 食物管理器 - 负责食物的生成、渲染和对象池管理
 */
export class FoodManager {
  private scene: Phaser.Scene
  private currentFood: FoodItem | null = null
  private bonusTimer: Phaser.Time.TimerEvent | null = null
  private usedPositions: Set<string> = new Set()

  // 对象池
  private foodPool: Phaser.GameObjects.Sprite[] = []

  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }

  /**
   * 生成新食物
   */
  spawn(snakePositions: Array<{ gridX: number; gridY: number }>): void {
    // 清除当前食物
    this.clearCurrentFood()

    // 找到可用位置
    const position = this.findAvailablePosition(snakePositions)
    if (!position) return

    // 使用格子中心坐标
    const worldX = this.gridToWorldCenter(position.gridX)
    const worldY = this.gridToWorldCenter(position.gridY)

    // 从对象池或创建新精灵
    let sprite: Phaser.GameObjects.Sprite
    if (this.foodPool.length > 0) {
      sprite = this.foodPool.pop()!
      sprite.setPosition(worldX, worldY)
      sprite.setTexture('food-normal')
      sprite.setActive(true)
      sprite.setVisible(true)
      sprite.setScale(1)
      sprite.setAlpha(1)
      sprite.setAngle(0)
    } else {
      sprite = this.scene.add.sprite(worldX, worldY, 'food-normal')
      sprite.setOrigin(0.5, 0.5)
    }

    sprite.setDepth(8)

    // 创建发光效果
    const glow = this.createGlowEffect(worldX, worldY, FOOD_CONFIG.COLORS[0])

    this.currentFood = {
      sprite,
      gridX: position.gridX,
      gridY: position.gridY,
      type: FoodType.NORMAL,
      glow
    }

    // 添加脉冲动画
    this.addPulseAnimation(sprite)

    // 生成动画
    sprite.setScale(0)
    this.scene.tweens.add({
      targets: sprite,
      scaleX: 1,
      scaleY: 1,
      duration: 200,
      ease: 'Back.easeOut'
    })
  }

  /**
   * 生成奖励食物
   */
  spawnBonus(snakePositions: Array<{ gridX: number; gridY: number }>): void {
    const position = this.findAvailablePosition(snakePositions)
    if (!position) return

    // 使用格子中心坐标
    const worldX = this.gridToWorldCenter(position.gridX)
    const worldY = this.gridToWorldCenter(position.gridY)

    let sprite: Phaser.GameObjects.Sprite
    if (this.foodPool.length > 0) {
      sprite = this.foodPool.pop()!
      sprite.setPosition(worldX, worldY)
      sprite.setTexture('food-bonus')
      sprite.setActive(true)
      sprite.setVisible(true)
      sprite.setScale(1)
      sprite.setAlpha(1)
      sprite.setAngle(0)
    } else {
      sprite = this.scene.add.sprite(worldX, worldY, 'food-bonus')
      sprite.setOrigin(0.5, 0.5)
    }

    sprite.setDepth(9)

    // 金色发光效果
    const glow = this.createGlowEffect(worldX, worldY, 0xfbbf24)

    this.currentFood = {
      sprite,
      gridX: position.gridX,
      gridY: position.gridY,
      type: FoodType.BONUS,
      glow
    }

    // 更强的脉冲动画
    this.scene.tweens.add({
      targets: sprite,
      scaleX: ANIMATION_CONFIG.FOOD_PULSE.SCALE_MAX,
      scaleY: ANIMATION_CONFIG.FOOD_PULSE.SCALE_MAX,
      duration: ANIMATION_CONFIG.FOOD_PULSE.DURATION,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    })

    // 旋转动画
    this.scene.tweens.add({
      targets: sprite,
      angle: 360,
      duration: 2000,
      repeat: -1
    })

    // 定时消失
    this.bonusTimer = this.scene.time.delayedCall(FOOD_CONFIG.BONUS_DURATION, () => {
      if (this.currentFood && this.currentFood.type === FoodType.BONUS) {
        this.clearCurrentFood()
      }
    })
  }

  /**
   * 找到可用位置
   */
  private findAvailablePosition(
    snakePositions: Array<{ gridX: number; gridY: number }>
  ): { gridX: number; gridY: number } | null {
    const snakeSet = new Set(snakePositions.map(p => `${p.gridX},${p.gridY}`))
    const maxAttempts = 100

    for (let i = 0; i < maxAttempts; i++) {
      const gridX = Phaser.Math.Between(1, GAME_SIZE.COLS - 2)
      const gridY = Phaser.Math.Between(1, GAME_SIZE.ROWS - 2)
      const key = `${gridX},${gridY}`

      if (!snakeSet.has(key) && !this.usedPositions.has(key)) {
        return { gridX, gridY }
      }
    }

    return null
  }

  /**
   * 网格坐标转世界坐标（格子中心）
   */
  private gridToWorldCenter(gridCoord: number): number {
    return gridCoord * GAME_SIZE.GRID_SIZE + GAME_SIZE.GRID_SIZE / 2
  }

  /**
   * 创建发光效果
   */
  private createGlowEffect(x: number, y: number, color: number): Phaser.GameObjects.Graphics {
    const glow = this.scene.add.graphics()
    glow.fillStyle(color, 0.3)
    glow.fillCircle(x, y, 15)
    glow.setDepth(7)

    // 发光脉冲
    this.scene.tweens.add({
      targets: glow,
      alpha: 0.1,
      duration: 500,
      yoyo: true,
      repeat: -1
    })

    return glow
  }

  /**
   * 添加脉冲动画
   */
  private addPulseAnimation(sprite: Phaser.GameObjects.Sprite): void {
    this.scene.tweens.add({
      targets: sprite,
      scaleX: ANIMATION_CONFIG.FOOD_PULSE.SCALE_MIN,
      scaleY: ANIMATION_CONFIG.FOOD_PULSE.SCALE_MIN,
      duration: ANIMATION_CONFIG.FOOD_PULSE.DURATION,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    })
  }

  /**
   * 检查是否被吃掉
   */
  checkCollision(headX: number, headY: number): { hit: boolean; type: FoodType } {
    if (!this.currentFood) {
      return { hit: false, type: FoodType.NORMAL }
    }

    if (headX === this.currentFood.gridX && headY === this.currentFood.gridY) {
      const type = this.currentFood.type
      this.clearCurrentFood()
      return { hit: true, type }
    }

    return { hit: false, type: FoodType.NORMAL }
  }

  /**
   * 获取分数
   */
  getScore(type: FoodType): number {
    return type === FoodType.BONUS ? FOOD_CONFIG.SCORE.BONUS : FOOD_CONFIG.SCORE.NORMAL
  }

  /**
   * 清除当前食物
   */
  private clearCurrentFood(): void {
    if (this.bonusTimer) {
      this.bonusTimer.destroy()
      this.bonusTimer = null
    }

    if (this.currentFood) {
      // 回收到对象池
      this.currentFood.sprite.setActive(false)
      this.currentFood.sprite.setVisible(false)
      this.currentFood.sprite.removeAllListeners()
      this.scene.tweens.killTweensOf(this.currentFood.sprite)
      this.foodPool.push(this.currentFood.sprite)

      if (this.currentFood.glow) {
        this.scene.tweens.killTweensOf(this.currentFood.glow)
        this.currentFood.glow.destroy()
      }

      this.currentFood = null
    }
  }

  /**
   * 获取当前食物位置（用于AI等功能）
   */
  getCurrentPosition(): { gridX: number; gridY: number } | null {
    if (!this.currentFood) return null
    return { gridX: this.currentFood.gridX, gridY: this.currentFood.gridY }
  }

  /**
   * 销毁管理器
   */
  destroy(): void {
    this.clearCurrentFood()
    this.foodPool.forEach(sprite => sprite.destroy())
    this.foodPool = []
    this.usedPositions.clear()
  }
}
