import { SUPABASE_URL } from './config';

export type Mod = {
  id: string;
  game: string | null;
  title: string | null;
  description: string | null;
  full_description: string | null;
  install_notes: string | null;
  category: string | null;
  version: string | null;
  game_versions: string | null;
  author: string | null;
  file_name: string | null;
  file_size: number | null;
  images: string[] | null;
  created_at: string | null;
  updated_at: string | null;
};

export const MAX_IMAGES = 5;
const IMAGES_URL_PREFIX = `${SUPABASE_URL}/storage/v1/object/public/mod-images/`;

// Принимаем только картинки из нашего бакета (защита от подставных ссылок в базе)
export function isSafeImageUrl(src: unknown): src is string {
  return typeof src === 'string' && src.startsWith(IMAGES_URL_PREFIX) && !/['"()\s]/.test(src);
}

export function safeImages(mod: Mod): string[] {
  return (Array.isArray(mod.images) ? mod.images : []).filter(isSafeImageUrl).slice(0, MAX_IMAGES);
}

export function formatSize(bytes: number | null): string {
  const n = Number(bytes);
  if (!n || n < 0) return '';
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} КБ`;
  return `${(n / (1024 * 1024)).toFixed(1).replace('.', ',')} МБ`;
}

export function formatDate(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) {
    const word = parts[0];
    const caps = word.match(/[A-ZА-ЯЁ]/g);
    return (caps && caps.length >= 2 ? caps.slice(0, 2).join('') : word.slice(0, 2)).toUpperCase();
  }
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
