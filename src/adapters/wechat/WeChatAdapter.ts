/**
 * 微信小游戏 API 适配器
 * 提供统一的微信 API 桥接接口
 */

// 声明微信小游戏全局对象
declare const wx: any

/**
 * 平台检测
 */
export const isWeChatMiniGame = (): boolean => {
  return typeof wx !== 'undefined' && typeof wx.getSystemInfoSync === 'function'
}

/**
 * 微信小游戏适配器
 * 封装所有微信小游戏 API，提供降级方案
 */
export class WeChatAdapter {
  private static instance: WeChatAdapter | null = null
  private _isWeChat: boolean = false
  private _systemInfo: any = null

  private constructor() {
    this._isWeChat = isWeChatMiniGame()
    if (this._isWeChat) {
      this._systemInfo = wx.getSystemInfoSync()
    }
  }

  /**
   * 获取单例实例
   */
  static getInstance(): WeChatAdapter {
    if (!WeChatAdapter.instance) {
      WeChatAdapter.instance = new WeChatAdapter()
    }
    return WeChatAdapter.instance
  }

  /**
   * 是否运行在微信小游戏环境
   */
  get isWeChat(): boolean {
    return this._isWeChat
  }

  /**
   * 获取系统信息
   */
  getSystemInfo(): {
    screenWidth: number
    screenHeight: number
    pixelRatio: number
    platform: string
    model: string
    version: string
  } {
    if (this._isWeChat && this._systemInfo) {
      return {
        screenWidth: this._systemInfo.screenWidth,
        screenHeight: this._systemInfo.screenHeight,
        pixelRatio: this._systemInfo.pixelRatio,
        platform: this._systemInfo.platform,
        model: this._systemInfo.model,
        version: this._systemInfo.version
      }
    }

    // Web 降级方案
    return {
      screenWidth: window.innerWidth,
      screenHeight: window.innerHeight,
      pixelRatio: window.devicePixelRatio || 1,
      platform: 'web',
      model: 'browser',
      version: '1.0.0'
    }
  }

  /**
   * 震动反馈
   */
  vibrate(type: 'short' | 'long' = 'short'): void {
    if (this._isWeChat) {
      if (type === 'short') {
        wx.vibrateShort({ type: 'medium' })
      } else {
        wx.vibrateLong()
      }
    } else if (navigator.vibrate) {
      // Web Vibration API
      navigator.vibrate(type === 'short' ? 15 : 100)
    }
  }

  /**
   * 显示 Toast
   */
  showToast(title: string, icon: 'success' | 'error' | 'none' = 'none', duration: number = 2000): void {
    if (this._isWeChat) {
      wx.showToast({ title, icon, duration })
    } else {
      console.log(`[Toast] ${icon}: ${title}`)
    }
  }

  /**
   * 分享功能
   */
  share(options: {
    title: string
    imageUrl?: string
    query?: string
  }): Promise<boolean> {
    return new Promise((resolve) => {
      if (this._isWeChat) {
        wx.shareAppMessage({
          title: options.title,
          imageUrl: options.imageUrl,
          query: options.query,
          success: () => resolve(true),
          fail: () => resolve(false)
        })
      } else {
        // Web 降级 - 使用 Web Share API
        if (navigator.share) {
          navigator.share({ title: options.title })
            .then(() => resolve(true))
            .catch(() => resolve(false))
        } else {
          console.log(`[Share] ${options.title}`)
          resolve(true)
        }
      }
    })
  }

  /**
   * 显示插屏广告
   */
  showInterstitialAd(adUnitId: string): Promise<boolean> {
    return new Promise((resolve) => {
      if (this._isWeChat && adUnitId) {
        const interstitialAd = wx.createInterstitialAd({ adUnitId })
        interstitialAd.onClose(() => resolve(true))
        interstitialAd.onError(() => resolve(false))
        interstitialAd.show().catch(() => resolve(false))
      } else {
        resolve(false)
      }
    })
  }

  /**
   * 创建激励视频广告
   */
  createRewardedVideoAd(adUnitId: string): {
    show: () => Promise<boolean>
    onClose: (callback: (isCompleted: boolean) => void) => void
    destroy: () => void
  } | null {
    if (!this._isWeChat || !adUnitId) {
      return null
    }

    let onCloseCallback: ((isCompleted: boolean) => void) | null = null
    let isCompleted = false

    const rewardedVideoAd = wx.createRewardedVideoAd({ adUnitId })

    rewardedVideoAd.onClose(() => {
      if (onCloseCallback) {
        onCloseCallback(isCompleted)
      }
    })

    rewardedVideoAd.onEnded(() => {
      isCompleted = true
    })

    return {
      show: () => {
        return new Promise((resolve) => {
          rewardedVideoAd.show()
            .then(() => resolve(true))
            .catch(() => resolve(false))
        })
      },
      onClose: (callback) => {
        onCloseCallback = callback
      },
      destroy: () => {
        rewardedVideoAd.destroy()
      }
    }
  }

  /**
   * 获取启动参数
   */
  getLaunchOptions(): { query: Record<string, string>; scene: number } {
    if (this._isWeChat) {
      const options = wx.getLaunchOptionsSync()
      return {
        query: options.query || {},
        scene: options.scene || 0
      }
    }
    return { query: {}, scene: 0 }
  }

  /**
   * 退出小游戏
   */
  exitMiniGame(): void {
    if (this._isWeChat) {
      wx.exitMiniGame()
    }
  }
}

// 导出单例
export const wechatAdapter = WeChatAdapter.getInstance()
