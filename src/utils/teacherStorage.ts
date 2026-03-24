import { useDb, api } from './api';

const TEACHERS_KEY = 'noor_teachers';

export interface TeacherRecord {
  password: string;
  school?: string;
  email?: string;
}

/** Stored by email when present (multiple teachers per school), else by school (legacy). */
function getTeachersRaw(): Record<string, TeacherRecord | string> {
  try {
    const stored = localStorage.getItem(TEACHERS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function getRecord(school: string): TeacherRecord | null {
  const teachers = getTeachersRaw();
  const trimmed = school.trim();
  if (!trimmed) return null;
  const raw = teachers[trimmed];
  if (raw != null) {
    if (typeof raw === 'string') return { password: raw };
    return raw;
  }
  const withSchool = Object.entries(teachers).find(
    ([_, v]) => typeof v === 'object' && v && (v as TeacherRecord).school === trimmed
  );
  if (withSchool) {
    const v = withSchool[1];
    return typeof v === 'string' ? { password: v } : (v as TeacherRecord);
  }
  return null;
}

export function getTeachers(): Record<string, TeacherRecord> {
  const raw = getTeachersRaw();
  const out: Record<string, TeacherRecord> = {};
  for (const [k, v] of Object.entries(raw)) {
    out[k] = typeof v === 'string' ? { password: v } : v;
  }
  return out;
}

export function getTeacherPassword(school: string): string | null {
  const rec = getRecord(school);
  return rec ? rec.password : null;
}

export function getTeacherEmail(school: string): string | null {
  const rec = getRecord(school);
  return rec?.email?.trim() ?? null;
}

/** Register: key by email when provided (allow multiple teachers per school); only reject if that email already exists. */
export function registerTeacher(school: string, password: string, email?: string): boolean {
  const trimmed = school.trim();
  const pwd = password.trim();
  if (!trimmed || !pwd) return false;
  const teachers = getTeachersRaw();
  const emailTrimmed = (email || '').trim().toLowerCase();
  if (emailTrimmed) {
    if (teachers[emailTrimmed]) return false; // this email already registered
    teachers[emailTrimmed] = { password: pwd, school: trimmed, email: emailTrimmed };
  } else {
    if (teachers[trimmed]) return false; // legacy: school key already exists
    teachers[trimmed] = { password: pwd };
  }
  localStorage.setItem(TEACHERS_KEY, JSON.stringify(teachers));
  return true;
}

/** When using DB, register via API. Returns { ok } or { ok: false, error: string }. */
export async function registerTeacherApi(
  school: string,
  password: string,
  email?: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!useDb()) {
    const ok = registerTeacher(school, password, email);
    return ok ? { ok: true } : { ok: false, error: 'البريد الإلكتروني مسجل مسبقاً' };
  }
  const emailTrimmed = (email || '').trim();
  if (!emailTrimmed) return { ok: false, error: 'أدخل البريد الإلكتروني' };
  try {
    await api.registerTeacher(emailTrimmed, password, school);
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes('409')) return { ok: false, error: 'البريد الإلكتروني مسجل مسبقاً' };
    return { ok: false, error: msg || 'حدث خطأ' };
  }
}

export function isSchoolRegistered(school: string): boolean {
  return getTeacherPassword(school.trim()) != null;
}
