import { useDb, api } from './api';

const SCHOOLS_KEY = 'noor_schools';

/** Only these two schools are available in the app. */
const DEFAULT_SCHOOLS = [
  'ابن سيناء 1',
  'علي بوغزالة قصر هلال',
];

/** Second school: show Rania welcome after login. */
export const SECOND_SCHOOL = DEFAULT_SCHOOLS[1];

export function getSchools(): string[] {
  try {
    const stored = localStorage.getItem(SCHOOLS_KEY);
    if (!stored) return [...DEFAULT_SCHOOLS];
    const list: string[] = JSON.parse(stored);
    return list.length > 0 ? list : [...DEFAULT_SCHOOLS];
  } catch {
    return [...DEFAULT_SCHOOLS];
  }
}

/** When using DB, fetch schools from API. Only returns allowed schools (same two). */
export async function getSchoolsFromApi(): Promise<string[]> {
  if (!useDb()) return getSchools();
  const list = await api.getSchools();
  const allowed = new Set(DEFAULT_SCHOOLS);
  const filtered = list.filter((s) => allowed.has(s));
  return filtered.length > 0 ? filtered : [...DEFAULT_SCHOOLS];
}

/** Only the two default schools are allowed; adding others is no-op. */
export function addSchool(school: string): void {
  const trimmed = school.trim();
  if (!trimmed || !DEFAULT_SCHOOLS.includes(trimmed)) return;
  const list = getSchools();
  if (list.includes(trimmed)) return;
  list.push(trimmed);
  list.sort((a, b) => a.localeCompare(b, 'ar'));
  localStorage.setItem(SCHOOLS_KEY, JSON.stringify(list));
  if (useDb()) api.addSchool(trimmed).catch(() => {});
}
