import Phaser from 'phaser'
import { VISUAL_CONFIG } from '../config/GameConfig'

/**
 * 粒子效果管理器
 * 负责所有视觉特效的创建和管理
 */
export class ParticleManager {
  private scene: Phaser.Scene

  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }

  /**
   * 吃食物粒子效果
   */
  createEatEffect(x: number, y: number, color: number = 0x4ade80): void {
    const particles = this.scene.add.particles(x, y, 'particle', {
      speed: { min: 50, max: 150 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      lifespan: 400,
      tint: color,
      quantity: VISUAL_CONFIG.PARTICLES.EAT_COUNT,
      emitting: false
    })

    particles.explode()

    // 自动清理
    this.scene.time.delayedCall(500, () => {
      particles.destroy()
    })
  }

  /**
   * 死亡爆炸效果
   */
  createDeathEffect(x: number, y: number): void {
    // 多层粒子爆炸
    for (let i = 0; i < 3; i++) {
      const delay = i * 100

      this.scene.time.delayedCall(delay, () => {
        const particles = this.scene.add.particles(x, y, 'particle', {
          speed: { min: 100, max: 300 },
          angle: { min: 0, max: 360 },
          scale: { start: 1.5, end: 0 },
          lifespan: 600,
          tint: [0xef4444, 0xf59e0b, 0x8b5cf6],
          quantity: 10,
          emitting: false
        })

        particles.explode()

        this.scene.time.delayedCall(700, () => {
          particles.destroy()
        })
      })
    }
  }

  /**
   * 分数弹出效果
   */
  createScorePopup(x: number, y: number, score: number, isBonus: boolean = false): void {
    const color = isBonus ? '#fbbf24' : '#4ade80'
    const fontSize = isBonus ? '32px' : '24px'

    const scoreText = this.scene.add.text(x, y, `+${score}`, {
      fontFamily: 'Arial',
      fontSize,
      color,
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(100)

    // 弹出动画
    this.scene.tweens.add({
      targets: scoreText,
      y: y - 50,
      alpha: 0,
      scaleX: 1.5,
      scaleY: 1.5,
      duration: 800,
      ease: 'Power2',
      onComplete: () => {
        scoreText.destroy()
      }
    })
  }

  /**
   * 连击效果
   */
  createComboEffect(x: number, y: number, combo: number): void {
    if (combo < 3) return

    const comboText = this.scene.add.text(x, y, `${combo}连击!`, {
      fontFamily: 'Arial Black',
      fontSize: '36px',
      color: '#fbbf24',
      stroke: '#92400e',
      strokeThickness: 6
    }).setOrigin(0.5).setDepth(100)

    comboText.setScale(0)

    this.scene.tweens.add({
      targets: comboText,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 200,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: comboText,
          scaleX: 0,
          scaleY: 0,
          alpha: 0,
          duration: 300,
          delay: 500,
          onComplete: () => {
            comboText.destroy()
          }
        })
      }
    })
  }

  /**
   * 轨迹效果
   */
  createTrailEffect(x: number, y: number): void {
    const trail = this.scene.add.circle(x, y, 5, 0x4ade80, VISUAL_CONFIG.PARTICLES.TRAIL_ALPHA)
    trail.setDepth(1)

    this.scene.tweens.add({
      targets: trail,
      alpha: 0,
      scaleX: 0.1,
      scaleY: 0.1,
      duration: 300,
      onComplete: () => {
        trail.destroy()
      }
    })
  }

  /**
   * 屏幕边缘闪烁效果
   */
  createBorderFlash(color: number = 0xef4444): void {
    const { width, height } = this.scene.cameras.main
    const graphics = this.scene.add.graphics()
    graphics.lineStyle(8, color, 0.8)
    graphics.strokeRect(4, 4, width - 8, height - 8)
    graphics.setDepth(50)

    this.scene.tweens.add({
      targets: graphics,
      alpha: 0,
      duration: 300,
      onComplete: () => {
        graphics.destroy()
      }
    })
  }
}
