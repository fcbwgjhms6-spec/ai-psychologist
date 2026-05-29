/**
 * 本地存储工具
 * 管理小程序本地的数据存储
 */

const STORAGE_KEYS = {
  // 欢迎页是否已展示过
  WELCOME_SHOWN: 'welcome_shown',
  // 对话历史（本地缓存）
  CHAT_HISTORY: 'chat_history',
  // 会话ID
  SESSION_ID: 'sessionId'
};

/**
 * 检查是否首次使用
 * @returns {boolean}
 */
function isFirstVisit() {
  return !wx.getStorageSync(STORAGE_KEYS.WELCOME_SHOWN);
}

/**
 * 标记欢迎页已展示
 */
function markWelcomeShown() {
  wx.setStorageSync(STORAGE_KEYS.WELCOME_SHOWN, true);
}

/**
 * 保存对话历史到本地（用于展示）
 * @param {string} sessionId
 * @param {Array} messages
 */
function saveChatHistory(sessionId, messages) {
  const allHistory = wx.getStorageSync(STORAGE_KEYS.CHAT_HISTORY) || {};
  allHistory[sessionId] = messages;
  wx.setStorageSync(STORAGE_KEYS.CHAT_HISTORY, allHistory);
}

/**
 * 获取本地对话历史
 * @param {string} sessionId
 * @returns {Array}
 */
function getChatHistory(sessionId) {
  const allHistory = wx.getStorageSync(STORAGE_KEYS.CHAT_HISTORY) || {};
  return allHistory[sessionId] || [];
}

/**
 * 清除所有本地数据
 */
function clearAll() {
  wx.clearStorageSync();
}

module.exports = {
  STORAGE_KEYS,
  isFirstVisit,
  markWelcomeShown,
  saveChatHistory,
  getChatHistory,
  clearAll
};
