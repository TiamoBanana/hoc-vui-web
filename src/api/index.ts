import { createHttpClient } from './http';
import { createMockClient } from './mock';
import type { ApiClient } from './types';

const base = import.meta.env.VITE_API_BASE_URL as string | undefined;

/** Có VITE_API_BASE_URL -> gọi backend thật; không có -> mock backend chạy trong trình duyệt (dev/demo). */
export const api: ApiClient = base ? createHttpClient(base) : createMockClient();
export const isMockApi = !base;
export * from './types';
