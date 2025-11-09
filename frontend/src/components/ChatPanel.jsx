import React, { useState } from "react";
import { graphql } from "../lib/api";
import { gql } from "graphql-request";

const ASK = gql`
  query AskAI($prompt: String!) {
    askAI(prompt: $prompt)
  }
`;

export default function ChatPanel() {
  const [open, setOpen] = useState(true);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);

  async function handleSend(e) {
    e?.preventDefault();
    if (!prompt.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text: prompt }]);
    try {
      const res = await graphql(ASK, { prompt });
      const reply = res.askAI;
      setMessages((prev) => [...prev, { role: "ai", text: reply }]);
      setPrompt("");
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Error: " + String(err) },
      ]);
    }
  }

  return (
    <div style={{ position: "fixed", right: 20, bottom: 100, width: 360 }}>
      <div className="bg-white/90 rounded-lg shadow-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="font-semibold">AI Insights</div>
          <button
            onClick={() => setOpen((o) => !o)}
            className="text-sm text-slate-600"
          >
            {open ? "Collapse" : "Open"}
          </button>
        </div>
        {open && (
          <>
            <div className="h-44 overflow-auto border p-2 rounded mb-2">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`mb-2 ${
                    m.role === "ai" ? "text-indigo-700" : "text-slate-800"
                  }`}
                >
                  <strong>{m.role === "ai" ? "AI" : "You"}:</strong> {m.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleSend} className="flex gap-2">
              <input
                className="flex-1 p-2 border rounded"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask about your metrics..."
              />
              <button className="px-3 py-2 bg-indigo-600 text-white rounded">
                Ask
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
