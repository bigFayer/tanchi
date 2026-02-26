import Phaser from 'phaser'

/**
 * 启动场景 - 资源预加载
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload(): void {
    // 创建加载进度条
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    const progressBar = this.add.graphics()
    const progressBox = this.add.graphics()
    progressBox.fillStyle(0x222222, 0.8)
    progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50)

    const loadingText = this.add.text(width / 2, height / 2 - 50, '加载中...', {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5)

    // 加载进度事件
    this.load.on('progress', (value: number) => {
      progressBar.clear()
      progressBar.fillStyle(0x4ade80, 1)
      progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30)
    })

    this.load.on('complete', () => {
      progressBar.destroy()
      progressBox.destroy()
      loadingText.destroy()
    })

    // 生成游戏所需的所有图形资源
    this.createGameGraphics()
  }

  /**
   * 程序化生成游戏图形 - 无需外部资源文件
   */
  private createGameGraphics(): void {
    // 蛇头图形 - 圆角矩形带眼睛
    const headGraphics = this.make.graphics({ x: 0, y: 0 })
    headGraphics.fillStyle(0x4ade80, 1)
    headGraphics.fillRoundedRect(2, 2, 16, 16, 4)
    // 眼睛
    headGraphics.fillStyle(0xffffff, 1)
    headGraphics.fillCircle(12, 7, 2)
    headGraphics.fillCircle(12, 13, 2)
    headGraphics.fillStyle(0x000000, 1)
    headGraphics.fillCircle(13, 7, 1)
    headGraphics.fillCircle(13, 13, 1)
    headGraphics.generateTexture('snake-head', 20, 20)

    // 蛇身图形 - 渐变圆角矩形
    const bodyGraphics = this.make.graphics({ x: 0, y: 0 })
    bodyGraphics.fillStyle(0x22c55e, 1)
    bodyGraphics.fillRoundedRect(2, 2, 16, 16, 3)
    bodyGraphics.generateTexture('snake-body', 20, 20)

    // 普通食物图形 - 带光泽的圆形
    const foodGraphics = this.make.graphics({ x: 0, y: 0 })
    foodGraphics.fillStyle(0xef4444, 1)
    foodGraphics.fillCircle(10, 10, 8)
    foodGraphics.fillStyle(0xffffff, 0.6)
    foodGraphics.fillCircle(7, 7, 3)
    foodGraphics.generateTexture('food-normal', 20, 20)

    // 奖励食物图形 - 金色星星效果
    const bonusGraphics = this.make.graphics({ x: 0, y: 0 })
    bonusGraphics.fillStyle(0xfbbf24, 1)
    this.drawStar(bonusGraphics, 10, 10, 5, 9, 4)
    bonusGraphics.fillStyle(0xffffff, 0.8)
    bonusGraphics.fillCircle(7, 7, 2)
    bonusGraphics.generateTexture('food-bonus', 20, 20)

    // 粒子纹理
    const particleGraphics = this.make.graphics({ x: 0, y: 0 })
    particleGraphics.fillStyle(0xffffff, 1)
    particleGraphics.fillCircle(4, 4, 4)
    particleGraphics.generateTexture('particle', 8, 8)
  }

  /**
   * 绘制星形
   */
  private drawStar(graphics: Phaser.GameObjects.Graphics, cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number): void {
    let rot = Math.PI / 2 * 3
    const step = Math.PI / spikes

    graphics.beginPath()
    graphics.moveTo(cx, cy - outerRadius)

    for (let i = 0; i < spikes; i++) {
      let x = cx + Math.cos(rot) * outerRadius
      let y = cy + Math.sin(rot) * outerRadius
      graphics.lineTo(x, y)
      rot += step

      x = cx + Math.cos(rot) * innerRadius
      y = cy + Math.sin(rot) * innerRadius
      graphics.lineTo(x, y)
      rot += step
    }

    graphics.lineTo(cx, cy - outerRadius)
    graphics.closePath()
    graphics.fillPath()
  }

  create(): void {
    // 预加载完成，跳转到菜单
    this.scene.start('MenuScene')
  }
}
