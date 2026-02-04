#!/bin/bash

# Claude Sonnet 4.5 测试脚本

# 配置
PROXY_URL="http://localhost:3000"
API_KEY="sk-5bafd86c6482db5b35990ac4de8065d6602c63e86466e492a692a516dd52bf90"  # 替换为你的 API key

echo "🤖 Claude Sonnet 4.5 测试"
echo "=========================="
echo ""
echo "⚠️  请先确保："
echo "1. 代理服务已启动: npm run dev"
echo "2. config.json 中 targetUrl 设置为: https://api.anthropic.com"
echo "3. 替换下面的 API_KEY 为你的真实 key"
echo ""
read -p "按 Enter 继续..."

echo ""
echo "📝 测试 1: 简单问候"
echo "-------------------"
curl -s ${PROXY_URL}/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: ${API_KEY}" \
  -d '{
    "model": "anthropic/claude-sonnet-4-5",
    "max_tokens": 1024,
    "messages": [
      {
        "role": "user",
        "content": "你好，请用一句话介绍你自己。"
      }
    ]
  }' | jq -r '.content[0].text'



echo ""
echo ""
echo "✅ 测试完成！"
echo ""
echo "💡 提示："
echo "- 查看代理控制台可以看到详细的请求日志"
echo "- 访问 http://localhost:3000/dashboard 查看 Web 界面"
echo "- 查看 requests.log 文件可以看到完整记录"
