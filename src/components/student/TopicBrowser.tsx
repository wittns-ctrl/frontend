import { ExternalLink, Globe } from "lucide-react";
import { useMemo, useState } from "react";
import { getTopicById, getTopicsForSubject } from "../../data/curriculumContent";
import { getSubjectName } from "../../data/learningCatalog";
import { useStudySession } from "../../context/StudySessionContext";
import { Card } from "../shared/Card";
import { SearchBar } from "../shared/SearchBar";

export function TopicBrowser() {
  const { session, updateSession } = useStudySession();
  const [query, setQuery] = useState("");

  const topics = useMemo(
    () => getTopicsForSubject(session.subjectId, session.gradeLevel),
    [session.subjectId, session.gradeLevel],
  );

  const filtered = topics.filter(
    (t) =>
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.description.toLowerCase().includes(query.toLowerCase()) ||
      t.tags.some((tag) => tag.toLowerCase().includes(query.toLowerCase())),
  );

  const selected = session.topicId ? getTopicById(session.topicId) : null;

  return (
    <div className="mb-6">
      <p className="text-sm font-medium mb-3 flex items-center gap-2">
        <Globe className="h-4 w-4 text-violet-500" />
        Browse topics in {getSubjectName(session.subjectId)}
      </p>
      <p className="text-xs text-zinc-500 mb-3">
        Explore syllabus topics like browsing online resources — pick one to focus your study session
        and AI assistant.
      </p>
      <SearchBar
        placeholder="Search topics, tags, keywords…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="mb-4 max-w-lg"
      />
      <div className="grid sm:grid-cols-2 gap-3 max-h-[320px] overflow-y-auto pr-1">
        {filtered.map((t) => {
          const active = session.topicId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => updateSession({ topicId: t.id })}
              className={`text-left p-4 rounded-xl border transition-all ${
                active
                  ? "border-violet-500/50 bg-violet-500/10 purple-blur-badge"
                  : "border-zinc-200/70 dark:border-white/10 glass glass-hover"
              }`}
            >
              <p className="font-medium text-sm">{t.title}</p>
              <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{t.description}</p>
              <p className="text-xs text-violet-600 dark:text-violet-400 mt-2 flex items-center gap-1">
                <ExternalLink className="h-3 w-3" />
                {t.exploreLabel}
              </p>
              <div className="flex flex-wrap gap-1 mt-2">
                {t.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-white/5 text-zinc-500"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <Card className="p-4 col-span-2 text-sm text-zinc-500">
            No topics match your search. Try another keyword or grade level.
          </Card>
        )}
      </div>
      {selected && (
        <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-3">
          Selected topic: <strong>{selected.title}</strong> — AI and notes will align with this focus.
        </p>
      )}
    </div>
  );
}
