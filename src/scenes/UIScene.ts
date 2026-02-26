import Phaser from 'phaser'
import {
  BaseButton,
  ButtonStyle,
  ScorePanel,
  SettingsPanel,
  AchievementPopup,
  PauseMenu,
  AchievementData
} from '../ui'

/**
 * UI 组件测试场景
 * 用于验证所有 UI 组件的功能和表现
 */
export class UIScene extends Phaser.Scene {
  private scorePanel!: ScorePanel
  private settingsPanel!: SettingsPanel
  private achievementPopup!: AchievementPopup
  private pauseMenu!: PauseMenu

  constructor() {
    super({ key: 'UIScene' })
  }

  create(): void {
    const { width, height } = this.scale

    // 设置背景
    this.cameras.main.setBackgroundColor(0x0f172a)

    // 创建标题
    this.add.text(width / 2, 30, 'UI 组件测试', {
      fontSize: '28px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5)

    // 1. 测试分数面板
    this.scorePanel = new ScorePanel(this, 120, 100)
    this.scorePanel.setHighScore(1000)

    // 模拟分数增加
    let score = 0
    this.time.addEvent({
      delay: 1000,
      callback: () => {
        score += 10
        this.scorePanel.setScore(score)

        // 测试连击
        if (score % 30 === 0) {
          this.scorePanel.showCombo(Math.floor(score / 10))
        }
      },
      loop: true
    })

    // 2. 测试各种按钮样式
    this.createButtonTest(width / 2, 200)

    // 3. 测试成就弹窗
    this.achievementPopup = new AchievementPopup(this)

    // 成就测试按钮
    const achievementButton = new BaseButton(
      this,
      width / 2,
      400,
      '显示成就',
      ButtonStyle.SUCCESS
    )
    achievementButton.setClickCallback(() => {
      this.showRandomAchievement()
    })

    // 4. 测试设置面板
    this.settingsPanel = new SettingsPanel(this)

    const settingsButton = new BaseButton(
      this,
      width / 2,
      470,
      '打开设置',
      ButtonStyle.SECONDARY
    )
    settingsButton.setClickCallback(() => {
      this.settingsPanel.show()
    })

    // 5. 测试暂停菜单
    this.pauseMenu = new PauseMenu(this, {
      onResume: () => {
        console.log('继续游戏')
      },
      onRestart: () => {
        console.log('重新开始')
        this.scene.restart()
      },
      onReturnToMenu: () => {
        console.log('返回菜单')
        this.scene.start('MenuScene')
      }
    })

    const pauseButton = new BaseButton(
      this,
      width / 2,
      540,
      '打开暂停菜单',
      ButtonStyle.PRIMARY
    )
    pauseButton.setClickCallback(() => {
      this.pauseMenu.show()
    })

    // 添加提示文本
    this.add.text(width / 2, height - 30, '按 ESC 键打开暂停菜单 | 点击按钮测试交互', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#64748b'
    }).setOrigin(0.5)

    // 键盘快捷键
    this.input.keyboard?.on('keydown-ESC', () => {
      if (this.pauseMenu.visible) {
        this.pauseMenu.hide()
      } else {
        this.pauseMenu.show()
      }
    })
  }

  /**
   * 创建按钮样式测试
   */
  private createButtonTest(x: number, y: number): void {
    const styles = [
      { style: ButtonStyle.PRIMARY, label: '主要按钮' },
      { style: ButtonStyle.SECONDARY, label: '次要按钮' },
      { style: ButtonStyle.DANGER, label: '危险按钮' },
      { style: ButtonStyle.SUCCESS, label: '成功按钮' },
      { style: ButtonStyle.GHOST, label: '幽灵按钮' }
    ]

    styles.forEach((item, index) => {
      const button = new BaseButton(
        this,
        x - 150 + (index % 3) * 150,
        y + Math.floor(index / 3) * 60,
        item.label,
        item.style
      )
      button.setScale(0.8)
      button.setClickCallback(() => {
        console.log(`点击了: ${item.label}`)
      })
    })
  }

  /**
   * 显示随机成就
   */
  private showRandomAchievement(): void {
    const achievements: AchievementData[] = [
      {
        id: 'first_food',
        title: '初次尝试',
        description: '吃掉第一个食物',
        icon: '🍎',
        rarity: 'common'
      },
      {
        id: 'combo_10',
        title: '连击大师',
        description: '达成 10 连击',
        icon: '🔥',
        rarity: 'rare'
      },
      {
        id: 'score_1000',
        title: '千分俱乐部',
        description: '累计获得 1000 分',
        icon: '⭐',
        rarity: 'epic'
      },
      {
        id: 'legend',
        title: '传奇玩家',
        description: '打破所有记录',
        icon: '👑',
        rarity: 'legendary'
      }
    ]

    const randomAchievement = achievements[Math.floor(Math.random() * achievements.length)]
    this.achievementPopup.show(randomAchievement, 4000)
  }

  /**
   * 更新布局（屏幕旋转时调用）
   */
  private updateLayout(): void {
    this.settingsPanel.updateLayout()
    this.pauseMenu.updateLayout()
  }
}
