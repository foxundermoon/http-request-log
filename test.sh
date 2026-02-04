#!/bin/bash

echo "🧪 Testing Request Logger & Proxy"
echo "=================================="
echo ""

# Wait for user to start the server
echo "Please make sure the server is running:"
echo "  npm run dev  (single port)"
echo "  or"
echo "  npm run dev:dual  (dual port)"
echo ""
read -p "Press Enter when server is ready..."

echo ""
echo "📝 Test 1: Simple GET request"
echo "----------------------------"
curl -v http://localhost:3000/api/test
echo ""
echo ""

echo "📝 Test 2: POST with JSON body"
echo "----------------------------"
curl -v -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -H "X-Custom-Header: test-value" \
  -d '{"name":"张三","email":"test@example.com","age":25}'
echo ""
echo ""

echo "📝 Test 3: PUT request"
echo "----------------------------"
curl -v -X PUT http://localhost:3000/api/users/123 \
  -H "Content-Type: application/json" \
  -d '{"name":"李四","status":"active"}'
echo ""
echo ""

echo "📝 Test 4: DELETE request"
echo "----------------------------"
curl -v -X DELETE http://localhost:3000/api/users/123
echo ""
echo ""

echo "✅ Tests completed!"
echo ""
echo "Check the following:"
echo "  1. Console output - should show all headers and bodies"
echo "  2. requests.log file - should contain detailed logs"
echo "  3. Dashboard (http://localhost:3000/dashboard or :3001) - should show real-time requests"
echo ""
echo "View logs:"
echo "  tail -f requests.log"
