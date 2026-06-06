import { Redis } from '@upstash/redis';

// Khởi tạo Redis tương thích với cả Vercel KV và Upstash
const kv = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '',
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '',
});

export interface Monitor {
  id: string;
  name: string;
  url: string;
  isActive: boolean;
  createdAt: number;
}

export interface PingLog {
  statusCode: number;
  responseTime: number;
  success: boolean;
  timestamp: number;
}

const MONITORS_KEY = 'uptime:monitors';

/**
 * Retrieves all monitors from KV store.
 */
export async function getMonitors(): Promise<Monitor[]> {
  try {
    const monitorsDict = await kv.hgetall<Record<string, Monitor>>(MONITORS_KEY);
    if (!monitorsDict) return [];
    
    // Vercel KV might return null or an empty object.
    return Object.values(monitorsDict).sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error('Error fetching monitors:', error);
    return [];
  }
}

/**
 * Adds or updates a monitor.
 */
export async function upsertMonitor(monitor: Monitor): Promise<void> {
  await kv.hset(MONITORS_KEY, { [monitor.id]: monitor });
}

/**
 * Deletes a monitor and its logs.
 */
export async function deleteMonitor(id: string): Promise<void> {
  await kv.hdel(MONITORS_KEY, id);
  await kv.del(`uptime:logs:${id}`);
}

/**
 * Adds a new ping log for a specific monitor.
 * Keeps only the last 100 logs to save space.
 */
export async function addPingLog(monitorId: string, log: PingLog): Promise<void> {
  const logKey = `uptime:logs:${monitorId}`;
  const pipeline = kv.pipeline();
  pipeline.lpush(logKey, log);
  pipeline.ltrim(logKey, 0, 99); // Keep last 100
  await pipeline.exec();
}

/**
 * Retrieves recent logs for a monitor.
 */
export async function getMonitorLogs(monitorId: string, limit = 10): Promise<PingLog[]> {
  const logKey = `uptime:logs:${monitorId}`;
  return await kv.lrange<PingLog>(logKey, 0, limit - 1);
}
