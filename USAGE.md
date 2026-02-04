# 使用示例

## 1. 基本配置

编辑 `config.json`:

```json
{
  "port": 3000,
  "targetUrl": "http://localhost:8080",
  "logFile": "requests.log"
}
```

## 2. 启动服务

```bash
# 开发模式（推荐）
npm run dev

# 或使用快捷脚本
./start.sh

# 生产模式
npm run build
npm start
```

## 3. 测试请求

### GET 请求
```bash
curl http://localhost:3000/api/users
```

### POST 请求
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"张三","email":"zhangsan@example.com"}'
```

### PUT 请求
```bash
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"李四","email":"lisi@example.com"}'
```

### DELETE 请求
```bash
curl -X DELETE http://localhost:3000/api/users/1
```

## 4. 查看日志

### 控制台输出
服务启动后，所有请求会实时打印到控制台。

### 文件日志
查看 `requests.log` 文件：
```bash
tail -f requests.log
```

### Web 仪表板
打开浏览器访问：
```
http://localhost:3000/dashboard
```

功能：
- 实时查看请求
- 查看完整的请求和响应详情
- 导出日志为 JSON
- 清除日志

## 5. 实际使用场景

### 场景 1: 调试第三方 API
```bash
# 1. 配置目标为第三方 API
{
  "targetUrl": "https://api.example.com"
}

# 2. 修改你的应用配置，将 API 地址改为代理地址
API_URL=http://localhost:3000

# 3. 运行你的应用，所有请求会被记录
```

### 场景 2: 测试 Webhook
```bash
# 1. 配置目标为你的本地服务
{
  "targetUrl": "http://localhost:8080"
}

# 2. 将 webhook URL 设置为代理地址
# 例如在 GitHub webhook 设置中：
http://your-server:3000/webhook

# 3. 触发 webhook，在仪表板查看完整请求
```

### 场景 3: 前后端联调
```bash
# 1. 前端开发者配置代理到后端
{
  "targetUrl": "http://backend-server:8080"
}

# 2. 前端请求发送到代理
fetch('http://localhost:3000/api/data')

# 3. 双方都可以在仪表板查看请求详情
```

## 6. 高级配置

### 修改端口
```json
{
  "port": 8888
}
```

### 代理到 HTTPS
```json
{
  "targetUrl": "https://api.example.com"
}
```

### 自定义日志文件
```json
{
  "logFile": "logs/my-requests.log"
}
```

## 7. 故障排查

### 问题：无法连接到目标服务器
- 检查 `targetUrl` 配置是否正确
- 确认目标服务器是否运行
- 检查防火墙设置

### 问题：仪表板无法连接
- 确认服务已启动
- 检查浏览器控制台错误
- 尝试刷新页面

### 问题：请求体为空
- 确认客户端发送了正确的 Content-Type
- 检查请求体大小是否超过限制（默认 10MB）
