/**
 * AI 心理咨询师 - 后端服务器
 * 基于 Express 的 Node.js 服务
 */
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const errorHandler = require('./middleware/errorHandler');
const chatRouter = require('./routes/chat');
const sessionModel = require('./models/session');
const messageModel = require('./models/message');

const app = express();
const PORT = process.env.PORT || 3000;

// ========== 中间件配置 ==========

// CORS 跨域（允许小程序访问）
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// JSON 请求体解析
app.use(express.json({ limit: '1mb' }));

// 请求日志（简单打印到控制台）
app.use((req, res, next) => {
  const timestamp = new Date().toLocaleString('zh-CN');
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// ========== 初始化数据库 ==========

sessionModel.init();
messageModel.init();

// 定时清理过期会话（每小时执行一次）
const SESSION_TTL = parseInt(process.env.SESSION_TTL_MINUTES) || 1440;
setInterval(() => {
  try {
    sessionModel.cleanExpired(SESSION_TTL);
  } catch (err) {
    console.error('清理过期会话失败:', err.message);
  }
}, 60 * 60 * 1000);

// ========== 路由配置 ==========

app.use('/api/chat', chatRouter);

// 健康检查接口
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'AI 心理咨询师服务运行中',
    timestamp: new Date().toISOString()
  });
});

// 首页
app.get('/', (req, res) => {
  res.send(`
    <div style="text-align:center;padding:80px 20px;font-family:sans-serif;background:#FFF8F0;min-height:100vh;">
      <h1 style="color:#C4956A;font-weight:300;font-size:2.5em;">🌿 AI 心理咨询师</h1>
      <p style="color:#8B7355;font-size:1.2em;max-width:500px;margin:20px auto;line-height:1.8;">
        服务正在运行中<br>
        请通过微信小程序客户端连接使用
      </p>
      <p style="color:#B8A08A;font-size:0.9em;margin-top:40px;">
        <a href="/api/health" style="color:#C4956A;">检查服务状态</a>
      </p>
    </div>
  `);
});

// 404 处理
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: '接口不存在'
  });
});

// 全局错误处理
app.use(errorHandler);

// ========== 启动服务器 ==========

app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log('  🌿 AI 心理咨询师 后端服务');
  console.log(`  运行端口: ${PORT}`);
  console.log(`  健康检查: http://localhost:${PORT}/api/health`);
  console.log('='.repeat(50));
  console.log('');
  console.log('📝 使用说明:');
  console.log('  1. 请确保已在 .env 文件中配置 DEEPSEEK_API_KEY');
  console.log('  2. 微信小程序需将 API 地址指向本服务器地址');
  console.log('  3. 按 Ctrl+C 停止服务');
  console.log('');
});
