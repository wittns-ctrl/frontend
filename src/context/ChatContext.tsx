import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { buildCourseContentSummary } from "../lib/chatAssistant";
import { apiDeleteChatThread, apiGetChatThreads, apiSendChatMessage } from "../lib/api/chat";
import { apiTouchStudentActivity } from "../lib/api/profiles";
import { useAuth } from "./AuthContext";
import { useStudySession } from "./StudySessionContext";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  style?: "basic" | "detailed" | "exam-focused";
};

export type ChatThread = {
  id: string;
  studentId: string;
  title: string;
  subjectId: string;
  lessonId?: string;
  topicId?: string;
  isMentored: boolean;
  messages: ChatMessage[];
  updatedAt: string;
};

function welcomeMessage(): ChatMessage {
  return {
    id: "welcome",
    role: "assistant",
    content:
      "Hello! I'm your AI learning assistant powered by Gemini. Ask about your subject, lesson, or topic — I'll align answers with your teacher's curriculum when you're mentored, or international standards when studying independently.",
    timestamp: new Date().toISOString(),
  };
}

type ChatContextValue = {
  messages: ChatMessage[];
  threads: ChatThread[];
  activeThreadId: string | null;
  isTyping: boolean;
  explanationStyle: "basic" | "detailed" | "exam-focused";
  courseContentSummary: string;
  setExplanationStyle: (style: "basic" | "detailed" | "exam-focused") => void;
  sendMessage: (content: string) => Promise<void>;
  clearChat: () => void;
  startNewThread: () => void;
  loadThread: (threadId: string) => void;
  deleteThread: (threadId: string) => void;
  refreshThreads: () => Promise<void>;
};

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { session } = useStudySession();
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage()]);
  const [isTyping, setIsTyping] = useState(false);
  const [explanationStyle, setExplanationStyle] = useState<"basic" | "detailed" | "exam-focused">(
    "basic",
  );

  const studentId = user?.id ?? "guest";

  const refreshThreads = useCallback(async () => {
    if (!user) return;
    try {
      const data = await apiGetChatThreads();
      setThreads(data);
    } catch {
      /* offline */
    }
  }, [user]);

  useEffect(() => {
    void refreshThreads();
  }, [refreshThreads]);

  useEffect(() => {
    if (user) void apiTouchStudentActivity().catch(() => undefined);
  }, [user, messages.length]);

  const assistantCtx = useMemo(
    () => ({
      subjectId: session.subjectId,
      gradeLevel: session.gradeLevel,
      mode: session.mode,
      lessonId: session.lessonId || undefined,
      topicId: session.topicId || undefined,
      isMentored: session.isMentored,
      teacherId: session.teacherId,
      explanationStyle,
    }),
    [session, explanationStyle],
  );

  const courseContentSummary = useMemo(
    () => buildCourseContentSummary(assistantCtx),
    [assistantCtx],
  );

  const sendMessage = useCallback(
    async (content: string) => {
      if (!user) return;

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content,
        timestamp: new Date().toISOString(),
      };

      const base =
        messages.length === 1 && messages[0]?.id === "welcome" ? [] : messages;
      const nextAfterUser = [...base, userMsg];
      setMessages(nextAfterUser);
      setIsTyping(true);

      try {
        const result = await apiSendChatMessage({
          threadId: activeThreadId,
          content,
          subjectId: session.subjectId,
          gradeLevel: session.gradeLevel,
          mode: session.mode,
          lessonId: session.lessonId || undefined,
          topicId: session.topicId || undefined,
          isMentored: session.isMentored,
          teacherId: session.teacherId ?? undefined,
          explanationStyle,
        });

        setActiveThreadId(result.thread.id as string);
        setMessages(result.messages.length ? result.messages : [welcomeMessage()]);
        await refreshThreads();
      } catch {
        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            "I couldn't reach the Studz AI server. Make sure the backend is running and your Gemini API key is configured.",
          timestamp: new Date().toISOString(),
          style: explanationStyle,
        };
        setMessages([...nextAfterUser, assistantMsg]);
      } finally {
        setIsTyping(false);
      }
    },
    [messages, activeThreadId, session, explanationStyle, user, refreshThreads],
  );

  const clearChat = useCallback(() => {
    setMessages([welcomeMessage()]);
  }, []);

  const startNewThread = useCallback(() => {
    setActiveThreadId(null);
    setMessages([welcomeMessage()]);
  }, []);

  const loadThread = useCallback(
    (threadId: string) => {
      const thread = threads.find((t) => t.id === threadId && t.studentId === studentId);
      if (!thread) return;
      setActiveThreadId(threadId);
      setMessages(thread.messages.length ? thread.messages : [welcomeMessage()]);
    },
    [threads, studentId],
  );

  const deleteThread = useCallback(
    async (threadId: string) => {
      try {
        await apiDeleteChatThread(threadId);
      } catch {
        /* ignore */
      }
      setThreads((prev) => prev.filter((t) => t.id !== threadId));
      if (activeThreadId === threadId) startNewThread();
    },
    [activeThreadId, startNewThread],
  );

  const studentThreads = useMemo(
    () =>
      threads
        .filter((t) => t.studentId === studentId)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [threads, studentId],
  );

  return (
    <ChatContext.Provider
      value={{
        messages,
        threads: studentThreads,
        activeThreadId,
        isTyping,
        explanationStyle,
        courseContentSummary,
        setExplanationStyle,
        sendMessage,
        clearChat,
        startNewThread,
        loadThread,
        deleteThread,
        refreshThreads,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within ChatProvider");
  return ctx;
}
