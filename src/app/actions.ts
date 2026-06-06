'use server';

import { upsertMonitor, deleteMonitor, getMonitors } from '@/lib/kv';
import { revalidatePath } from 'next/cache';

/**
 * Thêm một Monitor mới.
 */
export async function addMonitorAction(formData: FormData) {
  const name = formData.get('name') as string;
  const url = formData.get('url') as string;
  
  if (!name || !url) {
    return { error: 'Tên và URL không được để trống' };
  }

  try {
    const monitor = {
      id: crypto.randomUUID(),
      name,
      url,
      isActive: true,
      createdAt: Date.now()
    };

    await upsertMonitor(monitor);
    revalidatePath('/');
    revalidatePath('/monitors');
    return { success: true };
  } catch (error) {
    console.error('Error adding monitor:', error);
    return { error: 'Đã có lỗi xảy ra khi lưu dữ liệu' };
  }
}

/**
 * Chuyển đổi trạng thái Active/Inactive.
 */
export async function toggleMonitorAction(id: string) {
  try {
    const monitors = await getMonitors();
    const monitor = monitors.find(m => m.id === id);
    if (!monitor) return { error: 'Không tìm thấy Monitor' };

    monitor.isActive = !monitor.isActive;
    await upsertMonitor(monitor);
    revalidatePath('/');
    revalidatePath('/monitors');
    return { success: true };
  } catch (error) {
    console.error('Error toggling monitor:', error);
    return { error: 'Lỗi khi cập nhật trạng thái' };
  }
}

/**
 * Xóa một Monitor.
 */
export async function deleteMonitorAction(id: string) {
  try {
    await deleteMonitor(id);
    revalidatePath('/');
    revalidatePath('/monitors');
    return { success: true };
  } catch (error) {
    console.error('Error deleting monitor:', error);
    return { error: 'Lỗi khi xóa monitor' };
  }
}
