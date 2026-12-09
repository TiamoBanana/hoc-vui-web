import sizes from './asset-sizes.json';

const SIZES = sizes as unknown as Record<string, [number, number]>;
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function assetUrl(path?: string): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//.test(path) || path.startsWith('/')) return path;
  return `${BASE}/${path}`;
}

export function assetSize(path?: string): [number, number] | undefined {
  return path ? SIZES[path] : undefined;
}
