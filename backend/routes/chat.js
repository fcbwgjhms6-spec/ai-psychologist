/**
 * 对话 API 路由
 * 支持多种对话模式
 */
const express = require('express');
const router = express.Router();
const aiService = require('../services/ai');
const promptService = require('../services/prompt');
const sessionModel = require('../models/session');
const messageModel = require('../models/message');

/**
 * POST /api/chat/send
 * 发送消息并获取 AI 回复
 * Body: { sessionId: string, content: string, mode?: string }
 * mode 可选值: free(默认), vent, solve, relax, explore
 */
router.post('/send', async (req, res, next) => {
  try {
    const { sessionId, content, mode } = req.body;

    // 参数校验
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      const err = new Error('消息内容不能为空');
      err.statusCode = 400;
      throw err;
    }

    if (content.length > 2000) {
      const err = new Error('消息内容过长，请精简后重试');
      err.statusCode = 400;
      throw err;
    }

    // 校验模式是否有效
    const validModes = ['free', 'vent', 'solve', 'relax', 'explore'];
    const currentMode = validModes.includes(mode) ? mode : 'free';

    // 处理会话
    let currentSessionId = sessionId;
    if (!currentSessionId || currentSessionId === 'new') {
      currentSessionId = sessionModel.create();
      // 在新会话中记录模式
      sessionModel.setMode(currentSessionId, currentMode);
    } else {
      const sessions = sessionModel.listAll();
      const exists = sessions.some(s => s.id === currentSessionId);
      if (!exists) {
        currentSessionId = sessionModel.create();
        sessionModel.setMode(currentSessionId, currentMode);
      }
    }

    sessionModel.touch(currentSessionId);

    // 保存用户消息
    messageModel.add(currentSessionId, 'user', content.trim());

    // 获取最近50条对话历史
    const history = messageModel.getHistory(currentSessionId, 50);

    // 根据模式构建消息列表
    const messages = promptService.buildMessages(history, currentMode);

    // 调用 AI 获取回复
    const reply = await aiService.chatCompletion(messages);

    // 保存 AI 回复
    messageModel.add(currentSessionId, 'assistant', reply);

    res.json({
      success: true,
      data: {
        reply: reply,
        sessionId: currentSessionId,
        mode: currentMode
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/chat/new
 * 创建新会话（可指定模式）
 * Body: { mode?: string }
 */
router.post('/new', (req, res) => {
  const { mode } = req.body;
  const sessionId = sessionModel.create(mode || 'free');
  res.json({
    success: true,
    data: { sessionId }
  });
});

/**
 * GET /api/chat/history
 * 获取会话历史
 */
router.get('/history', (req, res, next) => {
  try {
    const { sessionId } = req.query;
    if (!sessionId) {
      const err = new Error('缺少 sessionId 参数');
      err.statusCode = 400;
      throw err;
    }

    const history = messageModel.getHistory(sessionId, 50);
    res.json({
      success: true,
      data: { messages: history }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/chat/sessions
 * 获取所有会话列表
 */
router.get('/sessions', (req, res) => {
  const sessions = sessionModel.listAll();
  res.json({
    success: true,
    data: { sessions }
  });
});

module.exports = router;
