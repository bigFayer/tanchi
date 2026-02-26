import Phaser from 'phaser'

/**
 * 成就数据接口
 */
export interface AchievementData {
  id: string
  title: string
  description: string
  icon: string // 图标标识（可用 emoji 或 sprite key）
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
}

/**
 * 成就弹窗
 * 显示成就图标、名称、描述
 * 带入场/退场动画
 */
export class AchievementPopup extends Phaser.GameObjects.Container {
  private background: Phaser.GameObjects.Graphics
  private iconContainer: Phaser.GameObjects.Container
  private titleText: Phaser.GameObjects.Text
  private descriptionText: Phaser.GameObjects.Text
  private rarityText: Phaser.GameObjects.Text

  private readonly POPUP_WIDTH = 300
  private readonly POPUP_HEIGHT = 100
  private displayDuration: number = 3000 // 默认显示3秒
  private hideTimer: Phaser.Time.TimerEvent | null = null

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0)

    // 初始位置在屏幕上方外
    const { width } = scene.scale
    this.setPosition(width / 2, -this.POPUP_HEIGHT)

    // 创建背景
    this.background = scene.add.graphics()
    this.add(this.background)

    // 创建图标容器
    this.iconContainer = scene.add.container(-100, 0)
    this.add(this.iconContainer)

    // 创建标题
    this.titleText = scene.add.text(20, -20, '', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    })
    this.titleText.setOrigin(0, 0.5)
    this.add(this.titleText)

    // 创建描述
    this.descriptionText = scene.add.text(20, 10, '', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#94a3b8'
    })
    this.descriptionText.setOrigin(0, 0.5)
    this.add(this.descriptionText)

    // 创建稀有度标签
    this.rarityText = scene.add.text(20, 35, '', {
      fontSize: '12px',
      fontFamily: 'Arial',
      fontStyle: 'bold'
    })
    this.rarityText.setOrigin(0, 0.5)
    this.add(this.rarityText)

    // 默认隐藏
    this.setVisible(false)
    this.setAlpha(0)

    scene.add.existing(this)
  }

  /**
   * 显示成就弹窗
   */
  show(achievement: AchievementData, duration?: number): this {
    // 取消之前的定时器
    if (this.hideTimer) {
      this.hideTimer.destroy()
    }

    // 设置显示时长
    if (duration) {
      this.displayDuration = duration
    }

    // 更新内容
    this.updateContent(achievement)

    // 显示容器
    this.setVisible(true)

    // 入场动画
    this.playEnterAnimation()

    // 设置自动隐藏
    this.hideTimer = this.scene.time.delayedCall(this.displayDuration, () => {
      this.hide()
    })

    return this
  }

  /**
   * 更新成就内容
   */
  private updateContent(achievement: AchievementData): void {
    // 清空背景
    this.background.clear()

    // 获取稀有度配置
    const rarityConfig = this.getRarityConfig(achievement.rarity)

    // 绘制背景
    this.background.fillStyle(rarityConfig.bgColor, 0.95)
    this.background.fillRoundedRect(
      -this.POPUP_WIDTH / 2,
      -this.POPUP_HEIGHT / 2,
      this.POPUP_WIDTH,
      this.POPUP_HEIGHT,
      15
    )

    // 绘制边框
    this.background.lineStyle(3, rarityConfig.borderColor, 1)
    this.background.strokeRoundedRect(
      -this.POPUP_WIDTH / 2,
      -this.POPUP_HEIGHT / 2,
      this.POPUP_WIDTH,
      this.POPUP_HEIGHT,
      15
    )

    // 绘制左侧装饰条
    this.background.fillStyle(rarityConfig.borderColor, 1)
    this.background.fillRoundedRect(
      -this.POPUP_WIDTH / 2,
      -this.POPUP_HEIGHT / 2,
      8,
      this.POPUP_HEIGHT,
      { tl: 15, bl: 15, tr: 0, br: 0 }
    )

    // 创建图标
    this.createIcon(achievement.icon, rarityConfig.borderColor)

    // 更新文本
    this.titleText.setText(achievement.title)
    this.descriptionText.setText(achievement.description)

    // 更新稀有度标签
    this.rarityText.setText(rarityConfig.label)
    this.rarityText.setColor(rarityConfig.textColor)
  }

  /**
   * 创建成就图标
   */
  private createIcon(iconKey: string, color: number): void {
    this.iconContainer.removeAll(true)

    // 图标背景圆圈
    const iconBg = this.scene.add.graphics()
    iconBg.fillStyle(color, 0.3)
    iconBg.fillCircle(0, 0, 30)
    iconBg.lineStyle(2, color, 1)
    iconBg.strokeCircle(0, 0, 30)
    this.iconContainer.add(iconBg)

    // 图标（使用 emoji 或文本）
    const iconText = this.scene.add.text(0, 0, iconKey, {
      fontSize: '32px'
    })
    iconText.setOrigin(0.5)
    this.iconContainer.add(iconText)

    // 添加脉动动画
    this.scene.tweens.add({
      targets: this.iconContainer,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    })
  }

  /**
   * 获取稀有度配置
   */
  private getRarityConfig(rarity: AchievementData['rarity']) {
    const configs = {
      common: {
        bgColor: 0x1e293b,
        borderColor: 0x64748b,
        textColor: '#94a3b8',
        label: '普通'
      },
      rare: {
        bgColor: 0x1e293b,
        borderColor: 0x3b82f6,
        textColor: '#60a5fa',
        label: '稀有'
      },
      epic: {
        bgColor: 0x1e293b,
        borderColor: 0x8b5cf6,
        textColor: '#a78bfa',
        label: '史诗'
      },
      legendary: {
        bgColor: 0x1e293b,
        borderColor: 0xf59e0b,
        textColor: '#fbbf24',
        label: '传说'
      }
    }

    return configs[rarity]
  }

  /**
   * 入场动画
   */
  private playEnterAnimation(): void {
    const { width } = this.scene.scale

    // 重置位置
    this.setPosition(width / 2, -this.POPUP_HEIGHT)
    this.setAlpha(0)

    // 下滑 + 淡入
    this.scene.tweens.add({
      targets: this,
      y: 80, // 屏幕顶部偏移
      alpha: 1,
      duration: 600,
      ease: 'Back.easeOut'
    })

    // 标题缩放效果
    this.scene.tweens.add({
      targets: this.titleText,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 300,
      yoyo: true,
      ease: 'Power2'
    })
  }

  /**
   * 隐藏弹窗（带动画）
   */
  hide(): this {
    // 上滑 + 淡出
    this.scene.tweens.add({
      targets: this,
      y: -this.POPUP_HEIGHT,
      alpha: 0,
      duration: 400,
      ease: 'Back.easeIn',
      onComplete: () => {
        this.setVisible(false)
      }
    })

    return this
  }

  /**
   * 立即隐藏（无动画）
   */
  hideImmediate(): this {
    if (this.hideTimer) {
      this.hideTimer.destroy()
      this.hideTimer = null
    }

    this.setVisible(false)
    this.setAlpha(0)

    return this
  }

  /**
   * 设置显示时长
   */
  setDisplayDuration(duration: number): this {
    this.displayDuration = duration
    return this
  }

  /**
   * 销毁
   */
  destroy(): void {
    if (this.hideTimer) {
      this.hideTimer.destroy()
      this.hideTimer = null
    }
    super.destroy()
  }
}
