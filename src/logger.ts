import fs from 'fs/promises';
import path from 'path';
import config from '../config.json';

export interface LogEntry {
  timestamp: string;
  method: string;
  url: string;
  path: string;
  headers: Record<string, string | string[]>;
  body: string;
  query: any;
  targetUrl: string;
  response?: {
    status: number;
    statusText: string;
    headers: any;
    body: any;
    duration: string;
  };
}

export async function logRequest(entry: LogEntry): Promise<void> {
  const logFilePath = path.join(process.cwd(), config.logFile);

  const logLine = JSON.stringify(entry, null, 2) + '\n' + '='.repeat(80) + '\n';

  try {
    await fs.appendFile(logFilePath, logLine, 'utf-8');
  } catch (error) {
    console.error('Error writing to log file:', error);
  }
}

export async function getRecentLogs(count: number = 50): Promise<LogEntry[]> {
  const logFilePath = path.join(process.cwd(), config.logFile);

  try {
    const content = await fs.readFile(logFilePath, 'utf-8');
    const entries = content.split('='.repeat(80)).filter(e => e.trim());

    return entries
      .slice(-count)
      .map(entry => {
        try {
          return JSON.parse(entry.trim());
        } catch {
          return null;
        }
      })
      .filter(e => e !== null);
  } catch (error) {
    return [];
  }
}
