import { NextResponse } from 'next/server';
import { getMonitors, addPingLog } from '@/lib/kv';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * Endpoint for Vercel Cron Jobs.
 * It fetches all active monitors, sends a GET request to each URL,
 * and saves the result to the KV store.
 */
export async function GET(request: Request) {
  // Optional: In production, verify authorization header using Vercel CRON_SECRET
  // const authHeader = request.headers.get('authorization');
  // if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
  //   return new Response('Unauthorized', { status: 401 });
  // }

  try {
    const monitors = await getMonitors();
    const activeMonitors = monitors.filter(m => m.isActive);

    const promises = activeMonitors.map(async (monitor) => {
      const startTime = Date.now();
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

        const res = await fetch(monitor.url, {
          method: 'GET',
          signal: controller.signal,
          // Prevent caching so we hit the actual server
          cache: 'no-store',
        });
        
        clearTimeout(timeoutId);
        const responseTime = Date.now() - startTime;
        
        await addPingLog(monitor.id, {
          statusCode: res.status,
          responseTime,
          success: res.ok,
          timestamp: Date.now()
        });

      } catch (error) {
        const responseTime = Date.now() - startTime;
        await addPingLog(monitor.id, {
          statusCode: 0,
          responseTime,
          success: false,
          timestamp: Date.now()
        });
      }
    });

    await Promise.allSettled(promises);

    return NextResponse.json({ 
      success: true, 
      pingedCount: activeMonitors.length 
    });
  } catch (error) {
    console.error('Cron job error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to run cron job' 
    }, { status: 500 });
  }
}
