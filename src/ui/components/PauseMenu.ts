import Phaser from 'phaser'
import { BaseButton } from './BaseButton'
import { ButtonStyle } from '../styles/ButtonStyles'
import { SettingsPanel } from './SettingsPanel'

/**
 * 暂停菜单回调接口
 */
export interface PauseMenuCallbacks {
  onResume: () => void
  onRestart: () => void
  onReturnToMenu: () => void
}

/**
 * 暂停菜单
 * 继续游戏、重新开始、返回菜单、设置入口
 * 使用相对坐标，适配所有屏幕
 */
export class PauseMenu extends Phaser.GameObjects.Container {
  private overlay: Phaser.GameObjects.Graphics
  private panelContainer: Phaser.GameObjects.Container
  private settingsPanel: SettingsPanel
  private callbacks: PauseMenuCallbacks

  // 按钮
  private resumeButton!: BaseButton
  private restartButton!: BaseButton
  private menuButton!: BaseButton
  private settingsButton!: BaseButton

  // 布局参数
  private readonly PANEL_WIDTH_RATIO = 0.6
  private readonly PANEL_HEIGHT_RATIO = 0.65
  private readonly BUTTON_SPACING = 20

  constructor(scene: Phaser.Scene, callbacks: PauseMenuCallbacks) {
    super(scene, 0, 0)

    this.callbacks = callbacks

    // 创建遮罩层
    this.overlay = this.createOverlay()
    this.add(this.overlay)

    // 创建面板容器
    this.panelContainer = scene.add.container(0, 0)
    this.add(this.panelContainer)

    // 创建面板内容
    this.createPanel()

    // 创建设置面板（初始隐藏）
    this.settingsPanel = new SettingsPanel(scene)
    this.add(this.settingsPanel)

    // 默认隐藏
    this.setVisible(false)
    this.setAlpha(0)

    scene.add.existing(this)
  }

  /**
   * 创建半透明遮罩层
   */
  private createOverlay(): Phaser.GameObjects.Graphics {
    const { width, height } = this.scene.scale
    const overlay = this.scene.add.graphics()
    overlay.fillStyle(0x000000, 0.75)
    overlay.fillRect(0, 0, width, height)
    overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, width, height), Phaser.Geom.Rectangle.Contains)
    return overlay
  }

  /**
   * 创建暂停面板
   */
  private createPanel(): void {
    const { width, height } = this.scene.scale
    const centerX = width / 2
    const centerY = height / 2
    const panelWidth = width * this.PANEL_WIDTH_RATIO
    const panelHeight = height * this.PANEL_HEIGHT_RATIO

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
    panelBackground.lineStyle(3, 0x64748b, 1)
    panelBackground.strokeRoundedRect(
      centerX - panelWidth / 2,
      centerY - panelHeight / 2,
      panelWidth,
      panelHeight,
      20
    )
    this.panelContainer.add(panelBackground)

    // 标题
    const title = this.scene.add.text(centerX, centerY - panelHeight / 2 + 50, '游戏暂停', {
      fontSize: '36px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    })
    title.setOrigin(0.5)
    this.panelContainer.add(title)

    // 创建按钮
    const startY = centerY - 30
    const buttonSpacing = 65

    // 继续游戏按钮
    this.resumeButton = new BaseButton(
      this.scene,
      centerX,
      startY,
      '继续游戏',
      ButtonStyle.PRIMARY
    )
    this.resumeButton.setClickCallback(() => {
      this.hide()
      this.callbacks.onResume()
    })
    this.panelContainer.add(this.resumeButton)

    // 重新开始按钮
    this.restartButton = new BaseButton(
      this.scene,
      centerX,
      startY + buttonSpacing,
      '重新开始',
      ButtonStyle.SUCCESS
    )
    this.restartButton.setClickCallback(() => {
      this.hide()
      this.callbacks.onRestart()
    })
    this.panelContainer.add(this.restartButton)

    // 设置按钮
    this.settingsButton = new BaseButton(
      this.scene,
      centerX,
      startY + buttonSpacing * 2,
      '设置',
      ButtonStyle.SECONDARY
    )
    this.settingsButton.setClickCallback(() => {
      this.showSettings()
    })
    this.panelContainer.add(this.settingsButton)

    // 返回菜单按钮
    this.menuButton = new BaseButton(
      this.scene,
      centerX,
      startY + buttonSpacing * 3,
      '返回菜单',
      ButtonStyle.DANGER
    )
    this.menuButton.setClickCallback(() => {
      this.hide()
      this.callbacks.onReturnToMenu()
    })
    this.panelContainer.add(this.menuButton)

    // 添加装饰性图标
    this.addPauseIcon(centerX, centerY - panelHeight / 2 + 110)
  }

  /**
   * 添加暂停图标装饰
   */
  private addPauseIcon(x: number, y: number): void {
    const iconGraphics = this.scene.add.graphics()

    // 绘制两条竖线（暂停符号）
    iconGraphics.fillStyle(0x64748b, 1)
    iconGraphics.fillRoundedRect(-15, -25, 10, 50, 3)
    iconGraphics.fillRoundedRect(5, -25, 10, 50, 3)

    iconGraphics.setPosition(x, y)
    this.panelContainer.add(iconGraphics)
  }

  /**
   * 显示暂停菜单（带动画）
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

    // 面板缩放动画
    this.panelContainer.setScale(0.7)
    this.scene.tweens.add({
      targets: this.panelContainer,
      scaleX: 1,
      scaleY: 1,
      duration: 400,
      ease: 'Back.easeOut'
    })

    // 按钮依次弹入动画
    const buttons = [this.resumeButton, this.restartButton, this.settingsButton, this.menuButton]
    buttons.forEach((button, index) => {
      button.setAlpha(0)
      button.setX(this.scene.scale.width / 2 - 50)

      this.scene.tweens.add({
        targets: button,
        alpha: 1,
        x: this.scene.scale.width / 2,
        duration: 300,
        delay: 100 + index * 80,
        ease: 'Power2'
      })
    })

    // 暂停游戏
    this.scene.scene.pause()

    return this
  }

  /**
   * 隐藏暂停菜单（带动画）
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
        this.panelContainer.setScale(1)

        // 恢复游戏
        this.scene.scene.resume()
      }
    })

    return this
  }

  /**
   * 显示设置面板
   */
  private showSettings(): void {
    // 暂时隐藏暂停面板
    this.panelContainer.setVisible(false)

    // 显示设置面板
    this.settingsPanel.show()
    this.settingsPanel.onClose(() => {
      // 设置面板关闭后，恢复暂停面板
      this.panelContainer.setVisible(true)
    })
  }

  /**
   * 更新布局（屏幕旋转时调用）
   */
  updateLayout(): this {
    const { width, height } = this.scene.scale

    // 更新遮罩层
    this.overlay.clear()
    this.overlay.fillStyle(0x000000, 0.75)
    this.overlay.fillRect(0, 0, width, height)

    // 重新创建面板
    this.panelContainer.removeAll(true)
    this.createPanel()

    return this
  }

  /**
   * 销毁
   */
  destroy(): void {
    super.destroy()
  }
}
