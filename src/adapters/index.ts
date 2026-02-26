/**
 * 适配器模块统一导出
 */

export { WeChatAdapter, wechatAdapter, isWeChatMiniGame } from './wechat/WeChatAdapter'
export {
  StorageAdapter,
  storageAdapter,
  SaveDataManager,
  saveDataManager,
  GameSaveData,
  DEFAULT_SAVE_DATA
} from './wechat/storage'
