import type { ProgramThemePack } from './types';

const LC = 'logistics-course/assets';

/** Ảnh theo assetKey môn: cover trong covers/, icon trong icons/subjects/ cùng stem (theme.example.json). */
const SUBJECT_KEYS = [
  'warehouse-management',
  'supply-chain-management',
  'transport-forwarding',
  'procurement-suppliers',
  'demand-forecasting',
  'logistics-technology',
] as const;

/**
 * Theme ngành mặc định: không ảnh, không ghi đè màu (giữ màu theme môn đang dùng).
 * Ngành chưa gán theme hoặc themeId không còn trong registry sẽ dùng pack này.
 */
export const DEFAULT_PROGRAM_THEME: ProgramThemePack = {
  id: 'default',
  name: 'Mặc định',
  description: 'Giao diện chuẩn, không ảnh minh họa; ảnh bìa môn dùng khối màu.',
  assetRoot: '',
  tokens: {},
  assets: { subjects: {}, stats: {}, badges: {} },
};

/** Gói "Logistics Course Cinematic" (hoc-vui-logistics-course-assets / theme.example.json). */
export const LOGISTICS_COURSE_CINEMATIC: ProgramThemePack = {
  id: 'logistics-course-cinematic',
  name: 'Logistics Course Cinematic',
  description: 'Hero kho – cảng, 6 bộ ảnh bìa môn, icon thống kê và huy hiệu khóa học.',
  group: 'Logistics',
  thumbnail: `${LC}/banners/logistics-course-header.webp`,
  assetRoot: 'logistics-course/',
  tokens: {
    primary: '#174C2D',
    secondary: '#367C35',
    card: '#FFFBF3',
    border: '#E1E5D6',
    accent: '#FFC94D',
    text: '#153B2B',
  },
  assets: {
    hero: `${LC}/banners/logistics-course-header.webp`,
    heroPosition: '72% 50%',
    background: `${LC}/backgrounds/warehouse-clean.webp`,
    sidebarMascot: `${LC}/mascots/cat-headphones.png`,
    programIcon: `${LC}/icons/common/warehouse.png`,
    certificateArt: `${LC}/illustrations/certificate.png`,
    certificateMascot: `${LC}/mascots/cat-safety.png`,
    defaultCover: `${LC}/covers/warehouse-management.webp`,
    subjects: Object.fromEntries(SUBJECT_KEYS.map((k) => [k, { cover: `${LC}/covers/${k}.webp`, icon: `${LC}/icons/subjects/${k}.png` }])),
    stats: {
      subjects: `${LC}/icons/stats/book.png`,
      lessons: `${LC}/icons/stats/layers.png`,
      practices: `${LC}/icons/stats/play.png`,
      tests: `${LC}/icons/stats/checklist.png`,
      projects: `${LC}/icons/stats/trophy.png`,
      progress: `${LC}/icons/stats/progress.png`,
      clock: `${LC}/icons/stats/clock.png`,
      coins: `${LC}/icons/stats/coins.png`,
      missions: `${LC}/icons/stats/target.png`,
      achievements: `${LC}/icons/stats/trophy.png`,
      roadmap: `${LC}/icons/common/calendar.png`,
      practice: `${LC}/icons/common/practice.png`,
    },
    badges: {
      'course-start': `${LC}/badges/course-start.png`,
      'subject-complete': `${LC}/badges/subject-complete.png`,
      'five-tests': `${LC}/badges/five-tests.png`,
      'half-course': `${LC}/badges/half-course.png`,
    },
  },
  defaults: { coverPosition: '50% 55%' },
};

export const PROGRAM_THEME_PACKS: ProgramThemePack[] = [LOGISTICS_COURSE_CINEMATIC];
