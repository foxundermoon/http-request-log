import express, { Request, Response } from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import config from '../config.json';
import { logRequest, LogEntry } from './logger';
import { forwardRequest } from './proxy';

// Proxy server
const proxyApp = express();
const proxyServer = createServer(proxyApp);

// Dashboard server
const dashboardApp = express();
const dashboardServer = createServer(dashboardApp);
const wss = new WebSocketServer({ server: dashboardServer });

// Store connected WebSocket clients
const clients: Set<WebSocket> = new Set();

// WebSocket connection handler
wss.on('connection', (ws: WebSocket) => {
  console.log('📱 Dashboard client connected');
  clients.add(ws);

  ws.on('close', () => {
    console.log('📱 Dashboard client disconnected');
    clients.delete(ws);
  });
});

// Broadcast log entry to all connected clients
function broadcastLog(logEntry: LogEntry) {
  const message = JSON.stringify(logEntry);
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// Dashboard server setup
dashboardApp.use(express.static(path.join(__dirname, '../public')));

// Proxy server setup
proxyApp.use(express.raw({ type: '*/*', limit: '10mb' }));

// Main proxy handler - NO filtering needed!
proxyApp.all('*', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Parse request body
    let bodyString = '';
    if (req.body && Buffer.isBuffer(req.body) && req.body.length > 0) {
      try {
        bodyString = req.body.toString('utf-8');
      } catch (e) {
        bodyString = `[Binary data: ${req.body.length} bytes]`;
      }
    }

    // Prepare log entry
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      path: req.path,
      headers: req.headers as Record<string, string | string[]>,
      body: bodyString,
      query: req.query,
      targetUrl: config.targetUrl + req.url,
    };

    // Log to console
    console.log('\n=== Incoming Request ===');
    console.log(`${logEntry.method} ${logEntry.url}`);
    console.log('Original Headers:', JSON.stringify(logEntry.headers, null, 2));
    if (bodyString) {
      console.log('Body:', bodyString);
    }
    console.log('========================\n');

    // Log to file
    await logRequest(logEntry);

    // Broadcast to WebSocket clients
    broadcastLog(logEntry);

    // Forward request to target
    const proxyResult = await forwardRequest(req, config.targetUrl, {
      transformApiKey: (config as any).transformApiKey,
      preserveHostHeader: (config as any).preserveHostHeader,
    });
    const response = proxyResult.response;

    // Log transformed headers
    console.log('📤 Forwarding to Target');
    console.log('Target URL:', config.targetUrl + req.url);
    console.log('Transformed Headers:', JSON.stringify(proxyResult.finalHeaders, null, 2));
    if (proxyResult.transformedHeaders) {
      console.log('🔑 Header Transformation Applied:', JSON.stringify(proxyResult.transformedHeaders, null, 2));
    }
    console.log('');

    const duration = Date.now() - startTime;

    // Parse response body
    let responseBodyString = '';
    if (response.data) {
      try {
        if (Buffer.isBuffer(response.data)) {
          responseBodyString = response.data.toString('utf-8');
        } else if (response.data instanceof ArrayBuffer) {
          responseBodyString = Buffer.from(response.data).toString('utf-8');
        } else {
          responseBodyString = String(response.data);
        }
      } catch (e) {
        responseBodyString = `[Binary data: ${response.data.byteLength || response.data.length || 0} bytes]`;
      }
    }

    // Log response
    const responseLog: any = {
      ...logEntry,
      response: {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        body: responseBodyString,
        duration: `${duration}ms`,
      },
    };

    // Add transformation info if headers were transformed
    if (proxyResult.transformedHeaders) {
      responseLog.headerTransformation = proxyResult.transformedHeaders;
    }

    console.log('=== Response ===');
    console.log(`Status: ${response.status} ${response.statusText}`);
    console.log(`Duration: ${duration}ms`);
    if (responseBodyString) {
      console.log('Body preview:', responseBodyString.substring(0, 200));
    }
    console.log('================\n');

    // Broadcast response to clients
    broadcastLog(responseLog);

    // Send response back to client
    res.status(response.status);

    // Set response headers
    Object.entries(response.headers).forEach(([key, value]) => {
      if (key.toLowerCase() !== 'transfer-encoding') {
        res.setHeader(key, value as string);
      }
    });

    // Send response body
    if (response.data) {
      if (Buffer.isBuffer(response.data)) {
        res.send(response.data);
      } else if (response.data instanceof ArrayBuffer) {
        res.send(Buffer.from(response.data));
      } else {
        res.send(response.data);
      }
    } else {
      res.end();
    }
  } catch (error: any) {
    console.error('Error processing request:', error.message);
    res.status(500).json({
      error: 'Proxy error',
      message: error.message,
    });
  }
});

// Start both servers
const dashboardPort = (config as any).dashboardPort || config.port + 1;

proxyServer.listen(config.port, () => {
  console.log(`\n🚀 Request Logger & Proxy Server Started (Dual-Port Mode)`);
  console.log(`📡 Proxy listening on: http://localhost:${config.port}`);
  console.log(`🎯 Forwarding to: ${config.targetUrl}`);
  console.log(`📝 Log file: ${config.logFile}`);
});

dashboardServer.listen(dashboardPort, () => {
  console.log(`📊 Dashboard listening on: http://localhost:${dashboardPort}`);
  console.log(`\n✨ Send requests to port ${config.port}, view dashboard on port ${dashboardPort}\n`);
});
