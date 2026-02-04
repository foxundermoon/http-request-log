import axios, { AxiosResponse } from 'axios';
import { Request } from 'express';

interface ProxyConfig {
  transformApiKey?: boolean;
  preserveHostHeader?: boolean;
}

interface ProxyResult {
  response: AxiosResponse;
  transformedHeaders?: Record<string, any>;
  finalHeaders: Record<string, any>;
}

export async function forwardRequest(
  req: Request,
  targetUrl: string,
  proxyConfig?: ProxyConfig
): Promise<ProxyResult> {
  const url = targetUrl + req.url;

  // Prepare headers - keep all headers except problematic ones
  const headers = { ...req.headers };

  // Only delete headers that would cause issues with the proxy
  if (!proxyConfig?.preserveHostHeader) {
    delete headers.host; // Will be set by axios based on target URL
  }
  delete headers.connection; // Managed by axios

  // Don't delete content-length - let axios handle it
  // Keep all other headers intact including user-agent, referer, accept, etc.

  let transformedHeaders: Record<string, any> | undefined;

  // Transform x-api-key to authorization header if authorization doesn't exist
  if (proxyConfig?.transformApiKey !== false) {
    if (!headers.authorization && !headers.Authorization) {
      const apiKey = headers['x-api-key'] || headers['X-Api-Key'] || headers['X-API-KEY'];
      if (apiKey) {
        headers.authorization = `Bearer ${apiKey}`;
        transformedHeaders = {
          'x-api-key': apiKey,
          'authorization': headers.authorization,
        };
        console.log(`🔑 Transformed x-api-key to authorization header`);
      }
    }
  }

  // Store final headers for logging
  const finalHeaders = { ...headers };

  // Prepare request body
  let requestData = undefined;
  if (req.body && Buffer.isBuffer(req.body) && req.body.length > 0) {
    requestData = req.body;
  }

  // Prepare request config
  const axiosConfig = {
    method: req.method,
    url: url,
    headers: headers,
    data: requestData,
    maxRedirects: 5,
    validateStatus: () => true, // Accept any status code
    responseType: 'arraybuffer' as const, // Get raw response
  };

  try {
    const response = await axios(axiosConfig);
    return {
      response,
      transformedHeaders,
      finalHeaders,
    };
  } catch (error: any) {
    // If axios throws an error, return a formatted error response
    throw new Error(`Failed to forward request: ${error.message}`);
  }
}

