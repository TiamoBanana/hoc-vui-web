import { useEffect, useState } from 'react';
import { preload } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { Bell, Clock, UserRound } from 'lucide-react';
import type { User } from '../api';
import { assetUrl } from '../theme/assets';
import { Img } from '../ui/Img';

const BANNER = 'admin-cinematic/assets/banners/admin-header.webp';

/** Header Admin: chữ HTML bên trái, banner không chữ (cover) bên phải. Avatar lấy từ tài khoản admin. */
const TITLES: [string, string, string][] = [
  ['/admin/goi-chu-de', 'Gói chủ đề (Theme pack)', 'Các gói giao diện dùng lại cho nhiều môn. Gán gói cho môn trong mục Cấu hình giao diện.'],
  ['/admin/khoa-hoc', 'Giao diện trang Khóa học theo ngành', 'Chọn theme ngành, banner, ảnh bìa từng môn, thứ tự và module của trang Khóa học. Bản nháp tách riêng, xuất bản có xác nhận. ✨'],
  ['/admin', 'Cấu hình giao diện theo môn học', 'Tùy chỉnh giao diện người học cho từng môn, dựa trên mẫu giao diện chuẩn của Học Vui, kết hợp gói chủ đề (theme pack) đặc thù theo môn học. ✨'],
];

export function AdminHeader({ user }: { user?: User }) {
  const now = useNow();
  const { pathname } = useLocation();
  const [, title, desc] = TITLES.find(([p]) => pathname.startsWith(p)) ?? TITLES[1];
  const src = assetUrl(BANNER);
  if (src) preload(src, { as: 'image', fetchPriority: 'high' });
  return (
    <header className="adm-header">
      <div className="adm-header-art" aria-hidden><Img path={BANNER} alt="" fit="cover" priority /></div>
      <div className="adm-header-text">
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      <div className="adm-header-tools">
        <button type="button" className="adm-chip adm-bell" aria-label="Thông báo (chưa có thông báo mới)" title="Chưa có thông báo mới">
          <Bell size={20} />
        </button>
        <div className="adm-chip adm-clock" aria-label="Thời gian hiện tại">
          <Clock size={20} />
          <div><strong>{now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</strong><span>{now.toLocaleDateString('vi-VN')}</span></div>
        </div>
        {user && (
          <div className="adm-chip adm-user">
            <span className="adm-avatar">{user.avatarUrl ? <img src={user.avatarUrl} alt="" width={36} height={36} /> : <UserRound size={20} />}</span>
            <div><strong>{user.name}</strong><span>{user.role === 'admin' ? 'Quản trị viên' : user.roleLabel}</span></div>
          </div>
        )}
      </div>
    </header>
  );
}

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30_000); return () => clearInterval(t); }, []);
  return now;
}
