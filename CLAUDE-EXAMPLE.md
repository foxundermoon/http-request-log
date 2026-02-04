# Claude Sonnet 4.5 消息发送示例

## 配置

首先，确保 `config.json` 配置正确：

```json
{
  "port": 3000,
  "targetUrl": "https://api.anthropic.com",
  "logFile": "requests.log",
  "transformApiKey": true,
  "preserveHostHeader": false
}
```

## 启动代理服务

```bash
npm run dev
```

## 示例 1：使用 curl 发送消息（x-api-key）

```bash
curl http://localhost:3000/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: sk-ant-your-api-key-here" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "claude-sonnet-4-5-20250929",
    "max_tokens": 1024,
    "messages": [
      {
        "role": "user",
        "content": "你好，请用中文介绍一下你自己。"
      }
    ]
  }'
```

### 代理会自动转换

**客户端发送：**
```
x-api-key: sk-ant-your-api-key-here
```

**代理转发到 Anthropic API：**
```
authorization: Bearer sk-ant-your-api-key-here
```

## 示例 2：使用 curl 发送流式消息

```bash
curl http://localhost:3000/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: sk-ant-your-api-key-here" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "claude-sonnet-4-5-20250929",
    "max_tokens": 1024,
    "stream": true,
    "messages": [
      {
        "role": "user",
        "content": "写一首关于春天的诗。"
      }
    ]
  }'
```

## 示例 3：使用 Python 发送消息

创建文件 `test_claude.py`：

```python
import requests
import json

# 代理地址
PROXY_URL = "http://localhost:3000"

# API 配置
API_KEY = "sk-ant-your-api-key-here"

def send_message(content):
    """发送消息到 Claude API（通过代理）"""

    url = f"{PROXY_URL}/v1/messages"

    headers = {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,  # 使用 x-api-key，代理会自动转换
        "anthropic-version": "2023-06-01"
    }

    data = {
        "model": "claude-sonnet-4-5-20250929",
        "max_tokens": 1024,
        "messages": [
            {
                "role": "user",
                "content": content
            }
        ]
    }

    print(f"发送消息: {content}")
    print("-" * 50)

    response = requests.post(url, headers=headers, json=data)

    if response.status_code == 200:
        result = response.json()
        print(f"Claude 回复: {result['content'][0]['text']}")
        print(f"\n使用的 tokens: {result['usage']}")
    else:
        print(f"错误: {response.status_code}")
        print(response.text)

    return response

# 测试
if __name__ == "__main__":
    # 示例 1：简单问答
    send_message("你好，请用中文介绍一下你自己。")

    print("\n" + "=" * 50 + "\n")

    # 示例 2：代码生成
    send_message("用 Python 写一个快速排序算法。")
```

运行：
```bash
python test_claude.py
```

## 示例 4：使用 Node.js 发送消息

创建文件 `test_claude.js`：

```javascript
const axios = require('axios');

// 代理地址
const PROXY_URL = 'http://localhost:3000';

// API 配置
const API_KEY = 'sk-ant-your-api-key-here';

async function sendMessage(content) {
  console.log(`发送消息: ${content}`);
  console.log('-'.repeat(50));

  try {
    const response = await axios.post(
      `${PROXY_URL}/v1/messages`,
      {
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: content
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,  // 使用 x-api-key，代理会自动转换
          'anthropic-version': '2023-06-01'
        }
      }
    );

    console.log(`Claude 回复: ${response.data.content[0].text}`);
    console.log(`\n使用的 tokens:`, response.data.usage);

    return response.data;
  } catch (error) {
    console.error('错误:', error.response?.status, error.response?.data);
    throw error;
  }
}

// 测试
(async () => {
  // 示例 1：简单问答
  await sendMessage('你好，请用中文介绍一下你自己。');

  console.log('\n' + '='.repeat(50) + '\n');

  // 示例 2：多轮对话
  await sendMessage('请解释一下什么是递归。');
})();
```

运行：
```bash
node test_claude.js
```

## 示例 5：多轮对话

```bash
curl http://localhost:3000/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: sk-ant-your-api-key-here" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "claude-sonnet-4-5-20250929",
    "max_tokens": 1024,
    "messages": [
      {
        "role": "user",
        "content": "什么是机器学习？"
      },
      {
        "role": "assistant",
        "content": "机器学习是人工智能的一个分支..."
      },
      {
        "role": "user",
        "content": "能举个具体的例子吗？"
      }
    ]
  }'
```

## 示例 6：使用系统提示词

```bash
curl http://localhost:3000/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: sk-ant-your-api-key-here" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "claude-sonnet-4-5-20250929",
    "max_tokens": 1024,
    "system": "你是一个专业的 Python 编程助手，擅长解释代码和提供最佳实践建议。",
    "messages": [
      {
        "role": "user",
        "content": "如何在 Python 中处理异常？"
      }
    ]
  }'
```

## 查看代理日志

启动代理后，你会在控制台看到详细的日志：

```
=== Incoming Request ===
POST /v1/messages
Original Headers: {
  "content-type": "application/json",
  "x-api-key": "sk-ant-...",
  "anthropic-version": "2023-06-01"
}
Body: {"model":"claude-sonnet-4-5-20250929",...}
========================

🔑 Transformed x-api-key to authorization header

📤 Forwarding to Target
Target URL: https://api.anthropic.com/v1/messages
Transformed Headers: {
  "content-type": "application/json",
  "authorization": "Bearer sk-ant-...",
  "anthropic-version": "2023-06-01"
}
🔑 Header Transformation Applied: {
  "x-api-key": "sk-ant-...",
  "authorization": "Bearer sk-ant-..."
}

=== Response ===
Status: 200 OK
Duration: 2500ms
Body preview: {"id":"msg_...","type":"message","role":"assistant"...
================
```

## 在 Web 仪表板查看

打开浏览器访问：
```
http://localhost:3000/dashboard
```

你可以实时看到：
- 所有请求和响应
- Header 转换过程
- 完整的消息内容
- 响应时间和状态

## 常见模型

| 模型 ID | 说明 |
|---------|------|
| claude-sonnet-4-5-20250929 | Claude Sonnet 4.5（最新） |
| claude-opus-4-5-20251101 | Claude Opus 4.5（最强） |
| claude-3-5-sonnet-20241022 | Claude 3.5 Sonnet |
| claude-3-opus-20240229 | Claude 3 Opus |

## 注意事项

1. **API Key 安全**
   - 不要在代码中硬编码 API key
   - 使用环境变量：`export ANTHROPIC_API_KEY=sk-ant-...`
   - API key 会被记录到日志文件中，注意保护

2. **速率限制**
   - Anthropic API 有速率限制
   - 代理会记录所有请求，方便追踪使用量

3. **成本控制**
   - 设置合理的 `max_tokens` 限制
   - 在仪表板中监控 token 使用量

4. **错误处理**
   - 检查响应状态码
   - 查看代理日志了解详细错误信息

## 故障排查

### 401 Unauthorized
```
错误: API key 无效
解决: 检查 x-api-key 是否正确
```

### 403 Forbidden
```
错误: 请求被阻止
解决: 检查 API key 权限和账户状态
```

### 429 Too Many Requests
```
错误: 超过速率限制
解决: 降低请求频率或升级账户
```

### 500 Internal Server Error
```
错误: Anthropic API 服务器错误
解决: 稍后重试或查看 Anthropic 状态页面
```

## 完整的 Python 示例（带错误处理）

```python
import requests
import os
import time

class ClaudeProxy:
    def __init__(self, proxy_url="http://localhost:3000", api_key=None):
        self.proxy_url = proxy_url
        self.api_key = api_key or os.getenv('ANTHROPIC_API_KEY')

        if not self.api_key:
            raise ValueError("API key is required")

    def send_message(self, content, model="claude-sonnet-4-5-20250929",
                     max_tokens=1024, system=None, stream=False):
        """发送消息到 Claude API"""

        url = f"{self.proxy_url}/v1/messages"

        headers = {
            "Content-Type": "application/json",
            "x-api-key": self.api_key,
            "anthropic-version": "2023-06-01"
        }

        data = {
            "model": model,
            "max_tokens": max_tokens,
            "messages": [{"role": "user", "content": content}]
        }

        if system:
            data["system"] = system

        if stream:
            data["stream"] = True

        try:
            response = requests.post(url, headers=headers, json=data,
                                   stream=stream, timeout=30)
            response.raise_for_status()

            if stream:
                return self._handle_stream(response)
            else:
                return response.json()

        except requests.exceptions.RequestException as e:
            print(f"请求错误: {e}")
            if hasattr(e.response, 'text'):
                print(f"响应内容: {e.response.text}")
            raise

    def _handle_stream(self, response):
        """处理流式响应"""
        for line in response.iter_lines():
            if line:
                line = line.decode('utf-8')
                if line.startswith('data: '):
                    data = line[6:]
                    if data != '[DONE]':
                        yield data

# 使用示例
if __name__ == "__main__":
    client = ClaudeProxy(api_key="sk-ant-your-api-key-here")

    # 发送消息
    result = client.send_message("你好，请介绍一下你自己。")
    print(result['content'][0]['text'])
```

## 总结

通过这个代理服务，你可以：
1. ✅ 使用 `x-api-key` 格式发送请求（自动转换为 `authorization`）
2. ✅ 记录所有请求和响应到日志
3. ✅ 在 Web 仪表板实时查看
4. ✅ 调试 API 调用问题
5. ✅ 监控 token 使用量

开始使用：
```bash
npm run dev
curl http://localhost:3000/v1/messages -H "x-api-key: your-key" -d '...'
```
