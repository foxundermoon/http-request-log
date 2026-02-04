# 🔑 API Key 自动转换功能

## ✨ 新功能

自动将 `x-api-key` 请求头转换为 `authorization: Bearer {token}` 格式。

## 🎯 使用场景

当你的客户端使用 `x-api-key` 格式，但目标 API 需要 `authorization: Bearer` 格式时，代理会自动转换。

## 📝 配置

在 `config.json` 中：

```json
{
  "port": 3000,
  "targetUrl": "https://ai-in.one",
  "logFile": "requests.log",
  "transformApiKey": true  ← 启用转换（默认 true）
}
```

## 🚀 工作流程

```
客户端请求:
  x-api-key: sk-abc123
         ↓
    [代理转换]
         ↓
转发到目标服务器:
  authorization: Bearer sk-abc123
```

## 💡 转换规则

1. ✅ **有 x-api-key，无 authorization** → 转换
2. ❌ **有 authorization** → 不转换（保持原样）
3. ⚠️ **无任何认证头** → 不转换（直接转发）

## 🧪 测试

```bash
# 启动服务
npm run dev

# 运行测试
./test-api-key.sh

# 或手动测试
curl http://localhost:3000/api/test \
  -H "x-api-key: sk-test123"
```

## 📊 日志输出

转换成功时会显示：

```
🔑 Transformed x-api-key to authorization header
🔑 Header Transformation: {
  "x-api-key": "sk-...",
  "authorization": "Bearer sk-..."
}
```

## 📚 详细文档

查看 `API-KEY-TRANSFORM.md` 了解更多详情。

## 🔒 安全提示

- API key 会被记录到日志文件
- 建议设置日志文件权限：`chmod 600 requests.log`
- 不要将日志文件提交到 Git

## ⚙️ 禁用功能

如果不需要此功能：

```json
{
  "transformApiKey": false
}
```
