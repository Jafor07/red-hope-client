"use client";

import { useEffect, useRef, useState } from "react";
import { FiMessageCircle, FiSend, FiX } from "react-icons/fi";

const STARTER_MESSAGES = [
  "Who can donate blood?",
  "How should I prepare before donating?",
  "What should I do after donation?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I can answer general questions about blood donation eligibility, preparation, the donation process and aftercare.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const messagesRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 50);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    const container = messagesRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [messages, busy]);

  async function sendMessage(text = input) {
    const content = text.trim();
    if (!content || busy) return;

    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setBusy(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "The assistant is unavailable. Try again.");

      setMessages((current) => [...current, { role: "assistant", content: body.reply || "I could not answer that. Please try again." }]);
    } catch (requestError) {
      setError(requestError?.message || "The assistant is unavailable. Try again.");
      setMessages((current) => [...current, { role: "assistant", content: requestError?.message || "The assistant is unavailable. Try again." }]);
    } finally {
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    sendMessage();
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open blood donation assistant"
          className="fixed bottom-5 right-4 z-50 flex h-14 items-center gap-2 rounded-full bg-primary px-4 text-sm font-bold text-white shadow-xl transition hover:bg-[#96102A] sm:right-6"
        >
          <FiMessageCircle className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">Ask Assistant</span>
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-labelledby="chat-assistant-title"
          className="fixed inset-x-3 bottom-3 z-[60] flex h-[min(620px,calc(100vh-24px))] max-h-[calc(100vh-24px)] flex-col overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[560px] sm:w-[390px]"
        >
          <header className="flex items-center justify-between border-b border-base-300 bg-secondary px-4 py-3 text-white">
            <div>
              <p id="chat-assistant-title" className="font-display text-sm font-bold">RoktoSetu Assistant</p>
              <p className="mt-0.5 text-[11px] text-white/65">Blood donation general guidance</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="btn btn-ghost btn-sm btn-circle text-white hover:bg-white/10">
              <FiX aria-hidden="true" />
            </button>
          </header>

          <div ref={messagesRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] whitespace-pre-wrap rounded-box px-3 py-2.5 text-sm leading-6 ${message.role === "user" ? "bg-primary text-white" : "bg-base-200 text-secondary"}`}>
                  {message.content}
                </div>
              </div>
            ))}
            {busy && <div className="flex justify-start"><div className="rounded-box bg-base-200 px-3 py-2.5"><span className="loading loading-dots loading-sm text-primary" aria-label="Assistant is typing" /></div></div>}
          </div>

          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 px-4 pb-3">
              {STARTER_MESSAGES.map((starter) => <button type="button" key={starter} disabled={busy} onClick={() => sendMessage(starter)} className="btn btn-outline btn-xs h-auto whitespace-normal px-2 py-1 text-left">{starter}</button>)}
            </div>
          )}

          {error && <p role="alert" className="border-t border-error/20 bg-error/5 px-4 py-2 text-xs text-error">{error}</p>}

          <div className="border-t border-base-300 bg-base-100 px-3 py-3">
            <p className="mb-2 text-[11px] leading-4 text-base-content/45">Do not share private medical or personal details. For personal advice, consult a healthcare professional.</p>
            <form onSubmit={submit} className="flex gap-2">
              <label className="sr-only" htmlFor="chat-message">Ask a blood donation question</label>
              <input ref={inputRef} id="chat-message" value={input} onChange={(event) => setInput(event.target.value)} maxLength={1000} disabled={busy} placeholder="Ask about blood donation..." className="input input-bordered min-w-0 flex-1" />
              <button type="submit" disabled={busy || !input.trim()} aria-label="Send message" className="btn btn-primary btn-square"><FiSend aria-hidden="true" /></button>
            </form>
          </div>
        </section>
      )}
    </>
  );
}
