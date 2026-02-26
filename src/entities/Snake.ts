import Phaser from 'phaser'
import { GAME_SIZE, SNAKE_CONFIG, VISUAL_CONFIG } from '../config/GameConfig'

/**
 * 移动方向枚举
 */
export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT'
}

/**
 * 方向向量映射
 */
const DIRECTION_VECTORS: Record<Direction, { x: number; y: number }> = {
  [Direction.UP]: { x: 0, y: -1 },
  [Direction.DOWN]: { x: 0, y: 1 },
  [Direction.LEFT]: { x: -1, y: 0 },
  [Direction.RIGHT]: { x: 1, y: 0 }
}

/**
 * 相反方向映射
 */
const OPPOSITE_DIRECTION: Record<Direction, Direction> = {
  [Direction.UP]: Direction.DOWN,
  [Direction.DOWN]: Direction.UP,
  [Direction.LEFT]: Direction.RIGHT,
  [Direction.RIGHT]: Direction.LEFT
}

/**
 * 蛇身段数据结构
 */
interface SnakeSegment {
  sprite: Phaser.GameObjects.Sprite
  gridX: number
  gridY: number
}

/**
 * 蛇类 - 负责蛇的移动、渲染和状态管理
 * 使用对象池优化频繁的蛇身增删
 */
export class Snake {
  private scene: Phaser.Scene
  private segments: SnakeSegment[] = []
  private direction: Direction = Direction.RIGHT
  private nextDirection: Direction = Direction.RIGHT
  private moveTimer: Phaser.Time.TimerEvent | null = null
  private moveInterval: number
  private isAlive: boolean = true
  private onDeathCallback: (() => void) | null = null

  // 对象池
  private bodyPool: Phaser.GameObjects.Sprite[] = []

  constructor(scene: Phaser.Scene, startX: number, startY: number) {
    this.scene = scene
    this.moveInterval = SNAKE_CONFIG.BASE_SPEED

    // 初始化蛇身
    for (let i = 0; i < SNAKE_CONFIG.INITIAL_LENGTH; i++) {
      this.addSegment(startX - i, startY, i === 0)
    }
  }

  /**
   * 添加蛇身段
   */
  private addSegment(gridX: number, gridY: number, isHead: boolean = false): void {
    // 计算格子中心坐标（确保旋转时不会偏移）
    const worldX = this.gridToWorldCenter(gridX)
    const worldY = this.gridToWorldCenter(gridY)

    let sprite: Phaser.GameObjects.Sprite

    // 优先从对象池获取
    if (this.bodyPool.length > 0) {
      sprite = this.bodyPool.pop()!
      sprite.setPosition(worldX, worldY)
      sprite.setTexture(isHead ? 'snake-head' : 'snake-body')
      sprite.setActive(true)
      sprite.setVisible(true)
      // 重置角度（从对象池取出时可能残留旋转）
      sprite.setAngle(0)
    } else {
      sprite = this.scene.add.sprite(worldX, worldY, isHead ? 'snake-head' : 'snake-body')
      // 设置原点为中心，这样旋转时不会偏移
      sprite.setOrigin(0.5, 0.5)
    }

    // 设置深度
    sprite.setDepth(isHead ? 10 : 5)

    this.segments.push({
      sprite,
      gridX,
      gridY
    })
  }

  /**
   * 网格坐标转世界坐标（格子中心）
   */
  private gridToWorldCenter(gridCoord: number): number {
    return gridCoord * GAME_SIZE.GRID_SIZE + GAME_SIZE.GRID_SIZE / 2
  }

  /**
   * 开始移动
   */
  startMoving(): void {
    this.moveTimer = this.scene.time.addEvent({
      delay: this.moveInterval,
      callback: this.move,
      callbackScope: this,
      loop: true
    })
  }

  /**
   * 停止移动
   */
  stopMoving(): void {
    if (this.moveTimer) {
      this.moveTimer.destroy()
      this.moveTimer = null
    }
  }

  /**
   * 移动逻辑 - 核心算法
   */
  private move(): void {
    if (!this.isAlive) return

    // 更新方向
    this.direction = this.nextDirection

    const head = this.segments[0]
    const vector = DIRECTION_VECTORS[this.direction]

    // 计算新头部位置
    const newGridX = head.gridX + vector.x
    const newGridY = head.gridY + vector.y

    // 边界检测
    if (this.checkWallCollision(newGridX, newGridY)) {
      this.die()
      return
    }

    // 自身碰撞检测
    if (this.checkSelfCollision(newGridX, newGridY)) {
      this.die()
      return
    }

    // 更新蛇头朝向（在移动前旋转，避免位置偏移）
    this.updateHeadRotation(this.direction)

    // 移动蛇身（从尾部开始更新）
    for (let i = this.segments.length - 1; i > 0; i--) {
      const current = this.segments[i]
      const prev = this.segments[i - 1]

      current.gridX = prev.gridX
      current.gridY = prev.gridY
      current.sprite.setPosition(this.gridToWorldCenter(current.gridX), this.gridToWorldCenter(current.gridY))
    }

    // 更新蛇头位置
    head.gridX = newGridX
    head.gridY = newGridY
    head.sprite.setPosition(this.gridToWorldCenter(newGridX), this.gridToWorldCenter(newGridY))
  }

  /**
   * 更新蛇头旋转角度
   */
  private updateHeadRotation(direction: Direction): void {
    const head = this.segments[0].sprite
    const rotations: Record<Direction, number> = {
      [Direction.RIGHT]: 0,
      [Direction.DOWN]: 90,
      [Direction.LEFT]: 180,
      [Direction.UP]: 270
    }
    head.setAngle(rotations[direction])
  }

  /**
   * 墙壁碰撞检测
   */
  private checkWallCollision(gridX: number, gridY: number): boolean {
    return gridX < 0 || gridX >= GAME_SIZE.COLS || gridY < 0 || gridY >= GAME_SIZE.ROWS
  }

  /**
   * 自身碰撞检测
   */
  private checkSelfCollision(gridX: number, gridY: number): boolean {
    // 跳过第一节（因为还未移动）
    for (let i = 1; i < this.segments.length; i++) {
      if (this.segments[i].gridX === gridX && this.segments[i].gridY === gridY) {
        return true
      }
    }
    return false
  }

  /**
   * 设置移动方向
   */
  setDirection(newDirection: Direction): void {
    // 防止反向移动
    if (OPPOSITE_DIRECTION[newDirection] === this.direction) {
      return
    }
    this.nextDirection = newDirection
  }

  /**
   * 增长蛇身
   */
  grow(): void {
    const tail = this.segments[this.segments.length - 1]
    this.addSegment(tail.gridX, tail.gridY)

    // 加速
    if (this.moveInterval > SNAKE_CONFIG.MIN_SPEED) {
      this.moveInterval -= SNAKE_CONFIG.SPEED_INCREMENT
      this.stopMoving()
      this.startMoving()
    }
  }

  /**
   * 获取蛇头位置
   */
  getHeadPosition(): { gridX: number; gridY: number } {
    const head = this.segments[0]
    return { gridX: head.gridX, gridY: head.gridY }
  }

  /**
   * 获取所有蛇身位置（用于碰撞检测）
   */
  getAllPositions(): Array<{ gridX: number; gridY: number }> {
    return this.segments.map(seg => ({ gridX: seg.gridX, gridY: seg.gridY }))
  }

  /**
   * 检查位置是否被蛇身占据
   */
  occupiesPosition(gridX: number, gridY: number): boolean {
    return this.segments.some(seg => seg.gridX === gridX && seg.gridY === gridY)
  }

  /**
   * 蛇死亡
   */
  private die(): void {
    this.isAlive = false
    this.stopMoving()

    // 死亡动画
    this.scene.cameras.main.shake(
      VISUAL_CONFIG.CAMERA.SHAKE_DURATION,
      VISUAL_CONFIG.CAMERA.SHAKE_INTENSITY
    )

    // 蛇身闪烁
    this.segments.forEach((seg, index) => {
      this.scene.tweens.add({
        targets: seg.sprite,
        alpha: 0,
        duration: 200,
        delay: index * 50,
        yoyo: true,
        repeat: 2
      })
    })

    // 延迟回调
    this.scene.time.delayedCall(800, () => {
      if (this.onDeathCallback) {
        this.onDeathCallback()
      }
    })
  }

  /**
   * 设置死亡回调
   */
  onDeath(callback: () => void): void {
    this.onDeathCallback = callback
  }

  /**
   * 获取蛇身长度
   */
  getLength(): number {
    return this.segments.length
  }

  /**
   * 检查是否存活
   */
  getIsAlive(): boolean {
    return this.isAlive
  }

  /**
   * 销毁蛇（回收对象池）
   */
  destroy(): void {
    this.stopMoving()
    this.segments.forEach(seg => {
      seg.sprite.setActive(false)
      seg.sprite.setVisible(false)
      this.bodyPool.push(seg.sprite)
    })
    this.segments = []
  }
}
