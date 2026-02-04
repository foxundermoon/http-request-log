# Claude Sonnet 4.5 快速测试

## 1. 配置代理

编辑 `config.json`：
```json
{
  "port": 3000,
  "targetUrl": "https://api.anthropic.com",
  "logFile": "requests.log",
  "transformApiKey": true
}
```

## 2. 启动代理

```bash
npm run dev
```

## 3. 测试命令

### 最简单的测试（替换 YOUR_API_KEY）

```bash
curl http://localhost:3000/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "claude-sonnet-4-5-20250929",
    "max_tokens": 1024,
    "messages": [{"role": "user", "content": "你好"}]
  }'
```

### 带格式化输出（需要安装 jq）

```bash
curl -s http://localhost:3000/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "claude-sonnet-4-5-20250929",
    "max_tokens": 1024,
    "messages": [{"role": "user", "content": "你好，请介绍一下你自己"}]
  }' | jq -r '.content[0].text'
```

### 使用脚本测试

```bash
# 编辑 test-claude.sh，替换 API_KEY
./test-claude.sh
```

## 4. 查看日志

代理控制台会显示：
```
=== Incoming Request ===
POST /v1/messages
Original Headers: {
  "x-api-key": "sk-ant-..."
}

🔑 Transformed x-api-key to authorization header

📤 Forwarding to Target
Transformed Headers: {
  "authorization": "Bearer sk-ant-..."
}

=== Response ===
Status: 200 OK
Duration: 2500ms
```

## 5. Web 仪表板

浏览器打开：http://localhost:3000/dashboard

## 快速测试（一行命令）

```bash
# 替换 YOUR_API_KEY 后执行
curl -s http://localhost:3000/v1/messages -H "Content-Type: application/json" -H "x-api-key: YOUR_API_KEY" -H "anthropic-version: 2023-06-01" -d '{"model":"claude-sonnet-4-5-20250929","max_tokens":100,"messages":[{"role":"user","content":"Hi"}]}' | jq .
```

## 常见错误

### 401 Unauthorized
```
原因: API key 无效
解决: 检查 x-api-key 是否正确
```

### 连接被拒绝
```
原因: 代理服务未启动
解决: 运行 npm run dev
```

### 404 Not Found
```
原因: targetUrl 配置错误
解决: 确保 config.json 中 targetUrl 为 https://api.anthropic.com
```
