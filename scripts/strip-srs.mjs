import fs from "fs";
import path from "path";

const root = path.join(import.meta.dirname, "..", "src");
const files = [
  "pages/dashboard/student/StudentPages.tsx",
  "pages/dashboard/teacher/TeacherPages.tsx",
  "components/ai/QuizGeneratorUI.tsx",
  "components/ai/AIChatWindow.tsx",
  "components/dashboard/DashboardLayout.tsx",
  "lib/exportNotes.ts",
  "lib/chatAssistant.ts",
  "pages/TermsPage.tsx",
  "pages/PrivacyPage.tsx",
  "data/faqData.ts",
];

for (const f of files) {
  const p = path.join(root, f);
  let t = fs.readFileSync(p, "utf8");
  t = t.replace(/\s+srs="[^"]*"/g, "");
  t = t.replace(/ \(SRS §[^)]+\)/g, "");
  t = t.replace(/\(SRS §[^)]+\)/g, "");
  t = t.replace(/SRS §[\d.,\s]+—\s*/g, "");
  t = t.replace(/SRS §[\d.,\s]+/g, "");
  t = t.replace(/ \(SRS §[\d.]+\)\./g, ".");
  t = t.replace(/not a replacement for teachers \(SRS §[\d.]+\)/g, "not a replacement for teachers");
  t = t.replace(/privacy requirements in SRS §[\d.]+\s*and\s*§[\d.]+\./g, "industry privacy standards.");
  t = t.replace(/authorized users \(SRS §[\d.]+\,\s*§[\d.]+\)\./g, "authorized users.");
  t = t.replace(/for accessibility \(SRS §[\d.]+\)\./g, "for accessibility.");
  t = t.replace(/guidance \(SRS §[\d.]+\)/g, "guidance");
  t = t.replace(/verify important details with your teacher \(SRS §[\d.]+\)/gi, "verify important details with your teacher");
  fs.writeFileSync(p, t);
  console.log("updated", f);
}
