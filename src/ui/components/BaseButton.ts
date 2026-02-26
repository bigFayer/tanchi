import Phaser from 'phaser'
import {
  ButtonStyle,
  BUTTON_STYLES,
  DISABLED_STYLE,
  BUTTON_PRESS_SCALE,
  BUTTON_HOVER_SCALE,
  BUTTON_TWEEN_CONFIG
} from '../styles/ButtonStyles'

/**
 * 通用按钮基类
 * 纯 Canvas 渲染，支持触摸反馈、禁用状态
 * 严禁使用 DOM API
 */
export class BaseButton extends Phaser.GameObjects.Container {
  private background: Phaser.GameObjects.Graphics
  private textObject: Phaser.GameObjects.Text
  private style: ButtonStyle
  private styleConfig = BUTTON_STYLES[ButtonStyle.PRIMARY]
  private isDisabled: boolean = false
  private isPressed: boolean = false
  private clickCallback: (() => void) | null = null
  private buttonWidth: number = 0
  private buttonHeight: number = 0

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    text: string,
    style: ButtonStyle = ButtonStyle.PRIMARY
  ) {
    super(scene, x, y)

    this.style = style
    this.styleConfig = { ...BUTTON_STYLES[style] }

    // 创建背景图形
    this.background = scene.add.graphics()
    this.add(this.background)

    // 创建文本
    this.textObject = scene.add.text(0, 0, text, {
      fontSize: `${this.styleConfig.fontSize}px`,
      fontFamily: this.styleConfig.fontFamily,
      color: this.styleConfig.textColor,
      fontStyle: 'bold'
    })
    this.textObject.setOrigin(0.5)
    this.add(this.textObject)

    // 计算按钮尺寸
    this.calculateButtonSize(text)

    // 绘制按钮
    this.drawButton()

    // 设置交互
    this.setupInteractive()

    // 添加到场景
    scene.add.existing(this)
  }

  /**
   * 计算按钮尺寸（基于文本）
   */
  private calculateButtonSize(text: string): void {
    const textBounds = this.textObject.getBounds()
    this.buttonWidth = textBounds.width + this.styleConfig.padding.x * 2
    this.buttonHeight = textBounds.height + this.styleConfig.padding.y * 2
  }

  /**
   * 绘制按钮（圆角矩形 + 边框 + 阴影）
   */
  private drawButton(): void {
    this.background.clear()

    const halfWidth = this.buttonWidth / 2
    const halfHeight = this.buttonHeight / 2
    const radius = this.styleConfig.cornerRadius

    // 绘制阴影（如果启用）
    if (this.styleConfig.shadowColor !== undefined) {
      this.background.fillStyle(this.styleConfig.shadowColor, 0.3)
      this.drawRoundedRect(
        -halfWidth + (this.styleConfig.shadowOffset || 0),
        -halfHeight + (this.styleConfig.shadowOffset || 0),
        this.buttonWidth,
        this.buttonHeight,
        radius
      )
    }

    // 绘制背景
    const bgColor = this.isDisabled && DISABLED_STYLE.backgroundColor
      ? DISABLED_STYLE.backgroundColor
      : this.styleConfig.backgroundColor

    this.background.fillStyle(bgColor, 1)
    this.drawRoundedRect(-halfWidth, -halfHeight, this.buttonWidth, this.buttonHeight, radius)

    // 绘制边框
    const borderColor = this.isDisabled && DISABLED_STYLE.borderColor
      ? DISABLED_STYLE.borderColor
      : this.styleConfig.borderColor

    this.background.lineStyle(this.styleConfig.borderWidth, borderColor, 1)
    this.drawRoundedRectStroke(
      -halfWidth,
      -halfHeight,
      this.buttonWidth,
      this.buttonHeight,
      radius
    )
  }

  /**
   * 绘制填充圆角矩形
   */
  private drawRoundedRect(
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ): void {
    this.background.fillRoundedRect(x, y, width, height, radius)
  }

  /**
   * 绘制圆角矩形边框
   */
  private drawRoundedRectStroke(
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ): void {
    this.background.strokeRoundedRect(x, y, width, height, radius)
  }

  /**
   * 设置交互
   */
  private setupInteractive(): void {
    // 设置交互区域
    const hitArea = new Phaser.Geom.Rectangle(
      -this.buttonWidth / 2,
      -this.buttonHeight / 2,
      this.buttonWidth,
      this.buttonHeight
    )
    this.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains)

    // 触摸按下
    this.on('pointerdown', () => {
      if (this.isDisabled) return
      this.isPressed = true
      this.animatePress()
    })

    // 触摸释放
    this.on('pointerup', () => {
      if (this.isDisabled) return
      if (this.isPressed) {
        this.isPressed = false
        this.animateRelease()
        if (this.clickCallback) {
          this.clickCallback()
        }
      }
    })

    // 触摸离开
    this.on('pointerout', () => {
      if (this.isPressed) {
        this.isPressed = false
        this.animateRelease()
      }
    })

    // 悬停效果（PC端）
    this.on('pointerover', () => {
      if (this.isDisabled) return
      this.animateHover()
    })

    this.on('pointerout', () => {
      if (this.isDisabled || this.isPressed) return
      this.animateUnhover()
    })
  }

  /**
   * 按压缩放动画
   */
  private animatePress(): void {
    this.scene.tweens.add({
      targets: this,
      scaleX: BUTTON_PRESS_SCALE,
      scaleY: BUTTON_PRESS_SCALE,
      duration: BUTTON_TWEEN_CONFIG.PRESS_DURATION,
      ease: BUTTON_TWEEN_CONFIG.EASE
    })
  }

  /**
   * 释放恢复动画
   */
  private animateRelease(): void {
    this.scene.tweens.add({
      targets: this,
      scaleX: 1,
      scaleY: 1,
      duration: BUTTON_TWEEN_CONFIG.RELEASE_DURATION,
      ease: BUTTON_TWEEN_CONFIG.EASE
    })
  }

  /**
   * 悬停放大动画
   */
  private animateHover(): void {
    this.scene.tweens.add({
      targets: this,
      scaleX: BUTTON_HOVER_SCALE,
      scaleY: BUTTON_HOVER_SCALE,
      duration: 150,
      ease: 'Power2'
    })
  }

  /**
   * 取消悬停动画
   */
  private animateUnhover(): void {
    this.scene.tweens.add({
      targets: this,
      scaleX: 1,
      scaleY: 1,
      duration: 150,
      ease: 'Power2'
    })
  }

  /**
   * 设置点击回调
   */
  setClickCallback(callback: () => void): this {
    this.clickCallback = callback
    return this
  }

  /**
   * 设置禁用状态
   */
  setDisabled(disabled: boolean): this {
    this.isDisabled = disabled

    // 更新文本颜色
    const textColor = disabled && DISABLED_STYLE.textColor
      ? DISABLED_STYLE.textColor
      : this.styleConfig.textColor

    this.textObject.setColor(textColor)

    // 重绘按钮
    this.drawButton()

    // 禁用交互
    if (disabled) {
      this.disableInteractive()
    } else {
      const hitArea = new Phaser.Geom.Rectangle(
        -this.buttonWidth / 2,
        -this.buttonHeight / 2,
        this.buttonWidth,
        this.buttonHeight
      )
      this.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains)
    }

    return this
  }

  /**
   * 更新按钮文本
   */
  setText(text: string): this {
    this.textObject.setText(text)
    this.calculateButtonSize(text)
    this.drawButton()
    return this
  }

  /**
   * 获取按钮尺寸
   */
  getButtonSize(): { width: number; height: number } {
    return {
      width: this.buttonWidth,
      height: this.buttonHeight
    }
  }

  /**
   * 销毁
   */
  destroy(): void {
    this.clickCallback = null
    super.destroy()
  }
}
