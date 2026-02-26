/**
 * 按钮样式配置
 * 定义所有按钮的视觉规范
 */

// 按钮样式类型
export enum ButtonStyle {
  PRIMARY = 'primary',     // 主要按钮 - 绿色
  SECONDARY = 'secondary', // 次要按钮 - 蓝色
  DANGER = 'danger',       // 危险按钮 - 红色
  SUCCESS = 'success',     // 成功按钮 - 金色
  GHOST = 'ghost'          // 幽灵按钮 - 透明边框
}

// 按钮样式配置接口
export interface ButtonStyleConfig {
  backgroundColor: number
  borderColor: number
  borderWidth: number
  textColor: string
  fontSize: number
  fontFamily: string
  padding: { x: number; y: number }
  cornerRadius: number
  shadowColor?: number
  shadowBlur?: number
  shadowOffset?: number
}

// 样式预设
export const BUTTON_STYLES: Record<ButtonStyle, ButtonStyleConfig> = {
  [ButtonStyle.PRIMARY]: {
    backgroundColor: 0x22c55e,
    borderColor: 0x16a34a,
    borderWidth: 3,
    textColor: '#ffffff',
    fontSize: 20,
    fontFamily: 'Arial',
    padding: { x: 30, y: 15 },
    cornerRadius: 12,
    shadowColor: 0x000000,
    shadowBlur: 10,
    shadowOffset: 3
  },
  [ButtonStyle.SECONDARY]: {
    backgroundColor: 0x3b82f6,
    borderColor: 0x2563eb,
    borderWidth: 3,
    textColor: '#ffffff',
    fontSize: 20,
    fontFamily: 'Arial',
    padding: { x: 30, y: 15 },
    cornerRadius: 12,
    shadowColor: 0x000000,
    shadowBlur: 10,
    shadowOffset: 3
  },
  [ButtonStyle.DANGER]: {
    backgroundColor: 0xef4444,
    borderColor: 0xdc2626,
    borderWidth: 3,
    textColor: '#ffffff',
    fontSize: 20,
    fontFamily: 'Arial',
    padding: { x: 30, y: 15 },
    cornerRadius: 12,
    shadowColor: 0x000000,
    shadowBlur: 10,
    shadowOffset: 3
  },
  [ButtonStyle.SUCCESS]: {
    backgroundColor: 0xf59e0b,
    borderColor: 0xd97706,
    borderWidth: 3,
    textColor: '#ffffff',
    fontSize: 20,
    fontFamily: 'Arial',
    padding: { x: 30, y: 15 },
    cornerRadius: 12,
    shadowColor: 0x000000,
    shadowBlur: 10,
    shadowOffset: 3
  },
  [ButtonStyle.GHOST]: {
    backgroundColor: 0x00000000,
    borderColor: 0x64748b,
    borderWidth: 2,
    textColor: '#e2e8f0',
    fontSize: 20,
    fontFamily: 'Arial',
    padding: { x: 30, y: 15 },
    cornerRadius: 12
  }
}

// 禁用状态样式
export const DISABLED_STYLE: Partial<ButtonStyleConfig> = {
  backgroundColor: 0x374151,
  borderColor: 0x4b5563,
  textColor: '#6b7280'
}

// 按压状态缩放比例
export const BUTTON_PRESS_SCALE = 0.92
export const BUTTON_HOVER_SCALE = 1.05

// 动画配置
export const BUTTON_TWEEN_CONFIG = {
  PRESS_DURATION: 80,
  RELEASE_DURATION: 150,
  EASE: 'Power2'
}
