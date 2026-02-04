# 修复说明：Headers 和 Body 为空的问题

## 问题原因

1. **Request Body 处理不当**
   - 原来直接使用 `req.body.toString()` 可能失败
   - 没有检查 Buffer 类型

2. **Response Body 处理不当**
   - 使用 `responseType: 'text'` 可能导致某些响应丢失
   - 没有正确处理 ArrayBuffer 类型

3. **Headers 可能被过滤**
   - 某些 headers 在转发时被删除

## 修复内容

### 1. proxy.ts
- ✅ 改用 `responseType: 'arraybuffer'` 获取原始响应
- ✅ 正确检查和处理 Buffer 类型的请求体
- ✅ 保留更多原始 headers

### 2. server.ts 和 server-dual-port.ts
- ✅ 添加 Buffer 类型检查
- ✅ 正确转换 ArrayBuffer 到字符串
- ✅ 处理二进制数据（显示大小而不是内容）
- ✅ 添加错误处理，防止转换失败
- ✅ 在控制台显示 body 预览（前 200 字符）
- ✅ 过滤 transfer-encoding header 避免冲突

## 测试方法

### 方法 1：使用测试脚本

```bash
# 终端 1：启动服务
npm run dev

# 终端 2：运行测试
./test.sh
```

### 方法 2：手动测试

```bash
# 启动服务
npm run dev

# 测试 GET 请求
curl -v http://localhost:3000/api/test

# 测试 POST 请求（带 JSON body）
curl -v -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -H "X-Custom-Header: test-value" \
  -d '{"name":"测试","email":"test@example.com"}'

# 测试 PUT 请求
curl -v -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"updated"}'
```

## 验证清单

现在你应该能看到：

### ✅ 控制台输出
```
=== Incoming Request ===
POST /api/users
Headers: {
  "content-type": "application/json",
  "x-custom-header": "test-value",
  ...
}
Body: {"name":"测试","email":"test@example.com"}
========================

=== Response ===
Status: 200 OK
Duration: 125ms
Body preview: {"id":1,"name":"测试","email":"test@example.com","created_at":"2024-01-31...
================
```

### ✅ 日志文件 (requests.log)
```json
{
  "timestamp": "2024-01-31T10:30:00.000Z",
  "method": "POST",
  "url": "/api/users",
  "headers": {
    "content-type": "application/json",
    "x-custom-header": "test-value"
  },
  "body": "{\"name\":\"测试\",\"email\":\"test@example.com\"}",
  "response": {
    "status": 200,
    "statusText": "OK",
    "headers": {...},
    "body": "{\"id\":1,\"name\":\"测试\"...}",
    "duration": "125ms"
  }
}
```

### ✅ Web 仪表板
- 显示完整的请求 headers
- 显示请求 body（JSON 格式化）
- 显示响应 headers
- 显示响应 body（JSON 格式化）
- 显示响应状态和耗时

## 特殊情况处理

### 二进制数据
如果请求或响应是二进制数据（图片、文件等），会显示：
```
[Binary data: 12345 bytes]
```

### 空 Body
- GET 请求通常没有 body，这是正常的
- 如果 POST/PUT 请求没有 body，检查客户端是否正确发送

### Headers 为空
如果 headers 仍然为空，检查：
1. 客户端是否发送了 headers
2. 使用 `curl -v` 查看实际发送的内容
3. 检查目标服务器是否正常响应

## 常见问题

### Q: 为什么 GET 请求的 body 是空的？
A: 这是正常的，GET 请求通常不包含 body。

### Q: 为什么某些 headers 没有显示？
A: 某些 headers（如 host, connection, content-length）会被自动处理，不会显示在日志中。

### Q: 响应 body 显示为 [Binary data]？
A: 这表示响应是二进制数据（如图片、PDF 等），无法显示为文本。

## 下一步

如果问题仍然存在：
1. 检查目标服务器 (config.json 中的 targetUrl) 是否正常运行
2. 使用 `curl -v` 直接测试目标服务器
3. 查看控制台是否有错误信息
4. 检查 requests.log 文件内容
