import { MessageSquare, Plus, Trash2 } from "lucide-react";
import { useChat } from "../../context/ChatContext";
import { getSubjectName } from "../../data/learningCatalog";
import { Button } from "../shared/Button";
import { Card, CardHeader } from "../shared/Card";

export function ChatHistoryPanel() {
  const { threads, activeThreadId, loadThread, deleteThread, startNewThread } = useChat();

  return (
    <Card className="p-5">
      <CardHeader title="Previous chats" subtitle="Resume or review past AI conversations" />
      <Button variant="secondary" onClick={startNewThread} className="w-full mb-4 !py-2 text-sm">
        <Plus className="h-4 w-4" />
        New conversation
      </Button>
      {threads.length === 0 ? (
        <p className="text-sm text-zinc-500">No saved chats yet. Start talking to the assistant.</p>
      ) : (
        <ul className="space-y-2 max-h-64 overflow-y-auto">
          {threads.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => loadThread(t.id)}
                className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-2 ${
                  activeThreadId === t.id
                    ? "border-violet-500/40 bg-violet-500/10"
                    : "border-zinc-200/70 dark:border-white/10 glass-hover"
                }`}
              >
                <MessageSquare className="h-4 w-4 text-violet-500 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{t.title}</p>
                  <p className="text-xs text-zinc-500">
                    {getSubjectName(t.subjectId)} · {new Date(t.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteThread(t.id);
                  }}
                  className="p-1 text-zinc-400 hover:text-red-500"
                  aria-label="Delete chat"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
