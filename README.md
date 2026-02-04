# Request Logger & Proxy

一个用于调试 REST API 的 HTTP 请求日志记录和转发服务，带有实时 Web 仪表板。

## 功能特性

- 📝 记录所有 HTTP 请求（完整的 headers 和 body）
- 🔄 自动转发请求到目标服务器
- 💾 保存请求日志到文件
- 📊 实时 Web 仪表板查看请求
- 🎨 美观的界面，支持深色主题
- 📤 导出日志为 JSON 文件

## 安装

```bash
npm install
```

## 配置

编辑 `config.json` 文件：

```json
{
  "port": 3000,           // 代理服务器监听端口
  "targetUrl": "http://localhost:8080",  // 目标服务器地址
  "logFile": "requests.log"  // 日志文件名
}
```

## 使用

### 开发模式（使用 ts-node）

```bash
npm run dev
```

### 生产模式

```bash
npm run build
npm start
```

## 访问

- **代理服务器**: `http://localhost:3000`
- **实时仪表板**: `http://localhost:3000/dashboard`

## 使用方法

1. 启动服务
2. 将你的 API 请求发送到 `http://localhost:3000` 而不是原始服务器
3. 打开浏览器访问 `http://localhost:3000/dashboard` 查看实时请求
4. 所有请求会被记录到控制台、文件和仪表板

## 示例

```bash
# 原始请求
curl http://localhost:8080/api/users

# 通过代理请求（会被记录）
curl http://localhost:3000/api/users
```

## 日志格式

日志文件包含完整的请求和响应信息：
- 时间戳
- HTTP 方法
- URL 和路径
- 请求头
- 请求体
- 响应状态
- 响应头
- 响应体
- 请求耗时
