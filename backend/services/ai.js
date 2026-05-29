/**
 * DeepSeek API 集成服务
 * 负责与 DeepSeek 大模型通信
 */
const axios = require('axios');

// 从环境变量读取配置
const API_KEY = process.env.DEEPSEEK_API_KEY;
const BASE_URL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';

/**
 * 调用 DeepSeek 聊天补全 API
 * @param {Array} messages - 消息列表（包含 system prompt 和对话历史）
 * @returns {Promise<string>} AI 回复内容
 */
async function chatCompletion(messages) {
  // 检查 API Key 是否已配置
  if (!API_KEY || API_KEY === 'YOUR_DEEPSEEK_API_KEY_HERE') {
    const configErr = new Error('请先在 backend/.env 文件中配置你的 DeepSeek API Key');
    configErr.statusCode = 400;
    throw configErr;
  }

  try {
    const response = await axios.post(
      `${BASE_URL}/v1/chat/completions`,
      {
        model: 'deepseek-chat',
        messages: messages,
        temperature: 0.5,        // 温度0.5，回复更稳定集中
        max_tokens: 1024,        // 单次回复最大长度
        top_p: 0.9,
        frequency_penalty: 0.3,  // 轻微降低重复性
        presence_penalty: 0.3,   // 鼓励话题多样性
        stream: false
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`
        },
        timeout: 30000  // 30秒超时
      }
    );

    // 提取 AI 回复内容
    const content = response.data.choices[0].message.content;
    return content;

  } catch (error) {
    // 处理不同类型的错误
    let err;

    if (error.response) {
      // API 返回错误状态码
      const status = error.response.status;
      const errorData = error.response.data;

      if (status === 401) {
        err = new Error('API Key 无效，请检查 .env 文件中的配置');
      } else if (status === 429) {
        err = new Error('请求过于频繁，请稍后再试');
      } else if (status === 402) {
        err = new Error('账户余额不足，请前往 platform.deepseek.com 充值');
      } else {
        err = new Error(`AI 服务错误 (${status}): ${errorData.error?.message || '未知错误'}`);
      }
      err.statusCode = status;
    } else if (error.code === 'ECONNREFUSED') {
      err = new Error('无法连接到 DeepSeek 服务，请检查网络连接');
      err.statusCode = 503;
    } else if (error.code === 'ETIMEDOUT') {
      err = new Error('AI 响应超时，请稍后再试');
      err.statusCode = 504;
    } else {
      err = new Error(`请求失败: ${error.message}`);
      err.statusCode = 500;
    }

    throw err;
  }
}

module.exports = {
  chatCompletion
};
