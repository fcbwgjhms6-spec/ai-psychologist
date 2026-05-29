/**
 * 对话会话管理（JSON 文件存储）
 * 使用 JSON 文件持久化，无需编译原生模块
 */
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, '..', 'data');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');

/**
 * 确保数据目录和文件存在
 */
function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(SESSIONS_FILE)) {
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify({}), 'utf-8');
  }
}

/**
 * 读取所有会话
 */
function readAll() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(SESSIONS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

/**
 * 写入所有会话
 */
function writeAll(data) {
  ensureDataFile();
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

/**
 * 初始化
 */
function init() {
  ensureDataFile();
}

/**
 * 创建新会话
 * @param {string} mode - 对话模式
 * @returns {string} 会话 ID
 */
function create(mode = 'free') {
  const sessions = readAll();
  const sessionId = uuidv4();
  sessions[sessionId] = {
    id: sessionId,
    mode: mode,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  writeAll(sessions);
  return sessionId;
}

/**
 * 设置会话模式
 * @param {string} sessionId
 * @param {string} mode
 */
function setMode(sessionId, mode) {
  const sessions = readAll();
  if (sessions[sessionId]) {
    sessions[sessionId].mode = mode;
    writeAll(sessions);
  }
}

/**
 * 获取会话模式
 * @param {string} sessionId
 * @returns {string}
 */
function getMode(sessionId) {
  const sessions = readAll();
  return sessions[sessionId]?.mode || 'free';
}

/**
 * 获取所有会话列表
 * @returns {Array} 会话列表
 */
function listAll() {
  const sessions = readAll();
  return Object.values(sessions).sort((a, b) =>
    new Date(b.updatedAt) - new Date(a.updatedAt)
  );
}

/**
 * 删除会话
 * @param {string} sessionId - 会话 ID
 */
function remove(sessionId) {
  const sessions = readAll();
  delete sessions[sessionId];
  writeAll(sessions);
}

/**
 * 更新会话时间戳
 * @param {string} sessionId - 会话 ID
 */
function touch(sessionId) {
  const sessions = readAll();
  if (sessions[sessionId]) {
    sessions[sessionId].updatedAt = new Date().toISOString();
    writeAll(sessions);
  }
}

/**
 * 清理过期会话
 * @param {number} ttlMinutes - 过期时间（分钟）
 */
function cleanExpired(ttlMinutes) {
  const sessions = readAll();
  const now = new Date();
  let changed = false;

  for (const [id, session] of Object.entries(sessions)) {
    const updatedAt = new Date(session.updatedAt);
    const diffMinutes = (now - updatedAt) / (1000 * 60);
    if (diffMinutes > ttlMinutes) {
      delete sessions[id];
      changed = true;
    }
  }

  if (changed) {
    writeAll(sessions);
  }
}

module.exports = {
  init,
  create,
  listAll,
  remove,
  touch,
  cleanExpired,
  setMode,
  getMode
};
