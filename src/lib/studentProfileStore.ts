export type StudentProfileExtras = {
  photoDataUrl: string | null;
  isActive: boolean;
  lastActiveAt: string;
  schoolId: string | null;
};

import {
  apiGetStudentProfile,
  apiTouchStudentActivity,
  apiUpdateStudentProfile,
} from "./api/profiles";

const defaultExtras: StudentProfileExtras = {
  photoDataUrl: null,
  isActive: true,
  lastActiveAt: new Date().toISOString(),
  schoolId: null,
};

let profileCache: StudentProfileExtras = { ...defaultExtras };

export async function hydrateStudentProfile() {
  try {
    profileCache = await apiGetStudentProfile();
  } catch {
    profileCache = { ...defaultExtras };
  }
}

export function getStudentProfileExtras(_studentId: string): StudentProfileExtras {
  void hydrateStudentProfile();
  return profileCache;
}

export async function updateStudentProfileExtras(
  _studentId: string,
  patch: Partial<StudentProfileExtras>,
) {
  profileCache = await apiUpdateStudentProfile(patch);
  return profileCache;
}

export function touchStudentActivity(_studentId: string) {
  void apiTouchStudentActivity();
}
