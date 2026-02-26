# 贪吃蛇豪华版 UI 组件使用指南

## 概述

所有 UI 组件基于 **Phaser 3 原生 GameObjects** 构建，完全兼容微信小游戏环境（无 DOM 依赖）。

## 核心原则

1. **纯 Canvas 渲染** - 使用 Graphics、Text、Container
2. **响应式布局** - 基于 `scene.scale.width/height` 计算相对坐标
3. **容器化封装** - 所有面板封装进 `Phaser.GameObjects.Container`
4. **流畅动效** - 使用 Tweens 实现交互反馈

---

## 组件列表

### 1. BaseButton - 通用按钮基类

支持多种样式、触摸反馈、禁用状态。

#### 使用示例

```typescript
import { BaseButton, ButtonStyle } from '../ui'

// 创建主要按钮
const startButton = new BaseButton(
  scene,
  x, y,
  '开始游戏',
  ButtonStyle.PRIMARY
)

// 设置点击回调
startButton.setClickCallback(() => {
  console.log('按钮被点击')
})

// 禁用按钮
startButton.setDisabled(true)

// 更新文本
startButton.setText('重新开始')
```

#### 可用样式

- `ButtonStyle.PRIMARY` - 绿色主要按钮
- `ButtonStyle.SECONDARY` - 蓝色次要按钮
- `ButtonStyle.DANGER` - 红色危险按钮
- `ButtonStyle.SUCCESS` - 金色成功按钮
- `ButtonStyle.GHOST` - 透明幽灵按钮

---

### 2. ScorePanel - 分数面板

显示当前分数、最高分、连击信息，带数字滚动动画。

#### 使用示例

```typescript
import { ScorePanel } from '../ui'

// 创建分数面板
const scorePanel = new ScorePanel(scene, x, y)

// 设置最高分
scorePanel.setHighScore(1000)

// 更新当前分数（带动画）
scorePanel.setScore(150)

// 显示连击效果（3连击以上）
scorePanel.showCombo(5)

// 重置面板
scorePanel.reset()
```

---

### 3. SettingsPanel - 设置面板

音效开关、振动开关、操作模式选择，自动持久化。

#### 使用示例

```typescript
import { SettingsPanel } from '../ui'

// 创建设置面板
const settingsPanel = new SettingsPanel(scene)

// 显示面板
settingsPanel.show()

// 隐藏面板
settingsPanel.hide()

// 设置关闭回调
settingsPanel.onClose(() => {
  console.log('设置面板已关闭')
})

// 获取当前设置
const settings = settingsPanel.getSettings()
console.log(settings.soundEnabled)      // true/false
console.log(settings.vibrationEnabled)  // true/false
console.log(settings.controlMode)       // 'swipe' | 'buttons' | 'dpad'

// 屏幕旋转时更新布局
settingsPanel.updateLayout()
```

---

### 4. AchievementPopup - 成就弹窗

显示成就图标、名称、描述，带入场/退场动画。

#### 使用示例

```typescript
import { AchievementPopup, AchievementData } from '../ui'

// 创建成就弹窗
const achievementPopup = new AchievementPopup(scene)

// 定义成就数据
const achievement: AchievementData = {
  id: 'first_food',
  title: '初次尝试',
  description: '吃掉第一个食物',
  icon: '🍎',  // 可用 emoji 或 sprite key
  rarity: 'common'  // 'common' | 'rare' | 'epic' | 'legendary'
}

// 显示成就（默认3秒）
achievementPopup.show(achievement)

// 自定义显示时长
achievementPopup.show(achievement, 5000)  // 显示5秒

// 立即隐藏
achievementPopup.hideImmediate()
```

#### 稀有度颜色

- `common` - 灰色
- `rare` - 蓝色
- `epic` - 紫色
- `legendary` - 金色

---

### 5. PauseMenu - 暂停菜单

继续游戏、重新开始、返回菜单、设置入口。

#### 使用示例

```typescript
import { PauseMenu, PauseMenuCallbacks } from '../ui'

// 定义回调
const callbacks: PauseMenuCallbacks = {
  onResume: () => {
    console.log('继续游戏')
  },
  onRestart: () => {
    scene.scene.restart()
  },
  onReturnToMenu: () => {
    scene.scene.start('MenuScene')
  }
}

// 创建暂停菜单
const pauseMenu = new PauseMenu(scene, callbacks)

// 显示菜单
pauseMenu.show()

// 隐藏菜单
pauseMenu.hide()

// 屏幕旋转时更新布局
pauseMenu.updateLayout()
```

---

## 测试场景

运行 `UIScene` 测试所有组件：

```typescript
// 在场景中启动测试
this.scene.start('UIScene')

// 或在 main.ts 中添加到场景列表
scene: [BootScene, MenuScene, GameScene, GameOverScene, UIScene]
```

---

## 响应式布局原则

所有组件基于相对坐标布局，自动适配不同屏幕：

```typescript
// ❌ 错误：硬编码绝对坐标
const button = new BaseButton(scene, 500, 300, '按钮')

// ✅ 正确：使用相对坐标
const { width, height } = scene.scale
const button = new BaseButton(scene, width * 0.5, height * 0.3, '按钮')

// ✅ 正确：使用百分比
const button = new BaseButton(scene, width / 2, height / 2, '按钮')
```

---

## 性能优化建议

1. **对象池** - 频繁创建的 UI 元素应使用对象池
2. **批量渲染** - 将多个元素加入同一个 Container
3. **按需销毁** - 不再使用的 UI 组件及时调用 `destroy()`
4. **避免过度重绘** - Graphics 对象尽量复用，避免频繁 `clear()` + 重绘

---

## 文件结构

```
src/ui/
├── components/
│   ├── BaseButton.ts        # 按钮基类
│   ├── ScorePanel.ts        # 分数面板
│   ├── SettingsPanel.ts     # 设置面板
│   ├── AchievementPopup.ts  # 成就弹窗
│   └── PauseMenu.ts         # 暂停菜单
├── styles/
│   └── ButtonStyles.ts      # 按钮样式配置
└── index.ts                 # 统一导出
```

---

## 微信小游戏适配

所有组件已针对微信小游戏优化：

- ✅ 无 DOM 依赖
- ✅ 纯 Canvas 渲染
- ✅ 触摸事件兼容
- ✅ 自动适配不同分辨率
- ✅ 刘海屏安全区支持（通过相对布局）

---

## 下一步

1. 在 `GameScene` 中集成 `ScorePanel`
2. 在 `MenuScene` 中使用 `SettingsPanel`
3. 添加成就系统触发 `AchievementPopup`
4. 实现游戏暂停功能使用 `PauseMenu`
