# 增强的 Header 日志输出

## 新的日志格式

现在会清晰地显示请求的完整流程：

### 1. 原始请求（客户端发送）
```
=== Incoming Request ===
POST /v1/chat/completions
Original Headers: {
  "content-type": "application/json",
  "x-api-key": "sk-5bafd86c6482db5b35990ac4de8065d6602c63e86466e492a692a516dd52bf90",
  "user-agent": "curl/7.88.1",
  "accept": "*/*"
}
Body: {"model":"gpt-3.5-turbo","messages":[{"role":"user","content":"Hello"}]}
========================
```

### 2. 转换和转发
```
🔑 Transformed x-api-key to authorization header

📤 Forwarding to Target
Target URL: https://ai-in.one/v1/chat/completions
Transformed Headers: {
  "content-type": "application/json",
  "authorization": "Bearer sk-5bafd86c6482db5b35990ac4de8065d6602c63e86466e492a692a516dd52bf90",
  "user-agent": "curl/7.88.1",
  "accept": "*/*"
}
🔑 Header Transformation Applied: {
  "x-api-key": "sk-5bafd86c6482db5b35990ac4de8065d6602c63e86466e492a692a516dd52bf90",
  "authorization": "Bearer sk-5bafd86c6482db5b35990ac4de8065d6602c63e86466e492a692a516dd52bf90"
}
```

### 3. 响应
```
=== Response ===
Status: 200 OK
Duration: 1250ms
Body preview: {"id":"chatcmpl-123","object":"chat.completion","created":1677652288...
================
```

## 完整示例

### 场景 1：x-api-key 转换

**客户端请求：**
```bash
curl http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "x-api-key: sk-abc123" \
  -d '{"model":"gpt-3.5-turbo","messages":[{"role":"user","content":"Hi"}]}'
```

**控制台输出：**
```
=== Incoming Request ===
POST /v1/chat/completions
Original Headers: {
  "content-type": "application/json",
  "x-api-key": "sk-abc123",
  "user-agent": "curl/7.88.1",
  "accept": "*/*",
  "content-length": "67"
}
Body: {"model":"gpt-3.5-turbo","messages":[{"role":"user","content":"Hi"}]}
========================

🔑 Transformed x-api-key to authorization header

📤 Forwarding to Target
Target URL: https://ai-in.one/v1/chat/completions
Transformed Headers: {
  "content-type": "application/json",
  "authorization": "Bearer sk-abc123",
  "user-agent": "curl/7.88.1",
  "accept": "*/*",
  "content-length": "67"
}
🔑 Header Transformation Applied: {
  "x-api-key": "sk-abc123",
  "authorization": "Bearer sk-abc123"
}

=== Response ===
Status: 200 OK
Duration: 1250ms
Body preview: {"id":"chatcmpl-123","object":"chat.completion"...
================
```

### 场景 2：已有 authorization（不转换）

**客户端请求：**
```bash
curl http://localhost:3000/v1/models \
  -H "authorization: Bearer my-token" \
  -H "x-api-key: sk-should-not-be-used"
```

**控制台输出：**
```
=== Incoming Request ===
GET /v1/models
Original Headers: {
  "authorization": "Bearer my-token",
  "x-api-key": "sk-should-not-be-used",
  "user-agent": "curl/7.88.1",
  "accept": "*/*"
}
========================

📤 Forwarding to Target
Target URL: https://ai-in.one/v1/models
Transformed Headers: {
  "authorization": "Bearer my-token",
  "x-api-key": "sk-should-not-be-used",
  "user-agent": "curl/7.88.1",
  "accept": "*/*"
}

=== Response ===
Status: 200 OK
Duration: 450ms
Body preview: {"object":"list","data":[{"id":"gpt-4"...
================
```

**注意：** 没有显示 "🔑 Header Transformation Applied"，因为没有进行转换。

### 场景 3：无认证头

**客户端请求：**
```bash
curl http://localhost:3000/v1/models
```

**控制台输出：**
```
=== Incoming Request ===
GET /v1/models
Original Headers: {
  "user-agent": "curl/7.88.1",
  "accept": "*/*"
}
========================

📤 Forwarding to Target
Target URL: https://ai-in.one/v1/models
Transformed Headers: {
  "user-agent": "curl/7.88.1",
  "accept": "*/*"
}

=== Response ===
Status: 401 Unauthorized
Duration: 120ms
Body preview: {"error":{"message":"Invalid authentication"...
================
```

## 日志说明

### 图标含义

| 图标 | 含义 |
|------|------|
| 🔑 | Header 转换操作 |
| 📤 | 转发到目标服务器 |
| ✅ | 成功 |
| ❌ | 失败 |

### 日志部分

1. **Original Headers** - 客户端发送的原始 headers
2. **Transformed Headers** - 发送到目标服务器的 headers
3. **Header Transformation Applied** - 具体的转换内容（仅在有转换时显示）

### 对比查看

通过对比 "Original Headers" 和 "Transformed Headers"，你可以清楚地看到：
- 哪些 headers 被保留
- 哪些 headers 被删除（如 `host`, `connection`）
- 哪些 headers 被添加或修改（如 `authorization`）

## 调试技巧

### 1. 检查 Header 转换
查找 `🔑 Header Transformation Applied` 部分，确认转换是否正确。

### 2. 对比原始和转换后的 Headers
```
Original Headers:     → 客户端发送的
Transformed Headers:  → 实际转发的
```

### 3. 验证所有 Headers 都被转发
检查 "Transformed Headers" 中是否包含所有必要的 headers。

### 4. 排查 403 错误
如果收到 403 错误：
1. 检查 `authorization` header 是否正确
2. 确认所有必需的 headers 都在 "Transformed Headers" 中
3. 对比直接请求目标服务器的结果

## 测试

```bash
# 启动服务
npm run dev

# 测试并观察日志
curl -v http://localhost:3000/api/test \
  -H "Content-Type: application/json" \
  -H "x-api-key: sk-test123" \
  -H "User-Agent: MyApp/1.0" \
  -H "X-Custom-Header: custom-value" \
  -d '{"test":"data"}'
```

查看控制台输出，应该能清楚地看到：
1. 原始请求的所有 headers
2. 转换过程（如果有）
3. 发送到目标服务器的最终 headers
4. 响应结果

## 日志文件

所有这些信息也会被记录到 `requests.log` 文件中，包括：
- 原始 headers
- 转换信息
- 最终发送的 headers
- 响应数据

```bash
# 实时查看日志
tail -f requests.log
```
