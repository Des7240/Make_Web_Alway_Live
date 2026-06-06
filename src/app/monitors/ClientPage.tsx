'use client';

import { useTransition, useRef } from 'react';
import { addMonitorAction, toggleMonitorAction, deleteMonitorAction } from '@/app/actions';
import { Plus, Trash2, Globe, PlayCircle, PauseCircle } from 'lucide-react';
import { Monitor } from '@/lib/kv';

export default function ClientPage({ initialMonitors }: { initialMonitors: Monitor[] }) {
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  async function handleAdd(formData: FormData) {
    startTransition(async () => {
      const res = await addMonitorAction(formData);
      if (res?.error) {
        alert(res.error);
      } else {
        formRef.current?.reset();
      }
    });
  }

  function handleToggle(id: string) {
    startTransition(async () => {
      await toggleMonitorAction(id);
    });
  }

  function handleDelete(id: string) {
    if (!confirm('Bạn có chắc chắn muốn xóa URL này không?')) return;
    startTransition(async () => {
      await deleteMonitorAction(id);
    });
  }

  return (
    <div className="animate-fade-in gap-6" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="text-2xl font-bold">Quản lý URLs</h1>
          <p className="text-muted mt-2">Thêm hoặc xóa các trang web bạn muốn giữ hoạt động.</p>
        </div>
      </div>

      <div className="glass mt-4">
        <h2 className="font-bold mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={18} /> Thêm URL mới
        </h2>
        <form ref={formRef} action={handleAdd} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label className="text-sm font-semibold text-muted mb-1" style={{ display: 'block' }}>Tên gợi nhớ</label>
            <input name="name" className="input" placeholder="Ví dụ: My API Server" required disabled={isPending} />
          </div>
          <div style={{ flex: 2, minWidth: '300px' }}>
            <label className="text-sm font-semibold text-muted mb-1" style={{ display: 'block' }}>URL</label>
            <input name="url" type="url" className="input" placeholder="https://my-app.onrender.com" required disabled={isPending} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={isPending} style={{ height: '42px' }}>
            {isPending ? 'Đang lưu...' : 'Thêm URL'}
          </button>
        </form>
      </div>

      <h2 className="text-xl font-bold mt-8 mb-4">Danh sách URL ({initialMonitors.length})</h2>
      <div className="grid">
        {initialMonitors.length === 0 ? (
          <div className="glass text-center text-muted" style={{ padding: '3rem' }}>
            Chưa có URL nào được cấu hình.
          </div>
        ) : (
          initialMonitors.map((monitor) => (
            <div key={monitor.id} className="glass" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="font-bold text-lg">{monitor.name}</span>
                  {monitor.isActive ? (
                    <span className="badge badge-success">Active</span>
                  ) : (
                    <span className="badge badge-muted">Paused</span>
                  )}
                </div>
                <div className="text-muted mt-1 text-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Globe size={14} />
                  <a href={monitor.url} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>{monitor.url}</a>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button 
                  onClick={() => handleToggle(monitor.id)}
                  className={`btn ${monitor.isActive ? 'btn-outline' : 'btn-primary'}`}
                  disabled={isPending}
                  title={monitor.isActive ? 'Tạm dừng ping' : 'Tiếp tục ping'}
                >
                  {monitor.isActive ? <PauseCircle size={16} /> : <PlayCircle size={16} />}
                </button>
                <button 
                  onClick={() => handleDelete(monitor.id)}
                  className="btn btn-danger"
                  disabled={isPending}
                  title="Xóa URL này"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
