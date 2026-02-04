# API Key 转换功能

## 功能说明

自动将 `x-api-key` 请求头转换为 `authorization: Bearer {token}` 格式。

## 使用场景

某些 API 服务（如 OpenAI）使用 `authorization: Bearer {token}` 格式，但你的客户端可能使用 `x-api-key` 格式。这个功能可以自动转换，无需修改客户端代码。

## 工作原理

1. **检查 authorization 头**
   - 如果请求已经有 `authorization` 头，不做任何转换
   - 保持原有的 authorization 头不变

2. **查找 x-api-key 头**
   - 支持多种大小写格式：`x-api-key`, `X-Api-Key`, `X-API-KEY`
   - 如果找到，创建新的 `authorization` 头

3. **转换格式**
   - 原始：`x-api-key: sk-abc123`
   - 转换后：`authorization: Bearer sk-abc123`

4. **转发请求**
   - 使用转换后的 headers 转发到目标服务器
   - 目标服务器收到的是标准的 `authorization` 头

## 配置

在 `config.json` 中配置：

```json
{
  "port": 3000,
  "targetUrl": "https://api.openai.com",
  "logFile": "requests.log",
  "transformApiKey": true
}
```

### 配置选项

| 选项 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| transformApiKey | boolean | true | 是否启用 API key 转换 |

设置为 `false` 可以禁用此功能。

## 示例

### 示例 1：转换 x-api-key

**客户端发送：**
```bash
curl http://localhost:3000/v1/chat/completions \
  -H "x-api-key: sk-5bafd86c6482db5b35990ac4de8065d6602c63e86466e492a692a516dd52bf90" \
  -H "Content-Type: application/json" \
  -d '{"model":"gpt-3.5-turbo","messages":[{"role":"user","content":"Hello"}]}'
```

**代理转发到目标服务器：**
```
POST /v1/chat/completions
authorization: Bearer sk-5bafd86c6482db5b35990ac4de8065d6602c63e86466e492a692a516dd52bf90
Content-Type: application/json
```

**控制台输出：**
```
=== Incoming Request ===
POST /v1/chat/completions
Headers: {
  "x-api-key": "sk-5bafd86c6482db5b35990ac4de8065d6602c63e86466e492a692a516dd52bf90",
  "content-type": "application/json"
}
========================

🔑 Transformed x-api-key to authorization header

=== Response ===
Status: 200 OK
Duration: 1250ms
🔑 Header Transformation: {
  "x-api-key": "sk-5bafd86c6482db5b35990ac4de8065d6602c63e86466e492a692a516dd52bf90",
  "authorization": "Bearer sk-5bafd86c6482db5b35990ac4de8065d6602c63e86466e492a692a516dd52bf90"
}
================
```

### 示例 2：已有 authorization 头（不转换）

**客户端发送：**
```bash
curl http://localhost:3000/v1/chat/completions \
  -H "authorization: Bearer my-token" \
  -H "x-api-key: sk-should-not-be-used" \
  -H "Content-Type: application/json"
```

**代理转发到目标服务器：**
```
POST /v1/chat/completions
authorization: Bearer my-token
Content-Type: application/json
```

**说明：**
- 因为已经有 `authorization` 头，所以不会转换
- `x-api-key` 被忽略
- 保持原有的 `authorization` 头

### 示例 3：没有任何认证头

**客户端发送：**
```bash
curl http://localhost:3000/v1/models \
  -H "Content-Type: application/json"
```

**代理转发到目标服务器：**
```
GET /v1/models
Content-Type: application/json
```

**说明：**
- 没有 `x-api-key` 也没有 `authorization`
- 不做任何转换，直接转发

## 日志记录

转换信息会被记录在多个地方：

### 1. 控制台输出
```
🔑 Transformed x-api-key to authorization header
🔑 Header Transformation: {
  "x-api-key": "sk-...",
  "authorization": "Bearer sk-..."
}
```

### 2. 日志文件 (requests.log)
```json
{
  "timestamp": "2024-01-31T10:30:00.000Z",
  "method": "POST",
  "url": "/v1/chat/completions",
  "headers": {
    "x-api-key": "sk-...",
    "content-type": "application/json"
  },
  "headerTransformation": {
    "x-api-key": "sk-...",
    "authorization": "Bearer sk-..."
  },
  "response": {...}
}
```

### 3. Web 仪表板
- 显示原始请求头（包含 x-api-key）
- 显示转换信息
- 显示发送到目标服务器的头（包含 authorization）

## 测试

使用提供的测试脚本：

```bash
./test-api-key.sh
```

或手动测试：

```bash
# 启动服务
npm run dev

# 测试转换
curl http://localhost:3000/api/test \
  -H "x-api-key: sk-test123"

# 查看日志
tail -f requests.log
```

## 安全注意事项

1. **API Key 会被记录**
   - API key 会出现在日志文件中
   - 确保日志文件的访问权限正确设置
   - 不要将日志文件提交到版本控制系统

2. **生产环境建议**
   - 使用环境变量存储敏感配置
   - 定期清理日志文件
   - 考虑加密日志文件

3. **日志文件保护**
   ```bash
   # 设置日志文件权限（仅所有者可读写）
   chmod 600 requests.log
   ```

## 禁用功能

如果不需要此功能，在 `config.json` 中设置：

```json
{
  "transformApiKey": false
}
```

或者删除该配置项（默认启用）。

## 常见问题

### Q: 为什么我的 x-api-key 没有被转换？
A: 检查以下几点：
1. `config.json` 中 `transformApiKey` 是否为 `true`
2. 请求是否已经包含 `authorization` 头
3. header 名称是否正确（支持 `x-api-key`, `X-Api-Key`, `X-API-KEY`）

### Q: 可以自定义转换格式吗？
A: 目前固定为 `Bearer {token}` 格式。如需自定义，可以修改 `src/proxy.ts` 文件。

### Q: 转换会影响性能吗？
A: 不会，转换只是简单的字符串操作，性能影响可以忽略不计。

### Q: 可以同时转换多个 header 吗？
A: 目前只支持 `x-api-key` 到 `authorization` 的转换。如需更多转换规则，可以扩展代码。
