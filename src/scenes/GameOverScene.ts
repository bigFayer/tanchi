import Phaser from 'phaser'
import { GAME_SIZE, STORAGE_KEYS } from '../config/GameConfig'

/**
 * 游戏结束场景数据
 */
interface GameOverData {
  score: number
  highScore: number
}

/**
 * 游戏结束场景
 */
export class GameOverScene extends Phaser.Scene {
  private score: number = 0
  private highScore: number = 0

  constructor() {
    super({ key: 'GameOverScene' })
  }

  init(data: GameOverData): void {
    this.score = data.score || 0
    this.highScore = data.highScore || 0
  }

  create(): void {
    const { width, height } = this.cameras.main
    const isNewRecord = this.score >= this.highScore && this.score > 0

    // 半透明背景
    const overlay = this.add.graphics()
    overlay.fillStyle(0x000000, 0.8)
    overlay.fillRect(0, 0, width, height)

    // 游戏结束标题
    const titleText = isNewRecord ? '新纪录!' : '游戏结束'
    const titleColor = isNewRecord ? '#fbbf24' : '#ef4444'

    const title = this.add.text(width / 2, height / 3 - 50, titleText, {
      fontFamily: 'Arial Black, Arial',
      fontSize: '56px',
      color: titleColor,
      stroke: isNewRecord ? '#92400e' : '#7f1d1d',
      strokeThickness: 6
    }).setOrigin(0.5)

    // 标题动画
    if (isNewRecord) {
      this.tweens.add({
        targets: title,
        scaleX: 1.1,
        scaleY: 1.1,
        duration: 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      })

      // 金色粒子庆祝效果
      this.createCelebration(width / 2, height / 3 - 50)
    }

    // 分数显示
    this.createScoreDisplay(width / 2, height / 2)

    // 按钮
    this.createButton(width / 2, height * 0.7, '再来一局', () => {
      this.cameras.main.fadeOut(200, 0, 0, 0)
      this.time.delayedCall(200, () => {
        this.scene.start('GameScene')
      })
    })

    this.createButton(width / 2, height * 0.8, '返回菜单', () => {
      this.cameras.main.fadeOut(200, 0, 0, 0)
      this.time.delayedCall(200, () => {
        this.scene.start('MenuScene')
      })
    })

    // 入场动画
    this.cameras.main.fadeIn(300)
  }

  /**
   * 创建分数显示
   */
  private createScoreDisplay(x: number, y: number): void {
    // 分数背景
    const bg = this.add.graphics()
    bg.fillStyle(0x1e293b, 1)
    bg.fillRoundedRect(x - 120, y - 50, 240, 100, 15)

    // 当前分数
    this.add.text(x, y - 20, `得分`, {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#94a3b8'
    }).setOrigin(0.5)

    const scoreText = this.add.text(x, y + 15, `${this.score}`, {
      fontFamily: 'Arial Black',
      fontSize: '42px',
      color: '#4ade80'
    }).setOrigin(0.5)

    // 分数弹出动画
    scoreText.setScale(0)
    this.tweens.add({
      targets: scoreText,
      scaleX: 1,
      scaleY: 1,
      duration: 300,
      delay: 200,
      ease: 'Back.easeOut'
    })

    // 最高分
    if (this.highScore > 0) {
      this.add.text(x, y + 60, `最高分: ${this.highScore}`, {
        fontFamily: 'Arial',
        fontSize: '16px',
        color: '#64748b'
      }).setOrigin(0.5)
    }
  }

  /**
   * 创建按钮
   */
  private createButton(x: number, y: number, text: string, callback: () => void): Phaser.GameObjects.Container {
    const button = this.add.container(x, y)

    // 按钮背景
    const bg = this.add.graphics()
    bg.fillStyle(0x4ade80, 1)
    bg.fillRoundedRect(-90, -22, 180, 44, 10)
    button.add(bg)

    // 按钮文字
    const btnText = this.add.text(0, 0, text, {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5)
    button.add(btnText)

    // 交互区域
    const hitArea = this.add.rectangle(0, 0, 180, 44, 0x000000, 0)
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
   * 创建庆祝粒子效果
   */
  private createCelebration(x: number, y: number): void {
    // 创建多个彩色粒子
    const colors = [0xfbbf24, 0xf59e0b, 0xef4444, 0x4ade80, 0x8b5cf6]

    for (let i = 0; i < 20; i++) {
      const delay = Phaser.Math.Between(0, 500)
      const angle = Phaser.Math.Between(0, 360)
      const distance = Phaser.Math.Between(100, 200)
      const color = colors[Phaser.Math.Between(0, colors.length - 1)]

      const particle = this.add.circle(x, y, Phaser.Math.Between(4, 8), color)

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle * Math.PI / 180) * distance,
        y: y + Math.sin(angle * Math.PI / 180) * distance,
        alpha: 0,
        scaleX: 0,
        scaleY: 0,
        duration: Phaser.Math.Between(800, 1500),
        delay,
        ease: 'Power2',
        onComplete: () => particle.destroy()
      })
    }
  }
}
