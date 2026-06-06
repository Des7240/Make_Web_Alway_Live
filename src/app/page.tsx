import { getMonitors, getMonitorLogs } from '@/lib/kv';
import { Activity, CheckCircle, XCircle, Clock, PlayCircle, PauseCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const monitors = await getMonitors();
  
  // Fetch latest log for each monitor to determine current status
  const monitorStatuses = await Promise.all(
    monitors.map(async (m) => {
      if (!m.isActive) return { ...m, currentStatus: 'paused', responseTime: 0, lastPing: null };
      const logs = await getMonitorLogs(m.id, 1);
      const latest = logs[0];
      if (!latest) return { ...m, currentStatus: 'unknown', responseTime: 0, lastPing: null };
      return { 
        ...m, 
        currentStatus: latest.success ? 'up' : 'down', 
        responseTime: latest.responseTime,
        lastPing: latest.timestamp
      };
    })
  );

  const activeCount = monitors.filter(m => m.isActive).length;
  const upCount = monitorStatuses.filter(m => m.currentStatus === 'up').length;
  const downCount = monitorStatuses.filter(m => m.currentStatus === 'down').length;

  return (
    <div className="animate-fade-in gap-6" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="text-2xl font-bold">System Status</h1>
          <p className="text-muted mt-2">Tổng quan trạng thái các dịch vụ đang được giám sát.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 mt-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
        <div className="glass">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
            <Activity size={20} />
            <span className="font-semibold">Monitors</span>
          </div>
          <div className="text-2xl font-bold mt-2">{monitors.length} <span className="text-sm text-muted">total</span></div>
        </div>

        <div className="glass">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
            <CheckCircle size={20} />
            <span className="font-semibold">Healthy</span>
          </div>
          <div className="text-2xl font-bold mt-2">{upCount} <span className="text-sm text-muted">online</span></div>
        </div>

        <div className="glass">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--danger)' }}>
            <XCircle size={20} />
            <span className="font-semibold">Down</span>
          </div>
          <div className="text-2xl font-bold mt-2">{downCount} <span className="text-sm text-muted">offline</span></div>
        </div>
      </div>

      <h2 className="text-xl font-bold mt-8 mb-4">Live Status</h2>
      <div className="glass" style={{ padding: 0, overflow: 'hidden' }}>
        {monitorStatuses.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted)' }}>
            Chưa có URL nào được thêm. Hãy vào mục "URLs" để thêm mới.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--card-border)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--muted)' }}>Tên dịch vụ</th>
                <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--muted)' }}>Trạng thái</th>
                <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--muted)' }}>Phản hồi</th>
                <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--muted)' }}>Lần cuối ping</th>
              </tr>
            </thead>
            <tbody>
              {monitorStatuses.map((monitor, idx) => (
                <tr key={monitor.id} style={{ borderBottom: idx !== monitorStatuses.length - 1 ? '1px solid var(--card-border)' : 'none' }}>
                  <td style={{ padding: '1rem' }}>
                    <div className="font-semibold">{monitor.name}</div>
                    <div className="text-sm text-muted" style={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {monitor.url}
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {monitor.currentStatus === 'up' && <span className="badge badge-success">Online</span>}
                    {monitor.currentStatus === 'down' && <span className="badge badge-danger">Offline</span>}
                    {monitor.currentStatus === 'paused' && <span className="badge badge-muted">Paused</span>}
                    {monitor.currentStatus === 'unknown' && <span className="badge badge-muted">Waiting</span>}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {monitor.responseTime > 0 ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Clock size={14} className="text-muted" />
                        {monitor.responseTime}ms
                      </span>
                    ) : '-'}
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--muted)', fontSize: '0.875rem' }}>
                    {monitor.lastPing ? new Date(monitor.lastPing).toLocaleString() : 'Chưa có'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
