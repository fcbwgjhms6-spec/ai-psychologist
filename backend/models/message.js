/**
 * 消息存储管理（JSON 文件存储）
 * 使用 JSON 文件持久化，无需编译原生模块
 */
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

/**
 * 确保数据目录和文件存在
 */
function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(MESSAGES_FILE)) {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify({}), 'utf-8');
  }
}

/**
 * 读取所有消息
 */
function readAll() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(MESSAGES_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

/**
 * 写入所有消息
 */
function writeAll(data) {
  ensureDataFile();
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

/**
 * 初始化
 */
function init() {
  ensureDataFile();
}

/**
 * 添加消息
 * @param {string} sessionId - 会话 ID
 * @param {string} role - 'user' 或 'assistant'
 * @param {string} content - 消息内容
 */
function add(sessionId, role, content) {
  const allMessages = readAll();

  if (!allMessages[sessionId]) {
    allMessages[sessionId] = [];
  }

  allMessages[sessionId].push({
    id: Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    sessionId,
    role,
    content,
    createdAt: new Date().toISOString()
  });

  writeAll(allMessages);
}

/**
 * 获取会话的消息历史
 * @param {string} sessionId - 会话 ID
 * @param {number} limit - 获取最近多少条
 * @returns {Array} 消息列表
 */
function getHistory(sessionId, limit = 50) {
  const allMessages = readAll();
  const messages = allMessages[sessionId] || [];
  return messages.slice(-limit);
}

/**
 * 删除会话的所有消息
 * @param {string} sessionId - 会话 ID
 */
function removeBySession(sessionId) {
  const allMessages = readAll();
  delete allMessages[sessionId];
  writeAll(allMessages);
}

/**
 * 获取会话的消息数量
 * @param {string} sessionId - 会话 ID
 * @returns {number} 消息数量
 */
function count(sessionId) {
  const allMessages = readAll();
  return (allMessages[sessionId] || []).length;
}

module.exports = {
  init,
  add,
  getHistory,
  removeBySession,
  count
};
