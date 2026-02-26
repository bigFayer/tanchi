import Phaser from 'phaser'
import { GAME_SIZE } from './config/GameConfig'
import { BootScene } from './scenes/BootScene'
import { MenuScene } from './scenes/MenuScene'
import { GameScene } from './scenes/GameScene'
import { GameOverScene } from './scenes/GameOverScene'
import { UIScene } from './scenes/UIScene'

// 微信小游戏环境检测 (由 vite define 注入)
declare const __WECHAT__: boolean
// 微信小游戏全局对象
declare const wx: any

/**
 * 游戏主配置
 * 使用Phaser 3自动缩放适配各种屏幕
 */
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_SIZE.WIDTH,
  height: GAME_SIZE.HEIGHT,
  backgroundColor: '#0f172a',
  physics: {
    default: 'arcade',
    arcade: {
      debug: false,
      gravity: { x: 0, y: 0 }
    }
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    min: {
      width: 400,
      height: 300
    },
    max: {
      width: 1600,
      height: 1200
    }
  },
  render: {
    pixelArt: false,
    antialias: true,
    antialiasGL: true
  },
  scene: [BootScene, MenuScene, GameScene, GameOverScene, UIScene]
}

/**
 * 启动游戏
 * 支持 Web 和微信小游戏双平台
 */
function startGame(): Phaser.Game {
  return new Phaser.Game(config)
}

/**
 * 初始化微信小游戏生命周期
 */
function initWeChatLifecycle(game: Phaser.Game): void {
  if (typeof wx !== 'undefined') {
    wx.onShow(() => {
      game.resume()
    })
    wx.onHide(() => {
      game.pause()
    })
  }
}

// 平台适配启动
if (typeof __WECHAT__ !== 'undefined' && __WECHAT__) {
  // 微信小游戏环境
  const game = startGame()
  initWeChatLifecycle(game)
} else {
  // Web 环境
  window.addEventListener('load', startGame)
}
