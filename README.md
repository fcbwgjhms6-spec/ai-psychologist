# 🌿 AI 心理咨询师 - 微信小程序

一个温暖的 AI 心理咨询师，基于卡尔·罗杰斯风格，融入 CBT 和正念技巧，帮助你梳理情绪。

> 这不是严肃的心理治疗，而是一个高情商、懂共情的聊天伙伴。

---

## 📂 项目结构

```
psychologist-weapp/
├── backend/              # 后端服务器（Node.js）
│   ├── server.js         # 服务器入口
│   ├── package.json      # 依赖配置
│   ├── .env              # API密钥配置（需要修改）
│   ├── routes/chat.js    # 对话API
│   ├── services/
│   │   ├── ai.js         # DeepSeek API 调用
│   │   └── prompt.js     # 心理咨询师角色设定
│   ├── models/
│   │   ├── session.js    # 会话管理
│   │   └── message.js    # 消息存储
│   └── middleware/        # 错误处理
│
├── miniprogram/          # 微信小程序前端
│   ├── app.js            # 小程序入口
│   ├── app.json          # 全局配置
│   ├── app.wxss          # 全局样式（暖色主题）
│   ├── pages/
│   │   ├── index/        # 欢迎页
│   │   └── chat/         # 聊天页（核心页面）
│   └── utils/
│       ├── api.js        # API通信
│       ├── config.js     # 配置
│       └── storage.js    # 本地存储
│
└── README.md             # 👈 本文件
```

---

## 📋 运行流程（先做第1步和第2步即可测试）

```
你 → 微信小程序 → 后端服务器 → DeepSeek AI → 回复给你
```

---

## 🚀 第一步：获取 DeepSeek API Key（免费）

本项目的 AI 使用 DeepSeek，国内可访问，成本极低（**约1元/百万token**）。

1. 打开 https://platform.deepseek.com/
2. 点击右上角「登录/注册」（用手机号或邮箱注册）
3. 登录后，点击左侧「API Keys」
4. 点击「创建 API Key」，复制生成的 Key
5. 新用户有 **500万 token 免费额度**，足够测试很久

---

## 🚀 第二步：启动后端服务

### 2.1 配置 API Key

1. 用记事本打开 `backend/.env` 文件
2. 找到这一行：`DEEPSEEK_API_KEY=YOUR_DEEPSEEK_API_KEY_HERE`
3. 把 `YOUR_DEEPSEEK_API_KEY_HERE` 替换成你刚才复制的 Key

修改后应该是这样：
```
DEEPSEEK_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 2.2 启动服务器

**如果你电脑上安装了 Node.js：**

1. 打开终端（命令提示符）
2. 进入 backend 目录：
   ```bash
   cd C:\Users\56591\Desktop\新建文件夹\psychologist-weapp\backend
   ```
3. 安装依赖（第一次运行需要）：
   ```bash
   npm install
   ```
4. 启动服务器：
   ```bash
   node server.js
   ```
5. 看到如下提示说明启动成功：
   ```
   🌿 AI 心理咨询师 后端服务
   运行端口: 3000
   ```

> ⚠️ **注意**：启动后 **不要关闭这个终端窗口**，关闭后服务器就停了。

**验证后端是否运行成功：**
- 在浏览器中打开 http://localhost:3000
- 能看到一个暖色背景的欢迎页面，"服务正在运行中"
- 或者打开 http://localhost:3000/api/health，看到 JSON 返回

---

## 🚀 第三步：在微信开发者工具中预览小程序

### 3.1 下载微信开发者工具

1. 打开 https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html
2. 下载稳定版（Stable Build）
3. 安装，用微信扫码登录

### 3.2 打开项目

1. 打开微信开发者工具
2. 点击「导入项目」
3. 项目目录选择：`C:\Users\56591\Desktop\新建文件夹\psychologist-weapp\miniprogram`
4. AppID 选择「测试号」（不需要注册即可预览）
5. 点击「导入」

### 3.3 配置后端地址

后端运行在本地的 `http://localhost:3000`，微信开发者工具的模拟器中可以直接访问。

> ⚠️ **注意**：如果要在**手机真机**上预览，需要让手机和电脑连接同一个 Wi-Fi，然后：
> 1. 查看电脑的局域网 IP（Windows 上打开 cmd，输入 `ipconfig`，找到 IPv4 地址）
> 2. 在 `miniprogram/utils/config.js` 中，将 `localhost` 改为你的电脑 IP
>    例如：`http://192.168.1.100:3000`
> 3. 手机上预览时注意：微信小程序**不能直接访问 localhost**，必须用局域网 IP

### 3.4 预览

1. 点击工具栏的「编译」
2. 欢迎页面应该会出现
3. 点击「我开始倾诉」进入聊天页
4. 输入消息，点击发送，等待 AI 回复

---

## 🚀 第四步：部署到线上（可选）

当你想让朋友也能使用时，需要把后端部署到云服务器上。

### 方案一：Railway（推荐，免费额度够用）

1. 打开 https://railway.app/
2. 用 GitHub 账号登录
3. 点击「New Project」→「Deploy from GitHub」
4. 上传本项目到 GitHub，选择 `backend` 目录
5. 在 Railway 的项目设置中添加环境变量：
   - `DEEPSEEK_API_KEY`：你的 DeepSeek API Key
   - `PORT`：3000
6. Railway 会自动部署，部署完成后会分配一个 URL（如 `xxx.railway.app`）
7. 修改 `miniprogram/utils/config.js` 中的 API 地址为这个 URL

### 方案二：阿里云 / 腾讯云服务器

1. 购买一台云服务器（最低配即可，约 50元/月）
2. 安装 Node.js
3. 上传 `backend` 目录到服务器
4. 配置 `.env` 文件
5. 用 `npm install && node server.js` 启动
6. 建议使用 pm2 管理进程：`npm install -g pm2 && pm2 start server.js`

---

## ⚙️ 配置文件说明

### backend/.env

```env
DEEPSEEK_API_KEY=你的API密钥           # 必填！在 platform.deepseek.com 获取
DEEPSEEK_BASE_URL=https://api.deepseek.com  # 一般不用改
PORT=3000                              # 服务端口，默认3000
SESSION_TTL_MINUTES=1440              # 会话保留时间（分钟），默认24小时
```

### miniprogram/utils/config.js

```javascript
apiBaseUrl: 'http://localhost:3000'    // 后端服务器地址
```

- 本地测试：`http://localhost:3000`
- 手机预览：`http://你的电脑IP:3000`（如 `http://192.168.1.100:3000`）
- 线上部署：你的云服务器域名或 Railway URL

---

## 🎨 设计说明

### 色彩方案

| 用途 | 颜色 | 色值 |
|------|------|------|
| 背景色 | 米白暖色 | `#FFF8F0` |
| 主色调 | 暖褐色 | `#C4956A` |
| AI 气泡 | 浅暖灰 | `#F5EDE6` |
| 用户气泡 | 暖色渐变 | `#C4956A` → `#D4A574` |
| 文字色 | 深灰褐 | `#3D3228` |
| 辅色 | 豆沙粉 | `#E8B4B8` |

### 心理咨询师风格

基于卡尔·罗杰斯的 **人本主义心理学**：
- **真诚一致** — 不做作，不机械
- **无条件积极关注** — 不评判，完全接纳
- **共情理解** — 先理解感受，再温和引导

---

## 🔧 常见问题

### Q: 发送消息后一直没回复？
- 检查后端终端是否在运行（不要关闭）
- 检查 `.env` 中的 API Key 是否正确
- 检查 DeepSeek 账户余额是否充足

### Q: 提示"无法连接到服务器"？
- 确认后端已启动（看到终端输出）
- 小程序中 `config.js` 的地址是否正确
- 手机预览时要用电脑的局域网IP，不能用 localhost

### Q: 回复内容不符合预期？
- 可以修改 `backend/services/prompt.js` 中的系统提示词
- 调整 `temperature` 参数（在 `backend/services/ai.js` 中）
  - 数值越高回复越有创造性（当前 0.7）
  - 数值越低回复越稳定（可调至 0.5）

### Q: 想更换其他 AI 模型？
修改 `backend/services/ai.js` 中的 model 字段：
- DeepSeek: `deepseek-chat`
- 通义千问: 需修改 base_url 为阿里云地址
- 智谱 GLM: 需修改 base_url 为智谱地址

---

## 📝 技术栈

| 组件 | 技术 |
|------|------|
| 前端 | 微信小程序（WXML+WXSS+JS） |
| 后端 | Node.js + Express |
| AI | DeepSeek API |
| 存储 | JSON 文件（无需数据库） |

---

## 📄 许可证

MIT License - 可自由使用和修改
