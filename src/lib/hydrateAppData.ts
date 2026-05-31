import { hydrateTeacherContent } from "./teacherContentStore";
import { hydrateCommunications } from "./communicationsStore";
import { hydrateMentoredProgress } from "./mentoredProgress";
import { hydrateNotifications } from "./roleNotificationStore";
import { hydrateStudentProfile } from "./studentProfileStore";
import { hydrateSuggestions } from "./mentorSuggestionsStore";
import { hydrateTeacherProfile } from "./teacherProfileStore";
import { hydrateUsers } from "./userRegistry";
import type { User } from "../types/user";

export async function hydrateAllAppData(user: User | null, teacherId?: string | null) {
  if (!user) return;
  const tasks: Promise<unknown>[] = [
    hydrateNotifications(),
    hydrateCommunications(),
    hydrateTeacherContent(),
  ];

  if (user.role === "student") {
    tasks.push(hydrateStudentProfile(), hydrateMentoredProgress(), hydrateSuggestions());
  }
  if (user.role === "teacher" && teacherId) {
    tasks.push(
      hydrateTeacherProfile(teacherId),
      hydrateMentoredProgress(teacherId),
      hydrateSuggestions(teacherId),
    );
  }
  if (user.role === "admin") {
    tasks.push(hydrateUsers());
  }

  await Promise.allSettled(tasks);
}
