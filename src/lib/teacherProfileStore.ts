import { LESSONS, TEACHERS } from "../data/learningCatalog";
import { apiGetTeacherProfile, apiUpdateTeacherProfile } from "./api/profiles";

export type TeacherProfileExtras = {
  schoolId: string | null;
  classIds: string[];
  lessonIds: string[];
};

const defaultProfile: TeacherProfileExtras = {
  schoolId: null,
  classIds: [],
  lessonIds: [],
};

let profileCache: TeacherProfileExtras = { ...defaultProfile };

export async function hydrateTeacherProfile(teacherId?: string) {
  try {
    profileCache = await apiGetTeacherProfile();
    if (!profileCache.lessonIds.length && teacherId) {
      profileCache.lessonIds = LESSONS.filter((l) => l.teacherId === teacherId).map((l) => l.id);
    }
  } catch {
    profileCache = {
      ...defaultProfile,
      lessonIds: teacherId
        ? LESSONS.filter((l) => l.teacherId === teacherId).map((l) => l.id)
        : [],
    };
  }
}

export function getTeacherProfileExtras(teacherId: string): TeacherProfileExtras {
  void hydrateTeacherProfile(teacherId);
  return profileCache;
}

export async function updateTeacherProfileExtras(
  _teacherId: string,
  patch: Partial<TeacherProfileExtras>,
) {
  profileCache = await apiUpdateTeacherProfile(patch);
  return profileCache;
}

export function getTeachersForStudentSchool(subjectId: string, _studentSchoolId: string | null) {
  return TEACHERS.filter((t) => t.subjects.includes(subjectId));
}

export function teacherTeachesLesson(_teacherId: string, lessonId: string) {
  return profileCache.lessonIds.includes(lessonId);
}

export function getTeacherLessonOptions(_teacherId: string) {
  return LESSONS.filter((l) => profileCache.lessonIds.includes(l.id));
}
