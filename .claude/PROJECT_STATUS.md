# 贪吃蛇微信小游戏 - 项目状态

## 项目概览
- **项目名称**: Snake Deluxe (贪吃蛇豪华版)
- **技术栈**: Phaser 3 + TypeScript + Vite
- **目标平台**: Web + 微信小游戏
- **工作目录**: E:\py脚本\tanchishe

## 已完成模块

### 核心配置
- `package.json` - 项目配置
- `tsconfig.json` - TypeScript 配置
- `vite.config.ts` - Vite 构建配置（支持 wechat 模式）
- `index.html` - Web 入口

### 游戏配置
- `src/config/GameConfig.ts` - 基础配置（网格、蛇、食物参数）
- `src/config/GameDesignConfig.ts` - 游戏数值系统（难度、成就、挑战）

### 场景系统
- `src/scenes/BootScene.ts` - 资源加载、程序化生成图形
- `src/scenes/MenuScene.ts` - 主菜单
- `src/scenes/GameScene.ts` - 游戏主循环
- `src/scenes/GameOverScene.ts` - 游戏结束
- `src/scenes/UIScene.ts` - UI 测试场景

### 游戏实体
- `src/entities/Snake.ts` - 蛇类（对象池、网格移动）
- `src/entities/Food.ts` - 食物管理器（对象池、特殊食物）

### 管理器
- `src/managers/ParticleManager.ts` - 粒子效果
- `src/managers/InputManager.ts` - 输入处理（键盘+触屏）

### UI 组件
- `src/ui/components/BaseButton.ts` - 通用按钮
- `src/ui/components/ScorePanel.ts` - 分数面板
- `src/ui/components/SettingsPanel.ts` - 设置面板
- `src/ui/components/AchievementPopup.ts` - 成就弹窗
- `src/ui/components/PauseMenu.ts` - 暂停菜单
- `src/ui/styles/ButtonStyles.ts` - 按钮样式

### 数据系统
- `src/data/Achievements.ts` - 11个成就定义
- `src/data/Challenges.ts` - 每日挑战系统

### 微信适配
- `src/adapters/wechat/WeChatAdapter.ts` - 微信 API 桥接
- `src/adapters/wechat/storage.ts` - 存储适配、存档管理
- `game.json` - 微信小游戏配置
- `project.config.json` - 微信开发者工具配置

## 已修复的 Bug
1. **蛇头拐弯偏移问题** - 原因是 `setOrigin(0, 0)` 导致旋转时偏移
   - 修复：改为 `setOrigin(0.5, 0.5)`，坐标计算改为格子中心

## 构建命令
```bash
npm run dev          # 开发服务器 (localhost:3000)
npm run build        # Web 构建 -> dist/
npm run build:wechat # 微信构建 -> dist-wechat/
```

## 关键数值
- 游戏尺寸: 800x600
- 网格: 40x30, 每格 20px
- 蛇初始长度: 3
- 基础移动间隔: 150ms
- 最快速度: 60ms

## 待办事项
- [ ] 微信小游戏适配层 (weapp-adapter)
- [ ] 音效系统
- [ ] 更多特殊食物类型
- [ ] 排行榜功能
