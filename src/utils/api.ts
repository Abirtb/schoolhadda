/**
 * Base URL for the backend API (e.g. http://localhost:3001).
 * When set, storage utils use the real DB via API instead of localStorage.
 */
const API_BASE = typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL
  ? (import.meta.env.VITE_API_URL as string).replace(/\/$/, '')
  : '';

export function getApiBase(): string {
  return API_BASE;
}

export function useDb(): boolean {
  return API_BASE.length > 0;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error?: string }).error || String(res.status));
  }
  return res.json();
}

type StudentDto = { id: string; name: string; school?: string; createdAt: number; lastActive: number };

export const api = {
  getStudents: (school?: string) => {
    const q = school?.trim() ? `?school=${encodeURIComponent(school)}` : '';
    return request<StudentDto[]>(`/api/db/students${q}`);
  },
  getStudent: (id: string) => request<StudentDto>(`/api/db/students/${encodeURIComponent(id)}`),
  saveStudent: (student: { id: string; name: string; school?: string; createdAt?: number; lastActive?: number }) =>
    request<{ success: boolean }>('/api/db/students', { method: 'POST', body: JSON.stringify(student) }),

  findOrCreateStudent: (name: string, school: string) =>
    request<StudentDto>('/api/db/students/find-or-create', { method: 'POST', body: JSON.stringify({ name, school }) }),

  getSchools: () => request<string[]>('/api/db/schools'),
  addSchool: (name: string) => request<{ success: boolean }>('/api/db/schools', { method: 'POST', body: JSON.stringify({ name }) }),

  registerTeacher: (email: string, password: string, school: string) =>
    request<{ success: boolean }>('/api/db/teachers/register', { method: 'POST', body: JSON.stringify({ email, password, school }) }),
  loginTeacher: (email: string, password: string) =>
    request<{ ok: boolean; school: string }>('/api/db/teachers/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

  getAnalytics: (studentId: string) => request<Record<string, unknown>>(`/api/db/analytics/${encodeURIComponent(studentId)}`),
  saveAnalytics: (studentId: string, data: Record<string, unknown>) =>
    request<{ success: boolean }>('/api/db/analytics', { method: 'POST', body: JSON.stringify({ studentId, data }) }),

  getLessonPosition: (studentId: string, lessonId: string) =>
    request<{ stageIndex: number | null; screenIndex: number | null }>(`/api/db/lesson-position/${encodeURIComponent(studentId)}/${encodeURIComponent(lessonId)}`),
  setLessonPosition: (studentId: string, lessonId: string, stageIndex: number, screenIndex: number) =>
    request<{ success: boolean }>('/api/db/lesson-position', { method: 'POST', body: JSON.stringify({ studentId, lessonId, stageIndex, screenIndex }) }),
};
