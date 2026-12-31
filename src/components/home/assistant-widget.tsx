"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { API_URL, apiFetch, ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";

type Message = { role: "user" | "assistant"; content: string };

const starters = [
  "Birthday for 80 guests, budget ৳40,000",
  "Corporate lunch for 40 people",
  "What is included in the wedding package?",
];

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm the CaterPro Assistant. Tell me your event type, guest count, budget and food preferences — I'll suggest real packages from our partners.",
    },
  ]);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open, sending]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const nextMessages: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);
    setNotice("");

    try {
      const response = await apiFetch<{ reply: string; configured: boolean; notice?: string }>(
        "/api/ai/assistant",
        {
          method: "POST",
          auth: false,
          body: {
            message: trimmed,
            history: nextMessages.slice(-8, -1).map((message) => ({
              role: message.role,
              content: message.content,
            })),
          },
        },
      );

      setMessages((current) => [...current, { role: "assistant", content: response.data.reply }]);
      if (response.data.notice) setNotice(response.data.notice);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : `We couldn't reach the assistant. Make sure the CaterPro API is running at ${API_URL}.`;
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: `Sorry — ${message} You can still browse packages from the Catering Services page.`,
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className="fixed bottom-24 right-4 z-[60] flex h-[min(560px,75vh)] w-[min(94vw,390px)] flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream-card shadow-lift sm:right-6"
          >
            <div className="flex items-center justify-between border-b border-ink/10 bg-ink px-5 py-4 text-cream">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-saffron-500 text-ink">
                  <Bot className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">CaterPro Assistant</p>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-cream/50">
                    Live package guidance
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="rounded-full p-2 text-cream/70 transition hover:bg-cream/10 hover:text-cream"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={cn(
                    "max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed",
                    message.role === "user"
                      ? "ml-auto rounded-br-md bg-clay-500 text-cream"
                      : "rounded-bl-md bg-cream-deep text-ink-soft",
                  )}
                >
                  {message.content}
                </div>
              ))}

              {sending ? (
                <div className="flex w-20 items-center gap-1 rounded-2xl rounded-bl-md bg-cream-deep px-4 py-3">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted"
                      style={{ animationDelay: `${dot * 120}ms` }}
                    />
                  ))}
                </div>
              ) : null}

              {messages.length <= 1 ? (
                <div className="space-y-2 pt-2">
                  {starters.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => void send(starter)}
                      className="block w-full rounded-xl border border-ink/10 bg-cream px-3 py-2 text-left text-xs font-medium text-ink-soft transition hover:border-clay-500/40 hover:text-clay-600"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {notice ? (
              <p className="border-t border-ink/10 bg-saffron-100/60 px-4 py-2 text-[10px] text-saffron-600">
                {notice}
              </p>
            ) : null}

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void send(input);
              }}
              className="flex items-center gap-2 border-t border-ink/10 bg-cream px-3 py-3"
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Describe your event…"
                aria-label="Message the CaterPro assistant"
                className="flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-ink-muted/60"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-cream transition disabled:opacity-40"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="fixed bottom-6 right-4 z-[60] flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-semibold text-cream shadow-lift transition hover:bg-clay-600 sm:right-6"
        aria-label="Open CaterPro AI assistant"
      >
        <Sparkles className="h-4 w-4 text-saffron-500" />
        <span className="hidden sm:inline">Ask CaterPro</span>
      </button>
    </>
  );
}
