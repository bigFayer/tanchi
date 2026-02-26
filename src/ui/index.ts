/**
 * UI 组件统一导出
 */

// 按钮组件
export { BaseButton } from './components/BaseButton'
export { ButtonStyle } from './styles/ButtonStyles'
export type { ButtonStyleConfig } from './styles/ButtonStyles'

// 分数面板
export { ScorePanel } from './components/ScorePanel'

// 设置面板
export { SettingsPanel } from './components/SettingsPanel'
export type { GameSettings } from './components/SettingsPanel'

// 成就弹窗
export { AchievementPopup } from './components/AchievementPopup'
export type { AchievementData } from './components/AchievementPopup'

// 暂停菜单
export { PauseMenu } from './components/PauseMenu'
export type { PauseMenuCallbacks } from './components/PauseMenu'
