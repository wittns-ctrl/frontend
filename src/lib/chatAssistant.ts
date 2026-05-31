import {
  getInternationalUnitsForSubject,
  getTopicById,
  type CurriculumTopic,
} from "../data/curriculumContent";
import { getLessonById, getSubjectName, type LearningModeId } from "../data/learningCatalog";
import { getCurriculumForStudent } from "./teacherContentStore";

export type AssistantContext = {
  subjectId: string;
  gradeLevel: string;
  mode: LearningModeId;
  lessonId?: string;
  topicId?: string;
  isMentored: boolean;
  teacherId?: string | null;
  explanationStyle: "basic" | "detailed" | "exam-focused";
};

function modeIntro(mode: LearningModeId) {
  if (mode === "exam") return "Exam preparation focus:";
  if (mode === "exploration") return "Exploration mode — let's discover:";
  return "Revision mode — consolidating:";
}

export function buildCourseContentSummary(ctx: AssistantContext): string {
  const subject = getSubjectName(ctx.subjectId);
  const lesson = ctx.lessonId ? getLessonById(ctx.lessonId) : undefined;
  const topic = ctx.topicId ? getTopicById(ctx.topicId) : undefined;
  const lines: string[] = [`**${subject}** · ${ctx.gradeLevel}`];

  if (lesson) lines.push(`Lesson: ${lesson.title} — ${lesson.description}`);

  if (ctx.isMentored && ctx.teacherId) {
    const posts = getCurriculumForStudent(ctx.teacherId, ctx.subjectId, ctx.lessonId);
    lines.push("", "📚 **Your teacher's curriculum (posted):**");
    if (posts.length === 0) {
      lines.push("No posted units yet — follow your lesson materials.");
    } else {
      posts.slice(0, 3).forEach((p) => {
        lines.push(`• **${p.title}**: ${p.content.slice(0, 200)}${p.content.length > 200 ? "…" : ""}`);
      });
    }
  } else {
    const units = getInternationalUnitsForSubject(ctx.subjectId);
    lines.push("", "🌍 **International course content:**");
    units.slice(0, 2).forEach((u) => {
      lines.push(`• **${u.title}** (${u.standard}): ${u.overview}`);
      lines.push(`  Objectives: ${u.objectives.join("; ")}`);
    });
  }

  if (topic) {
    lines.push("", `🔎 **Topic:** ${topic.title} — ${topic.description}`);
    lines.push(`Explore: ${topic.exploreLabel}`);
  }

  return lines.join("\n");
}

export function generateAssistantReply(
  userMessage: string,
  ctx: AssistantContext,
): string {
  const subject = getSubjectName(ctx.subjectId);
  const lesson = ctx.lessonId ? getLessonById(ctx.lessonId) : undefined;
  const topic = ctx.topicId ? getTopicById(ctx.topicId) : undefined;
  const style =
    ctx.explanationStyle === "exam-focused"
      ? "exam-style steps and practice tips"
      : ctx.explanationStyle === "detailed"
        ? "a thorough step-by-step explanation"
        : "a clear, concise explanation";

  const contentSource = ctx.isMentored
    ? "your teacher's posted curriculum and class syllabus"
    : "internationally recognized standards (IB, Cambridge, AP-style frameworks)";

  const lines = [
    `${modeIntro(ctx.mode)} ${userMessage.trim()}`,
    "",
    `Here is ${style} for **${subject}**${lesson ? ` (${lesson.title})` : ""}, aligned with ${contentSource}:`,
    "",
  ];

  if (ctx.isMentored && ctx.teacherId) {
    const posts = getCurriculumForStudent(ctx.teacherId, ctx.subjectId, ctx.lessonId);
    if (posts[0]) {
      lines.push(`**From your teacher's notes — "${posts[0].title}":**`);
      lines.push(posts[0].content.split("\n").slice(0, 4).join("\n"));
      lines.push("");
    }
  } else {
    const intl = getInternationalUnitsForSubject(ctx.subjectId)[0];
    if (intl) {
      lines.push(`**International reference — ${intl.title} (${intl.standard}):**`);
      intl.objectives.forEach((o, i) => lines.push(`${i + 1}. ${o}`));
      lines.push("");
    }
  }

  if (topic) {
    appendTopicSteps(lines, topic, ctx.explanationStyle);
  } else {
    lines.push("1. **Core idea** — Define the concept in your own words.");
    lines.push("2. **Break it down** — Split the problem into smaller parts.");
    lines.push("3. **Apply** — Use an example from your lesson or textbook.");
    lines.push("4. **Check** — Does your answer make sense? Compare with class notes.");
  }

  if (ctx.explanationStyle === "exam-focused") {
    lines.push("", "**Exam tip:** Practice timed questions on this topic and review mark schemes.");
  }

  lines.push(
    "",
    "_AI supports learning — verify important details with your teacher._",
  );

  return lines.join("\n");
}

function appendTopicSteps(
  lines: string[],
  topic: CurriculumTopic,
  style: AssistantContext["explanationStyle"],
) {
  lines.push(`**Topic focus: ${topic.title}**`);
  lines.push(topic.description);
  lines.push("");
  lines.push(`Suggested resource: ${topic.exploreLabel}`);
  lines.push("");
  if (style === "basic") {
    lines.push("1. Read the key definition.");
    lines.push("2. Try one simple example.");
    lines.push("3. Ask your teacher if anything is unclear.");
  } else {
    lines.push("1. Connect this topic to what you already know.");
    lines.push("2. Work through a guided example.");
    lines.push("3. Summarize in 3 bullet points for your notes.");
    lines.push("4. Try a practice question without looking at solutions.");
  }
}
