import { useState } from "react";
import { API_BASE_URL } from "../config";
import { playClickBeep } from "../utils/soundFx";

const CHAT_URL = `${API_BASE_URL}/api/chat`;
const FALLBACK_REPLY =
  "Hmm, I couldn't reach my legal brain just now — try the Audit page for a full law-grounded risk report instead!";

const INITIAL_MESSAGES = [
  { sender: "PAWESOME", text: "Welcome to RentShield! Paste or upload your lease PDF." },
  { sender: "LegalBot", text: "Tip: Karnataka has NO statutory deposit cap — watch out for missing return timelines." },
];

export default function ChatExe() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || typing) return;
    playClickBeep();
    setMessages((prev) => [...prev, { sender: "You", text: trimmed }]);
    setInput("");
    setTyping(true);

    try {
      const res = await fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, jurisdiction: "karnataka" }),
      });
      if (!res.ok) throw new Error("Chat request failed");
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { sender: "LegalBot", text: data.reply || FALLBACK_REPLY },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: "LegalBot", text: FALLBACK_REPLY },
      ]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 w-72">
      <div className="chrome-border overflow-hidden rounded-xl bg-white/95 backdrop-blur-md shadow-lg">
        <button
          type="button"
          onClick={() => {
            playClickBeep();
            setOpen((p) => !p);
          }}
          className="flex w-full items-center justify-between bg-slate-900 px-3 py-2 text-left"
        >
          <span className="font-pixel text-xs font-semibold text-emerald-400">Chat.exe</span>
          <span className="font-pixel text-xs text-slate-400">
            {open ? "▼" : "▲"}
          </span>
        </button>

        {open && (
          <div className="p-2.5 space-y-2">
            <div className="max-h-44 space-y-1.5 overflow-y-auto text-xs">
              {messages.map((m, i) => (
                <div key={i} className="rounded bg-slate-100 p-1.5 text-slate-800">
                  <span className="font-pixel font-semibold text-indigo-700">
                    {m.sender}:{" "}
                  </span>
                  <span>{m.text}</span>
                </div>
              ))}
              {typing && (
                <div className="rounded bg-slate-100 p-1.5 text-xs italic text-slate-500">
                  LegalBot is typing...
                </div>
              )}
            </div>
            <form onSubmit={send} className="flex gap-1">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask LegalBot..."
                className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={typing}
                className="rounded bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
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
