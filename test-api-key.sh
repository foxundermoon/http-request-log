#!/bin/bash

echo "🔑 Testing API Key Transformation Feature"
echo "=========================================="
echo ""

read -p "Make sure server is running. Press Enter to continue..."

echo ""
echo "📝 Test 1: Request with x-api-key header (should be transformed)"
echo "----------------------------------------------------------------"
curl -v http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "x-api-key: sk-5bafd86c6482db5b35990ac4de8065d6602c63e86466e492a692a516dd52bf90" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
echo ""
echo ""

echo "📝 Test 2: Request with authorization header (should NOT be transformed)"
echo "------------------------------------------------------------------------"
curl -v http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "authorization: Bearer my-existing-token" \
  -H "x-api-key: sk-should-not-be-used" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
echo ""
echo ""

echo "📝 Test 3: Request without any auth headers"
echo "-------------------------------------------"
curl -v http://localhost:3000/v1/models \
  -H "Content-Type: application/json"
echo ""
echo ""

echo "✅ Tests completed!"
echo ""
echo "Check the console output for:"
echo "  🔑 Transformed x-api-key to authorization header"
echo ""
echo "Check the dashboard to see:"
echo "  - Original headers (with x-api-key)"
echo "  - Header transformation info"
echo "  - Request sent to target (with authorization header)"
