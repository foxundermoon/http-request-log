# 快速参考

## 项目结构
```
request-log/
├── src/
│   ├── server.ts      # 主服务器（Express + WebSocket）
│   ├── logger.ts      # 日志记录模块
│   └── proxy.ts       # 请求转发模块
├── public/
│   └── index.html     # Web 仪表板
├── config.json        # 配置文件
├── package.json       # 项目依赖
├── tsconfig.json      # TypeScript 配置
└── README.md          # 项目说明
```

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 配置目标地址（编辑 config.json）
{
  "port": 3000,
  "targetUrl": "http://localhost:8080",
  "logFile": "requests.log"
}

# 3. 启动服务
npm run dev

# 4. 访问仪表板
http://localhost:3000/dashboard
```

## 核心功能

### 1. 请求拦截和记录
- 捕获所有 HTTP 方法（GET, POST, PUT, DELETE, PATCH 等）
- 记录完整的 headers 和 body
- 保存到文件日志

### 2. 请求转发
- 自动转发到配置的目标服务器
- 保持原始 headers 和 body
- 返回目标服务器的响应

### 3. 实时仪表板
- WebSocket 实时更新
- 美观的深色主题界面
- 显示请求和响应详情
- 支持导出和清除日志

## 常用命令

```bash
# 开发模式（自动重启）
npm run dev

# 构建项目
npm run build

# 生产模式
npm start

# 监听模式（自动编译）
npm run watch
```

## 配置选项

| 选项 | 说明 | 默认值 |
|------|------|--------|
| port | 代理服务器端口 | 3000 |
| targetUrl | 目标服务器地址 | http://localhost:8080 |
| logFile | 日志文件路径 | requests.log |

## API 端点

| 端点 | 说明 |
|------|------|
| `/*` | 代理所有请求到目标服务器 |
| `/dashboard` | Web 仪表板界面 |

## 日志格式

每个请求记录包含：
```json
{
  "timestamp": "2024-01-31T10:30:00.000Z",
  "method": "POST",
  "url": "/api/users",
  "path": "/api/users",
  "headers": {...},
  "body": "...",
  "query": {...},
  "targetUrl": "http://localhost:8080/api/users",
  "response": {
    "status": 200,
    "statusText": "OK",
    "headers": {...},
    "body": "...",
    "duration": "125ms"
  }
}
```

## 技术栈

- **运行时**: Node.js
- **语言**: TypeScript
- **Web 框架**: Express
- **实时通信**: WebSocket (ws)
- **HTTP 客户端**: Axios
- **前端**: 原生 HTML/CSS/JavaScript

## 注意事项

1. 请求体大小限制为 10MB
2. 仪表板最多显示最近 100 个请求
3. WebSocket 断开会自动重连
4. 日志文件会持续增长，建议定期清理

## 使用场景

- ✅ REST API 调试
- ✅ Webhook 测试
- ✅ 前后端联调
- ✅ 第三方 API 集成调试
- ✅ 请求/响应分析
- ✅ API 文档生成参考
