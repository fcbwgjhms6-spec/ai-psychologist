/**
 * 小程序配置
 */

const config = {
  // API 基础地址 - 改成你电脑的 IP（手机和电脑必须在同一 Wi-Fi）
  apiBaseUrl: 'http://192.168.31.185:3000',

  // API 版本路径
  apiPrefix: '/api',

  // 请求超时时间（毫秒）
  requestTimeout: 30000,

  // 构建完整的 API URL
  getUrl(path) {
    return `${this.apiBaseUrl}${this.apiPrefix}${path}`;
  }
};

module.exports = config;
