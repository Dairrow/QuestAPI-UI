import type { PaginatedResponse } from '../types/api';

const pageSize = 10;

export function pageFromPath(path: string): number {
  const raw = new URLSearchParams(path.split('?')[1]).get('page') ?? '';
  const page = Number(raw);
  return /^\d+$/.test(raw) && Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function withPage(path: string, page: number): string {
  return page > 1 ? `${path}?page=${page}` : path;
}

export function paginate<T>(items: readonly T[], requested: number): PaginatedResponse<T> {
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(requested, pages);
  const start = (page - 1) * pageSize;
  return { data: items.slice(start, start + pageSize), page, total: items.length, limit: pageSize };
}
