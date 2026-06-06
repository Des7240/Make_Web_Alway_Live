import { getMonitors } from '@/lib/kv';
import ClientPage from './ClientPage';

export const dynamic = 'force-dynamic';

export default async function MonitorsPage() {
  const monitors = await getMonitors();
  
  return <ClientPage initialMonitors={monitors} />;
}
