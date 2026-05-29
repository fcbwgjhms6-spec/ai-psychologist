/**
 * API 通信模块
 * 封装与后端服务器的所有网络请求
 */
const config = require('./config');

/**
 * 发送消息并获取AI回复
 * @param {string} sessionId - 会话ID（新会话传 'new'）
 * @param {string} content - 消息内容
 * @param {string} mode - 对话模式（free/vent/solve/relax/explore）
 * @returns {Promise<{reply: string, sessionId: string}>}
 */
function sendMessage(sessionId, content, mode) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: config.getUrl('/chat/send'),
      method: 'POST',
      data: {
        sessionId: sessionId || 'new',
        content: content,
        mode: mode || 'free'
      },
      timeout: config.requestTimeout,
      header: {
        'Content-Type': 'application/json'
      },
      success(res) {
        if (res.data && res.data.success) {
          resolve(res.data.data);
        } else {
          reject(new Error(res.data?.message || '请求失败'));
        }
      },
      fail(err) {
        console.error('网络请求失败:', err);
        if (err.errno === 600001 || err.errMsg?.includes('timeout')) {
          reject(new Error('连接超时，请检查网络或后端服务是否启动'));
        } else if (err.errMsg?.includes('fail')) {
          reject(new Error('无法连接到服务器，请确认后端地址配置正确'));
        } else {
          reject(new Error('网络请求失败，请稍后再试'));
        }
      }
    });
  });
}

/**
 * 创建新会话
 * @returns {Promise<string>} 新的会话ID
 */
function createNewSession() {
  return new Promise((resolve, reject) => {
    wx.request({
      url: config.getUrl('/chat/new'),
      method: 'POST',
      timeout: config.requestTimeout,
      header: {
        'Content-Type': 'application/json'
      },
      success(res) {
        if (res.data && res.data.success) {
          resolve(res.data.data.sessionId);
        } else {
          reject(new Error('创建会话失败'));
        }
      },
      fail(err) {
        reject(new Error('创建会话失败: ' + (err.errMsg || '网络错误')));
      }
    });
  });
}

/**
 * 检查后端服务健康状态
 * @returns {Promise<boolean>}
 */
function checkHealth() {
  return new Promise((resolve) => {
    wx.request({
      url: config.getUrl('/health'),
      method: 'GET',
      timeout: 5000,
      success(res) {
        resolve(res.data && res.data.success);
      },
      fail() {
        resolve(false);
      }
    });
  });
}

module.exports = {
  sendMessage,
  createNewSession,
  checkHealth
};
