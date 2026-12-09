import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useApp } from '../state/AppState';
import { AdminHeader } from './AdminHeader';
import { AdminSidebar } from './AdminSidebar';
import './admin.css';

const COLLAPSE_KEY = 'hocvui.admin.sidebarCollapsed';

/**
 * Khung Admin (route /admin/*): sidebar quản trị + header banner. Tách khỏi AppShell học sinh để skin Admin
 * không áp lên trang học sinh. Màu Admin cố định (green/cream/gold) qua CSS variables trong admin.css.
 */
export function AdminLayout() {
  const app = useApp();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1');
  const [drawer, setDrawer] = useState(false);
  useEffect(() => { localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0'); }, [collapsed]);
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);

  if (app.user && app.user.role !== 'admin') {
    return <div className="adm-root"><div className="adm-denied" role="alert">Bạn không có quyền truy cập khu vực quản trị.</div></div>;
  }

  return (
    <div className={`adm-root${collapsed ? ' is-collapsed' : ''}${drawer ? ' drawer-open' : ''}`}>
      <button className="adm-drawer-toggle" aria-label={drawer ? 'Đóng menu quản trị' : 'Mở menu quản trị'} aria-expanded={drawer} onClick={() => setDrawer((v) => !v)}>
        {drawer ? <X /> : <Menu />}
      </button>
      <div className="adm-scrim" aria-hidden onClick={() => setDrawer(false)} />
      <AdminSidebar collapsed={collapsed} onToggleCollapse={() => setCollapsed((v) => !v)} onNavigate={() => setDrawer(false)} />
      <div className="adm-main">
        <AdminHeader user={app.user} />
        <Outlet />
      </div>
    </div>
  );
}
