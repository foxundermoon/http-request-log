# 解决前端干扰日志的方案

## 问题说明
当访问仪表板时，浏览器会加载 HTML、CSS、JS 等资源，这些请求可能会出现在日志中，造成干扰。

## 解决方案

### 方案 1：单端口模式（改进过滤）✅ 推荐

**优点**：
- 只需要一个端口
- 配置简单
- 已经优化了中间件顺序

**使用方法**：
```bash
npm run dev
```

**访问**：
- 代理：`http://localhost:3000`
- 仪表板：`http://localhost:3000/dashboard`

**工作原理**：
- 静态文件中间件优先处理 `/dashboard` 路径
- 代理处理器会跳过 `/dashboard` 和 `/favicon.ico`
- 不会记录仪表板相关的请求

---

### 方案 2：双端口模式（完全分离）🔥 零干扰

**优点**：
- 完全分离代理和仪表板
- 绝对不会有任何干扰
- 更清晰的架构

**使用方法**：
```bash
npm run dev:dual
```

**访问**：
- 代理：`http://localhost:3000`
- 仪表板：`http://localhost:3001`

**配置**：
编辑 `config.json` 添加 `dashboardPort`：
```json
{
  "port": 3000,
  "dashboardPort": 3001,
  "targetUrl": "https://ai-in.one",
  "logFile": "requests.log"
}
```

如果不指定 `dashboardPort`，会自动使用 `port + 1`。

---

## 推荐使用场景

| 场景 | 推荐方案 |
|------|---------|
| 一般调试 | 方案 1（单端口） |
| 需要绝对干净的日志 | 方案 2（双端口） |
| 生产环境监控 | 方案 2（双端口） |
| 快速测试 | 方案 1（单端口） |

## 快速对比

```bash
# 方案 1：单端口
npm run dev
# 代理: http://localhost:3000
# 仪表板: http://localhost:3000/dashboard

# 方案 2：双端口
npm run dev:dual
# 代理: http://localhost:3000
# 仪表板: http://localhost:3001
```

## 测试

### 测试方案 1
```bash
# 终端 1：启动服务
npm run dev

# 终端 2：发送测试请求
curl http://localhost:3000/test

# 浏览器：打开仪表板
http://localhost:3000/dashboard
```

### 测试方案 2
```bash
# 终端 1：启动服务
npm run dev:dual

# 终端 2：发送测试请求
curl http://localhost:3000/test

# 浏览器：打开仪表板
http://localhost:3001
```

## 注意事项

1. **方案 1** 已经优化，正常情况下不会看到仪表板的请求
2. **方案 2** 需要两个端口都可用
3. 如果使用方案 2，记得在防火墙中开放两个端口
4. WebSocket 连接不会被记录到日志中

## 我的建议

如果你只是偶尔看到一些干扰，使用**方案 1**就足够了。

如果你需要完全干净的日志（比如用于生成文档、分析等），使用**方案 2**。
