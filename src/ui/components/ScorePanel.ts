import Phaser from 'phaser'
import { GAME_SIZE } from '../../config/GameConfig'

/**
 * 分数面板组件
 * 显示当前分数、最高分、连击信息
 * 支持数字滚动动画效果
 */
export class ScorePanel extends Phaser.GameObjects.Container {
  // 分数文本
  private currentScoreText: Phaser.GameObjects.Text
  private highScoreText: Phaser.GameObjects.Text
  private comboText: Phaser.GameObjects.Text

  // 当前数值
  private currentScore: number = 0
  private highScore: number = 0
  private currentCombo: number = 0

  // 动画数值
  private displayScore: number = 0
  private scoreAnimationTween: Phaser.Tweens.Tween | null = null

  // 布局配置
  private readonly PANEL_PADDING = 20
  private readonly TEXT_SPACING = 15

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y)

    // 创建背景
    this.createBackground()

    // 创建当前分数标签
    const scoreLabel = scene.add.text(0, -40, '分数', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#94a3b8'
    })
    scoreLabel.setOrigin(0.5)
    this.add(scoreLabel)

    // 创建当前分数
    this.currentScoreText = scene.add.text(0, -10, '0', {
      fontSize: '48px',
      fontFamily: 'Arial',
      color: '#22c55e',
      fontStyle: 'bold'
    })
    this.currentScoreText.setOrigin(0.5)
    this.add(this.currentScoreText)

    // 创建最高分标签
    const highScoreLabel = scene.add.text(0, 35, '最高分', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#64748b'
    })
    highScoreLabel.setOrigin(0.5)
    this.add(highScoreLabel)

    // 创建最高分数值
    this.highScoreText = scene.add.text(0, 55, '0', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#f59e0b',
      fontStyle: 'bold'
    })
    this.highScoreText.setOrigin(0.5)
    this.add(this.highScoreText)

    // 创建连击文本（初始隐藏）
    this.comboText = scene.add.text(0, -80, '', {
      fontSize: '28px',
      fontFamily: 'Arial',
      color: '#ef4444',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4
    })
    this.comboText.setOrigin(0.5)
    this.comboText.setAlpha(0)
    this.add(this.comboText)

    scene.add.existing(this)
  }

  /**
   * 创建背景
   */
  private createBackground(): void {
    const background = this.scene.add.graphics()

    // 绘制半透明背景
    background.fillStyle(0x1e293b, 0.9)
    background.fillRoundedRect(-80, -60, 160, 140, 15)

    // 绘制边框
    background.lineStyle(2, 0x334155, 1)
    background.strokeRoundedRect(-80, -60, 160, 140, 15)

    this.add(background)
  }

  /**
   * 设置当前分数（带动画）
   */
  setScore(score: number, animated: boolean = true): this {
    const previousScore = this.currentScore
    this.currentScore = score

    if (animated) {
      // 取消之前的动画
      if (this.scoreAnimationTween) {
        this.scoreAnimationTween.stop()
      }

      // 数字滚动动画
      this.scoreAnimationTween = this.scene.tweens.addCounter({
        from: this.displayScore,
        to: score,
        duration: 500,
        ease: 'Power2',
        onUpdate: (tween) => {
          const value = tween.getValue()
          this.displayScore = Math.floor(value !== null ? value : 0)
          this.currentScoreText.setText(this.displayScore.toString())
        },
        onComplete: () => {
          this.displayScore = score
          this.currentScoreText.setText(score.toString())
        }
      })

      // 分数弹跳效果
      this.scene.tweens.add({
        targets: this.currentScoreText,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 150,
        yoyo: true,
        ease: 'Power2'
      })
    } else {
      this.displayScore = score
      this.currentScoreText.setText(score.toString())
    }

    // 检查是否打破最高分
    if (score > this.highScore && this.highScore > 0) {
      this.celebrateHighScore()
    }

    return this
  }

  /**
   * 设置最高分
   */
  setHighScore(highScore: number): this {
    this.highScore = highScore
    this.highScoreText.setText(highScore.toString())
    return this
  }

  /**
   * 显示连击效果
   */
  showCombo(combo: number): this {
    this.currentCombo = combo

    if (combo >= 3) {
      this.comboText.setText(`🔥 ${combo}连击!`)

      // 淡入动画
      this.scene.tweens.add({
        targets: this.comboText,
        alpha: 1,
        scaleX: 1.3,
        scaleY: 1.3,
        duration: 200,
        ease: 'Back.easeOut',
        onComplete: () => {
          // 恢复正常大小
          this.scene.tweens.add({
            targets: this.comboText,
            scaleX: 1,
            scaleY: 1,
            duration: 150
          })
        }
      })

      // 2秒后淡出
      this.scene.time.delayedCall(2000, () => {
        this.hideCombo()
      })
    }

    return this
  }

  /**
   * 隐藏连击提示
   */
  hideCombo(): this {
    this.scene.tweens.add({
      targets: this.comboText,
      alpha: 0,
      duration: 300,
      ease: 'Power2'
    })
    return this
  }

  /**
   * 庆祝打破最高分
   */
  private celebrateHighScore(): void {
    // 闪烁效果
    this.scene.tweens.add({
      targets: this.highScoreText,
      alpha: 0.5,
      duration: 100,
      yoyo: true,
      repeat: 3
    })

    // 放大效果
    this.scene.tweens.add({
      targets: this.highScoreText,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 200,
      yoyo: true,
      ease: 'Power2'
    })
  }

  /**
   * 获取当前分数
   */
  getScore(): number {
    return this.currentScore
  }

  /**
   * 重置面板
   */
  reset(): this {
    this.currentScore = 0
    this.displayScore = 0
    this.currentCombo = 0
    this.currentScoreText.setText('0')
    this.comboText.setAlpha(0)
    return this
  }

  /**
   * 销毁
   */
  destroy(): void {
    if (this.scoreAnimationTween) {
      this.scoreAnimationTween.stop()
      this.scoreAnimationTween = null
    }
    super.destroy()
  }
}
