import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { BookOpen, ChevronDown, ChevronsLeft, ChevronsRight, GraduationCap, House, Layers, Palette, Store } from 'lucide-react';
import { Img } from '../ui/Img';

const MASCOT = 'admin-cinematic/assets/mascots/cat-clipboard.png';
const LOGO = 'admin-cinematic/assets/icons/modules/paw.png';

/**
 * Sidebar Admin: giữ các chức năng đang có (Trang chủ, Khóa học, Cửa hàng) và thêm nhóm
 * "Quản lý môn học" > Cấu hình giao diện (UI), Gói chủ đề. Không hiện mục mà hệ thống chưa có.
 */
export function AdminSidebar({ collapsed, onToggleCollapse, onNavigate }: { collapsed: boolean; onToggleCollapse: () => void; onNavigate: () => void }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(true);
  const inSubjects = pathname.startsWith('/admin/giao-dien') || pathname.startsWith('/admin/goi-chu-de') || pathname.startsWith('/admin/khoa-hoc');
  const item = ({ isActive }: { isActive: boolean }) => `adm-nav-item${isActive ? ' active' : ''}`;
  const sub = ({ isActive }: { isActive: boolean }) => `adm-nav-sub${isActive ? ' active' : ''}`;

  return (
    <aside className="adm-sidebar" aria-label="Điều hướng quản trị">
      <div className="adm-brand">
        <Img path={LOGO} alt="" className="adm-brand-logo" priority />
        <div className="adm-brand-text">
          <div className="adm-brand-name">Học Vui</div>
          <div className="adm-brand-sub">Quản trị hệ thống</div>
        </div>
      </div>

      <nav className="adm-nav">
        <NavLink to="/" end className={item} onClick={onNavigate} title="Trang chủ">
          <House size={20} strokeWidth={1.8} /><span>Trang chủ</span>
        </NavLink>

        <div className={`adm-nav-group${inSubjects ? ' has-active' : ''}`}>
          <button type="button" className="adm-nav-item adm-nav-group-head" aria-expanded={open} onClick={() => setOpen((v) => !v)} title="Quản lý môn học">
            <BookOpen size={20} strokeWidth={1.8} /><span>Quản lý môn học</span>
            <ChevronDown size={16} className="adm-chev" aria-hidden />
          </button>
          <div className="adm-nav-subs" hidden={!open}>
            <NavLink to="/admin/giao-dien" className={sub} onClick={onNavigate} title="Cấu hình giao diện (UI)">
              <Palette size={18} strokeWidth={1.8} /><span>Cấu hình giao diện (UI)</span>
            </NavLink>
            <NavLink to="/admin/goi-chu-de" className={sub} onClick={onNavigate} title="Gói chủ đề (Theme pack)">
              <Layers size={18} strokeWidth={1.8} /><span>Gói chủ đề (Theme pack)</span>
            </NavLink>
            <NavLink to="/admin/khoa-hoc" className={sub} onClick={onNavigate} title="Giao diện trang Khóa học (ngành)">
              <GraduationCap size={18} strokeWidth={1.8} /><span>Giao diện Khóa học (ngành)</span>
            </NavLink>
          </div>
        </div>

        <div className="adm-nav-label"><span>Trang học sinh</span></div>
        <NavLink to="/khoa-hoc" className={item} onClick={onNavigate} title="Khóa học">
          <BookOpen size={20} strokeWidth={1.8} /><span>Khóa học</span>
        </NavLink>
        <NavLink to="/cua-hang" className={item} onClick={onNavigate} title="Cửa hàng">
          <Store size={20} strokeWidth={1.8} /><span>Cửa hàng</span>
        </NavLink>
      </nav>

      <button type="button" className="adm-collapse" onClick={onToggleCollapse} aria-label={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}>
        {collapsed ? <ChevronsRight size={18} /> : <><ChevronsLeft size={18} /><span>Thu gọn</span></>}
      </button>

      <div className="adm-sidebar-mascot" aria-hidden>
        <Img path={MASCOT} alt="" />
      </div>
    </aside>
  );
}
