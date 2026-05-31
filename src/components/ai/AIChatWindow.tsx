import { useChat } from "../../context/ChatContext";
import { AIResponseCard } from "./AIResponseCard";
import { PromptInput } from "./PromptInput";

export function AIChatWindow() {
  const { messages, isTyping, explanationStyle, setExplanationStyle, sendMessage, clearChat } =
    useChat();

  return (
    <div className="flex flex-col h-full min-h-[420px] rounded-2xl glass overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-zinc-200/70 dark:border-white/10">
        <div>
          <p className="text-sm font-semibold text-zinc-900 dark:text-white">AI Learning Assistant</p>
          <p className="text-xs text-zinc-500">Lesson explanations & interactive learning</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={explanationStyle}
            onChange={(e) =>
              setExplanationStyle(e.target.value as "basic" | "detailed" | "exam-focused")
            }
            className="text-xs rounded-lg px-2 py-1.5 themed-select bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
            aria-label="Explanation style"
          >
            <option value="basic">Basic</option>
            <option value="detailed">Detailed</option>
            <option value="exam-focused">Exam-focused</option>
          </select>
          <button
            type="button"
            onClick={clearChat}
            className="text-xs text-zinc-500 hover:text-violet-600 dark:hover:text-violet-400"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <AIResponseCard key={msg.id} role={msg.role} content={msg.content} style={msg.style} />
        ))}
        {isTyping && (
          <div className="flex items-center gap-2 text-sm text-zinc-500 px-1">
            <span className="h-4 w-4 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
            <span>AI is thinking…</span>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-zinc-200/70 dark:border-white/10">
        <PromptInput onSend={sendMessage} disabled={isTyping} />
        <p className="mt-2 text-[11px] text-zinc-500 text-center">
          AI supports learning and may contain inaccuracies. Verify with your teacher.
        </p>
      </div>
    </div>
  );
}
