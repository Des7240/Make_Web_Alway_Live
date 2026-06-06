'use client';

import Link from 'next/link';
import { Activity, LayoutDashboard, List } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();

  return (
    <header style={{ borderBottom: '1px solid var(--card-border)', background: 'var(--card)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 10 }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', fontSize: '1.25rem', color: 'white' }}>
          <Activity color="var(--primary)" />
          <span>Uptime<span style={{ color: 'var(--primary)' }}>Monitor</span></span>
        </Link>
        
        <nav style={{ display: 'flex', gap: '1.5rem' }}>
          <Link href="/" style={{ 
            display: 'flex', alignItems: 'center', gap: '0.5rem', 
            color: pathname === '/' ? 'white' : 'var(--muted)',
            transition: 'var(--transition)'
          }}>
            <LayoutDashboard size={18} />
            <span className="font-medium">Dashboard</span>
          </Link>
          <Link href="/monitors" style={{ 
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            color: pathname === '/monitors' ? 'white' : 'var(--muted)',
            transition: 'var(--transition)'
          }}>
            <List size={18} />
            <span className="font-medium">URLs</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
