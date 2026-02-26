import Phaser from 'phaser'
import { GAME_SIZE, STORAGE_KEYS } from '../config/GameConfig'

/**
 * 主菜单场景
 */
export class MenuScene extends Phaser.Scene {
  private highScore: number = 0

  constructor() {
    super({ key: 'MenuScene' })
  }

  create(): void {
    const { width, height } = this.cameras.main

    // 读取最高分
    this.highScore = parseInt(localStorage.getItem(STORAGE_KEYS.HIGH_SCORE) || '0', 10)

    // 背景动画 - 浮动的装饰蛇
    this.createBackgroundAnimation()

    // 标题 - 带发光效果
    const title = this.add.text(width / 2, height / 3, '贪吃蛇', {
      fontFamily: 'Arial Black, Arial',
      fontSize: '64px',
      color: '#4ade80',
      stroke: '#166534',
      strokeThickness: 8,
      shadow: {
        offsetX: 0,
        offsetY: 0,
        color: '#4ade80',
        blur: 20,
        fill: true
      }
    }).setOrigin(0.5)

    // 标题浮动动画
    this.tweens.add({
      targets: title,
      y: height / 3 - 10,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    })

    // 副标题
    this.add.text(width / 2, height / 3 + 60, '豪华版', {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#94a3b8'
    }).setOrigin(0.5)

    // 最高分显示
    if (this.highScore > 0) {
      this.add.text(width / 2, height / 2, `最高分: ${this.highScore}`, {
        fontFamily: 'Arial',
        fontSize: '20px',
        color: '#fbbf24'
      }).setOrigin(0.5)
    }

    // 开始按钮
    const startButton = this.createButton(width / 2, height * 0.65, '开始游戏', () => {
      this.cameras.main.fadeOut(300, 0, 0, 0)
      this.time.delayedCall(300, () => {
        this.scene.start('GameScene')
      })
    })

    // 操作说明
    this.add.text(width / 2, height * 0.85, '方向键 / WASD / 触屏滑动 控制方向', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#64748b'
    }).setOrigin(0.5)

    // 入场动画
    this.cameras.main.fadeIn(500)
  }

  /**
   * 创建美化的按钮
   */
  private createButton(x: number, y: number, text: string, callback: () => void): Phaser.GameObjects.Container {
    const button = this.add.container(x, y)

    // 按钮背景
    const bg = this.add.graphics()
    bg.fillStyle(0x22c55e, 1)
    bg.fillRoundedRect(-100, -25, 200, 50, 12)
    button.add(bg)

    // 按钮文字
    const btnText = this.add.text(0, 0, text, {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5)
    button.add(btnText)

    // 交互区域
    const hitArea = this.add.rectangle(0, 0, 200, 50, 0x000000, 0)
    hitArea.setInteractive({ useHandCursor: true })
    button.add(hitArea)

    // 悬停效果
    hitArea.on('pointerover', () => {
      this.tweens.add({
        targets: button,
        scaleX: 1.05,
        scaleY: 1.05,
        duration: 100
      })
    })

    hitArea.on('pointerout', () => {
      this.tweens.add({
        targets: button,
        scaleX: 1,
        scaleY: 1,
        duration: 100
      })
    })

    hitArea.on('pointerdown', callback)

    return button
  }

  /**
   * 创建背景装饰动画
   */
  private createBackgroundAnimation(): void {
    const { width, height } = this.cameras.main

    // 创建多条装饰小蛇
    for (let i = 0; i < 5; i++) {
      const startX = Phaser.Math.Between(0, width)
      const startY = Phaser.Math.Between(0, height)
      const color = [0x4ade80, 0x22c55e, 0x16a34a, 0x86efac][Phaser.Math.Between(0, 3)]

      const snake = this.add.graphics()
      snake.fillStyle(color, 0.3)

      // 动画蛇身
      const segments: { x: number; y: number }[] = []
      for (let j = 0; j < 8; j++) {
        segments.push({ x: startX - j * 15, y: startY })
      }

      this.tweens.addCounter({
        from: 0,
        to: 100,
        duration: Phaser.Math.Between(3000, 6000),
        repeat: -1,
        onUpdate: (tween) => {
          const rawValue = tween.getValue()
          const value = (rawValue ?? 0) / 100
          snake.clear()
          snake.fillStyle(color, 0.2)

          segments.forEach((seg, idx) => {
            const offsetX = Math.sin(value * Math.PI * 2 + idx * 0.5) * 30
            const offsetY = Math.cos(value * Math.PI * 2 + idx * 0.3) * 20
            snake.fillCircle(seg.x + offsetX + (value * 200), seg.y + offsetY, 8 - idx * 0.5)
          })
        }
      })
    }
  }
}
