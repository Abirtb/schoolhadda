const TEACHER_SESSION_KEY = 'noor_teacher_session';

import { getTeacherPassword } from './teacherStorage';
import { useDb, api } from './api';

export function isTeacherAuthenticated(): boolean {
  try {
    const raw = sessionStorage.getItem(TEACHER_SESSION_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    return data?.authenticated === true;
  } catch {
    return false;
  }
}

/** Get the school the current teacher is associated with (set at login). */
export function getTeacherSchool(): string | null {
  try {
    const raw = sessionStorage.getItem(TEACHER_SESSION_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data?.school ?? null;
  } catch {
    return null;
  }
}

/** Login with school + password (sync when !useDb, async when useDb). */
export function loginTeacher(password: string, school: string): boolean {
  const schoolTrimmed = school.trim();
  const storedPassword = getTeacherPassword(schoolTrimmed);
  if (storedPassword == null || password.trim() !== storedPassword) {
    return false;
  }
  try {
    sessionStorage.setItem(
      TEACHER_SESSION_KEY,
      JSON.stringify({ authenticated: true, school: schoolTrimmed, at: Date.now() })
    );
    return true;
  } catch {
    return false;
  }
}

/** When using DB, login via API (email + password). Returns true if success. */
export async function loginTeacherApi(email: string, password: string): Promise<boolean> {
  if (!useDb()) return false;
  try {
    const res = await api.loginTeacher(email.trim(), password.trim());
    if (!res.ok) return false;
    sessionStorage.setItem(
      TEACHER_SESSION_KEY,
      JSON.stringify({ authenticated: true, school: res.school, at: Date.now() })
    );
    return true;
  } catch {
    return false;
  }
}

export function logoutTeacher(): void {
  sessionStorage.removeItem(TEACHER_SESSION_KEY);
}
