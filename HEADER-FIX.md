# Header 处理改进

## 问题

之前的代理会删除一些 headers（如 `content-length`），导致某些 API 返回 403 Forbidden 错误。

## 解决方案

### 1. 保留更多原始 Headers

**之前（删除较多）：**
```typescript
delete headers.host;
delete headers.connection;
delete headers['content-length'];  // ❌ 不应该删除
```

**现在（只删除必要的）：**
```typescript
delete headers.host;        // 由 axios 根据目标 URL 设置
delete headers.connection;  // 由 axios 管理
// 保留 content-length 和其他所有 headers
```

### 2. 保留的重要 Headers

现在会保留以下所有 headers：
- ✅ `content-type`
- ✅ `content-length`
- ✅ `user-agent`
- ✅ `accept`
- ✅ `accept-encoding`
- ✅ `accept-language`
- ✅ `referer`
- ✅ `origin`
- ✅ `cookie`
- ✅ 所有自定义 headers

### 3. 新增配置选项

在 `config.json` 中：

```json
{
  "port": 3000,
  "targetUrl": "https://ai-in.one",
  "logFile": "requests.log",
  "transformApiKey": true,
  "preserveHostHeader": false
}
```

#### preserveHostHeader

- `false`（默认）：删除原始 `host` header，让 axios 根据目标 URL 自动设置
- `true`：保留原始 `host` header（某些 API 可能需要）

### 4. 详细日志

现在会在控制台显示发送到目标服务器的所有 headers：

```
📤 Headers being sent to target: {
  "content-type": "application/json",
  "user-agent": "curl/7.88.1",
  "accept": "*/*",
  "authorization": "Bearer sk-...",
  ...
}
```

## 测试

### 测试 1：验证所有 headers 都被转发

```bash
curl -v http://localhost:3000/api/test \
  -H "Content-Type: application/json" \
  -H "User-Agent: MyApp/1.0" \
  -H "Accept: application/json" \
  -H "X-Custom-Header: custom-value" \
  -H "x-api-key: sk-test123" \
  -d '{"test":"data"}'
```

**检查控制台输出：**
- 应该看到 `📤 Headers being sent to target:`
- 所有自定义 headers 都应该在列表中
- `authorization` header 应该包含转换后的值

### 测试 2：对比修复前后

**修复前：**
```
Status: 403 Forbidden
Body: Your request was blocked.
```

**修复后：**
```
Status: 200 OK
Body: {"success": true, ...}
```

## 常见 403 错误原因

如果仍然收到 403 错误，可能是以下原因：

### 1. API Key 无效
```bash
# 检查 API key 是否正确
curl http://localhost:3000/api/test \
  -H "x-api-key: sk-your-actual-key"
```

### 2. 目标服务器 IP 限制
某些 API 会限制请求来源 IP。解决方法：
- 将代理服务器的 IP 添加到白名单
- 使用 VPN 或代理

### 3. User-Agent 被阻止
某些 API 会阻止特定的 User-Agent。解决方法：
```bash
curl http://localhost:3000/api/test \
  -H "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
```

### 4. 缺少必需的 Headers
某些 API 需要特定的 headers。检查 API 文档，确保包含所有必需的 headers：
```bash
curl http://localhost:3000/api/test \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Origin: https://example.com"
```

### 5. CORS 问题
如果是浏览器请求，可能是 CORS 问题。代理会转发所有 CORS 相关的 headers：
- `Origin`
- `Access-Control-Request-Method`
- `Access-Control-Request-Headers`

## 调试步骤

### 1. 查看发送的 Headers
启动服务后，查看控制台输出：
```
📤 Headers being sent to target: {...}
```

### 2. 对比直接请求
直接请求目标服务器，对比结果：
```bash
# 通过代理
curl -v http://localhost:3000/api/test -H "x-api-key: sk-xxx"

# 直接请求
curl -v https://ai-in.one/api/test -H "authorization: Bearer sk-xxx"
```

### 3. 检查响应
查看完整的响应信息：
```
=== Response ===
Status: 403 Forbidden
Duration: 1066ms
Body preview: Your request was blocked.
```

### 4. 查看日志文件
```bash
tail -f requests.log
```

查找：
- 发送的 headers
- 响应状态
- 错误信息

## 配置建议

### 标准配置（推荐）
```json
{
  "port": 3000,
  "targetUrl": "https://api.example.com",
  "logFile": "requests.log",
  "transformApiKey": true,
  "preserveHostHeader": false
}
```

### 严格模式（保留所有 headers）
```json
{
  "port": 3000,
  "targetUrl": "https://api.example.com",
  "logFile": "requests.log",
  "transformApiKey": true,
  "preserveHostHeader": true
}
```

## 总结

### 改进内容
1. ✅ 保留 `content-length` header
2. ✅ 保留所有自定义 headers
3. ✅ 添加详细的 header 日志
4. ✅ 新增 `preserveHostHeader` 配置选项
5. ✅ 减少不必要的 header 删除

### 现在保留的 Headers
- 所有标准 HTTP headers
- 所有自定义 headers（X-*）
- 认证相关 headers
- CORS 相关 headers
- 内容相关 headers

### 只删除的 Headers
- `host`（除非 `preserveHostHeader: true`）
- `connection`

这样可以确保目标服务器收到完整的请求信息，避免因缺少 headers 而被阻止。
