import { useState } from "react";
import { playClickBeep } from "../utils/soundFx";

const INITIAL_MESSAGES = [
  { sender: "PAWESOME", text: "Welcome to RentShield! Paste or upload your lease PDF." },
  { sender: "LegalBot", text: "Tip: Karnataka has NO statutory deposit cap — watch out for missing return timelines." },
];

export default function ChatExe() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");

  const send = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    playClickBeep();
    const userMsg = { sender: "You", text: input.trim() };
    const botReply = {
      sender: "LegalBot",
      text: "Check /methodology for Karnataka Rent Act, 1999 Section 27 eviction grounds & scoring!",
    };
    setMessages((prev) => [...prev, userMsg, botReply]);
    setInput("");
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 w-64">
      <div className="chrome-border overflow-hidden rounded-xl bg-[#0a0a16]/95 backdrop-blur-md">
        <button
          type="button"
          onClick={() => {
            playClickBeep();
            setOpen((p) => !p);
          }}
          className="flex w-full items-center justify-between bg-slate-900 px-3 py-2 text-left"
        >
          <span className="font-pixel text-sm text-[#c6ff00]">Chat.exe</span>
          <span className="font-pixel text-xs text-slate-400">
            {open ? "▼" : "▲"}
          </span>
        </button>

        {open && (
          <div className="p-2.5 space-y-2">
            <div className="max-h-36 space-y-1.5 overflow-y-auto text-xs">
              {messages.map((m, i) => (
                <div key={i} className="rounded bg-slate-900/90 p-1.5">
                  <span className="font-pixel text-[var(--theme-accent)]">
                    {m.sender}:{" "}
                  </span>
                  <span className="text-slate-300">{m.text}</span>
                </div>
              ))}
            </div>
            <form onSubmit={send} className="flex gap-1">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask LegalBot..."
                className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded bg-[var(--theme-accent)] px-2 py-1 text-xs font-semibold text-black"
              >
                Send
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
