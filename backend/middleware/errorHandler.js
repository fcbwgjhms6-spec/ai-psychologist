/**
 * 全局错误处理中间件
 */
function errorHandler(err, req, res, next) {
  console.error('服务器错误:', err.message);
  console.error(err.stack);

  // 区分已知错误和未知错误
  const statusCode = err.statusCode || 500;
  const message = err.statusCode ? err.message : '服务器内部错误，请稍后再试';

  res.status(statusCode).json({
    success: false,
    message: message
  });
}

module.exports = errorHandler;
