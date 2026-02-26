import Phaser from 'phaser'
import { Direction } from '../entities/Snake'

/**
 * 输入管理器
 * 统一处理键盘、触屏滑动输入
 */
export class InputManager {
  private scene: Phaser.Scene
  private directionCallback: ((direction: Direction) => void) | null = null
  private currentDirection: Direction = Direction.RIGHT

  // 触屏滑动检测
  private touchStartX: number = 0
  private touchStartY: number = 0
  private readonly SWIPE_THRESHOLD = 30

  constructor(scene: Phaser.Scene) {
    this.scene = scene
    this.setupKeyboard()
    this.setupTouch()
  }

  /**
   * 设置键盘输入
   */
  private setupKeyboard(): void {
    this.scene.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      let newDirection: Direction | null = null

      switch (event.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          newDirection = Direction.UP
          break
        case 'ArrowDown':
        case 's':
        case 'S':
          newDirection = Direction.DOWN
          break
        case 'ArrowLeft':
        case 'a':
        case 'A':
          newDirection = Direction.LEFT
          break
        case 'ArrowRight':
        case 'd':
        case 'D':
          newDirection = Direction.RIGHT
          break
      }

      if (newDirection && this.directionCallback) {
        this.currentDirection = newDirection
        this.directionCallback(newDirection)
      }
    })
  }

  /**
   * 设置触屏滑动输入
   */
  private setupTouch(): void {
    this.scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.touchStartX = pointer.x
      this.touchStartY = pointer.y
    })

    this.scene.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const deltaX = pointer.x - this.touchStartX
      const deltaY = pointer.y - this.touchStartY

      // 判断滑动方向
      if (Math.abs(deltaX) > this.SWIPE_THRESHOLD || Math.abs(deltaY) > this.SWIPE_THRESHOLD) {
        let newDirection: Direction

        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          // 水平滑动
          newDirection = deltaX > 0 ? Direction.RIGHT : Direction.LEFT
        } else {
          // 垂直滑动
          newDirection = deltaY > 0 ? Direction.DOWN : Direction.UP
        }

        if (this.directionCallback) {
          this.currentDirection = newDirection
          this.directionCallback(newDirection)
        }
      }
    })
  }

  /**
   * 设置方向变化回调
   */
  onDirectionChange(callback: (direction: Direction) => void): void {
    this.directionCallback = callback
  }

  /**
   * 获取当前方向
   */
  getCurrentDirection(): Direction {
    return this.currentDirection
  }

  /**
   * 重置方向
   */
  reset(direction: Direction = Direction.RIGHT): void {
    this.currentDirection = direction
  }

  /**
   * 销毁
   */
  destroy(): void {
    this.scene.input.keyboard?.off('keydown')
    this.scene.input.off('pointerdown')
    this.scene.input.off('pointerup')
  }
}
