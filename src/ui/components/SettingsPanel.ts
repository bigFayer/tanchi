import Phaser from 'phaser'
import { BaseButton } from './BaseButton'
import { ButtonStyle } from '../styles/ButtonStyles'
import { STORAGE_KEYS } from '../../config/GameConfig'

/**
 * 游戏设置数据接口
 */
export interface GameSettings {
  soundEnabled: boolean
  vibrationEnabled: boolean
  controlMode: 'swipe' | 'buttons' | 'dpad'
}

/**
 * 设置面板
 * 音效开关、振动开关、操作模式选择
 * 使用相对坐标布局，适配所有屏幕
 */
export class SettingsPanel extends Phaser.GameObjects.Container {
  private settings: GameSettings
  private overlay!: Phaser.GameObjects.Graphics
  private panelContainer!: Phaser.GameObjects.Container
  private onCloseCallback: (() => void) | null = null

  // UI 元素
  private soundButton!: BaseButton
  private vibrationButton!: BaseButton
  private controlButtons: BaseButton[] = []
  private closeButton!: BaseButton

  // 布局参数（相对坐标）
  private readonly PANEL_WIDTH_RATIO = 0.7  // 面板宽度占屏幕比例
  private readonly PANEL_HEIGHT_RATIO = 0.6 // 面板高度占屏幕比例

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0)

    // 加载设置
    this.settings = this.loadSettings()

    // 创建遮罩层
    this.createOverlay()

    // 创建面板容器
    this.panelContainer = scene.add.container(0, 0)
    this.add(this.panelContainer)

    // 创建面板内容
    this.createPanel()

    // 默认隐藏
    this.setVisible(false)
    this.setAlpha(0)

    scene.add.existing(this)
  }

  /**
   * 创建半透明遮罩层
   */
  private createOverlay(): void {
    const { width, height } = this.scene.scale
    this.overlay = this.scene.add.graphics()
    this.overlay.fillStyle(0x000000, 0.7)
    this.overlay.fillRect(0, 0, width, height)
    this.overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, width, height), Phaser.Geom.Rectangle.Contains)
    this.add(this.overlay)

    // 点击遮罩关闭面板
    this.overlay.on('pointerdown', () => {
      this.hide()
    })
  }

  /**
   * 创建设置面板
   */
  private createPanel(): void {
    const { width, height } = this.scene.scale
    const panelWidth = width * this.PANEL_WIDTH_RATIO
    const panelHeight = height * this.PANEL_HEIGHT_RATIO
    const centerX = width / 2
    const centerY = height / 2

    // 绘制面板背景
    const panelBackground = this.scene.add.graphics()
    panelBackground.fillStyle(0x1e293b, 0.95)
    panelBackground.fillRoundedRect(
      centerX - panelWidth / 2,
      centerY - panelHeight / 2,
      panelWidth,
      panelHeight,
      20
    )
    panelBackground.lineStyle(3, 0x3b82f6, 1)
    panelBackground.strokeRoundedRect(
      centerX - panelWidth / 2,
      centerY - panelHeight / 2,
      panelWidth,
      panelHeight,
      20
    )
    this.panelContainer.add(panelBackground)

    // 标题
    const title = this.scene.add.text(centerX, centerY - panelHeight / 2 + 40, '设置', {
      fontSize: '32px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    })
    title.setOrigin(0.5)
    this.panelContainer.add(title)

    // 创建设置选项
    const startY = centerY - panelHeight / 2 + 100
    const spacing = 80

    // 音效开关
    this.createToggleOption(
      centerX,
      startY,
      '音效',
      this.settings.soundEnabled,
      (enabled) => {
        this.settings.soundEnabled = enabled
        this.saveSettings()
      }
    )

    // 振动开关
    this.createToggleOption(
      centerX,
      startY + spacing,
      '振动',
      this.settings.vibrationEnabled,
      (enabled) => {
        this.settings.vibrationEnabled = enabled
        this.saveSettings()
      }
    )

    // 操作模式选择
    this.createControlModeSelector(centerX, startY + spacing * 2)

    // 关闭按钮
    this.closeButton = new BaseButton(
      this.scene,
      centerX,
      centerY + panelHeight / 2 - 50,
      '关闭',
      ButtonStyle.SECONDARY
    )
    this.closeButton.setClickCallback(() => {
      this.hide()
    })
    this.panelContainer.add(this.closeButton)
  }

  /**
   * 创建开关选项
   */
  private createToggleOption(
    x: number,
    y: number,
    label: string,
    initialValue: boolean,
    onChange: (enabled: boolean) => void
  ): void {
    // 标签
    const labelText = this.scene.add.text(x - 100, y, label, {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#e2e8f0'
    })
    labelText.setOrigin(0, 0.5)
    this.panelContainer.add(labelText)

    // 开关按钮
    const toggleButton = this.createToggleSwitch(x + 80, y, initialValue, onChange)
    this.panelContainer.add(toggleButton)
  }

  /**
   * 创建开关控件
   */
  private createToggleSwitch(
    x: number,
    y: number,
    initialValue: boolean,
    onChange: (enabled: boolean) => void
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y)

    // 背景
    const background = this.scene.add.graphics()
    const width = 60
    const height = 30
    const radius = 15

    const drawBackground = (enabled: boolean) => {
      background.clear()
      const color = enabled ? 0x22c55e : 0x4b5563
      background.fillStyle(color, 1)
      background.fillRoundedRect(-width / 2, -height / 2, width, height, radius)
    }

    drawBackground(initialValue)
    container.add(background)

    // 滑块
    const knob = this.scene.add.graphics()
    const knobRadius = 12

    const drawKnob = (enabled: boolean) => {
      knob.clear()
      knob.fillStyle(0xffffff, 1)
      const knobX = enabled ? width / 2 - knobRadius - 3 : -width / 2 + knobRadius + 3
      knob.fillCircle(knobX, 0, knobRadius)
    }

    drawKnob(initialValue)
    container.add(knob)

    // 交互
    let currentValue = initialValue
    const hitArea = new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height)
    container.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains)

    container.on('pointerdown', () => {
      currentValue = !currentValue
      drawBackground(currentValue)
      drawKnob(currentValue)
      onChange(currentValue)

      // 按压动画
      this.scene.tweens.add({
        targets: container,
        scaleX: 0.9,
        scaleY: 0.9,
        duration: 50,
        yoyo: true
      })
    })

    return container
  }

  /**
   * 创建操作模式选择器
   */
  private createControlModeSelector(x: number, y: number): void {
    // 标签
    const labelText = this.scene.add.text(x - 100, y, '操作模式', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#e2e8f0'
    })
    labelText.setOrigin(0, 0.5)
    this.panelContainer.add(labelText)

    // 三个模式按钮
    const modes: Array<{ mode: GameSettings['controlMode']; label: string }> = [
      { mode: 'swipe', label: '滑动' },
      { mode: 'buttons', label: '按钮' },
      { mode: 'dpad', label: '方向键' }
    ]

    const buttonWidth = 70
    const spacing = 10
    const startX = x + 20

    modes.forEach((item, index) => {
      const buttonX = startX + (buttonWidth + spacing) * index
      const isSelected = this.settings.controlMode === item.mode

      const button = new BaseButton(
        this.scene,
        buttonX,
        y,
        item.label,
        isSelected ? ButtonStyle.PRIMARY : ButtonStyle.GHOST
      )

      // 调整按钮大小
      button.setScale(0.7)

      button.setClickCallback(() => {
        // 更新所有按钮样式
        this.controlButtons.forEach((btn, i) => {
          const style = i === index ? ButtonStyle.PRIMARY : ButtonStyle.GHOST
          // 重新创建按钮来改变样式（简化实现）
          btn.setScale(i === index ? 0.75 : 0.7)
        })

        this.settings.controlMode = item.mode
        this.saveSettings()
      })

      this.controlButtons.push(button)
      this.panelContainer.add(button)
    })
  }

  /**
   * 显示面板（带动画）
   */
  show(): this {
    this.setVisible(true)

    // 淡入动画
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration: 300,
      ease: 'Power2'
    })

    // 面板弹出动画
    const { height } = this.scene.scale
    this.panelContainer.setY(height)

    this.scene.tweens.add({
      targets: this.panelContainer,
      y: 0,
      duration: 400,
      ease: 'Back.easeOut'
    })

    return this
  }

  /**
   * 隐藏面板（带动画）
   */
  hide(): this {
    // 淡出动画
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 200,
      ease: 'Power2',
      onComplete: () => {
        this.setVisible(false)
        if (this.onCloseCallback) {
          this.onCloseCallback()
        }
      }
    })

    // 面板下滑动画
    const { height } = this.scene.scale
    this.scene.tweens.add({
      targets: this.panelContainer,
      y: height,
      duration: 300,
      ease: 'Back.easeIn'
    })

    return this
  }

  /**
   * 设置关闭回调
   */
  onClose(callback: () => void): this {
    this.onCloseCallback = callback
    return this
  }

  /**
   * 获取当前设置
   */
  getSettings(): GameSettings {
    return { ...this.settings }
  }

  /**
   * 加载设置
   */
  private loadSettings(): GameSettings {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS)
      if (stored) {
        return JSON.parse(stored)
      }
    } catch (error) {
      console.error('加载设置失败:', error)
    }

    // 默认设置
    return {
      soundEnabled: true,
      vibrationEnabled: true,
      controlMode: 'swipe'
    }
  }

  /**
   * 保存设置
   */
  private saveSettings(): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(this.settings))
    } catch (error) {
      console.error('保存设置失败:', error)
    }
  }

  /**
   * 更新布局（屏幕旋转时调用）
   */
  updateLayout(): this {
    const { width, height } = this.scene.scale

    // 更新遮罩层尺寸
    this.overlay.clear()
    this.overlay.fillStyle(0x000000, 0.7)
    this.overlay.fillRect(0, 0, width, height)

    // 重新创建面板（简化实现，实际项目应更新现有元素）
    this.panelContainer.removeAll(true)
    this.createPanel()

    return this
  }

  /**
   * 销毁
   */
  destroy(): void {
    this.controlButtons = []
    this.onCloseCallback = null
    super.destroy()
  }
}
