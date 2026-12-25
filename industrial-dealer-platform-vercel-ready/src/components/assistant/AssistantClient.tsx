"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bot,
  FileSpreadsheet,
  Send,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { AssistantResponse } from "@/lib/ai-assistant";

interface MessageItem {
  id: string;
  role: "user" | "assistant";
  text: string;
  meta?: AssistantResponse;
}

const SAMPLE_PROMPTS = [
  "Which BT40 hydraulic chuck is approved for the spindle?",
  "Find AlTiN end mill for Inconel and trochoidal milling",
  "Give me the best contract price discount on ER32 collets",
  "Approve compatibility for my custom HSK-A100 fixture",
];

export function AssistantClient() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Ask me about CNC machines, cutting tools, tool holders, SKUs, specifications, or approved compatibility. I cite verified catalogue records only and recommend an RFQ whenever data is missing.",
    },
  ]);

  const submitQuestion = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: trimmed },
    ]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      const data = (await res.json()) as AssistantResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Assistant request failed.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: data.answer,
          meta: data,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: err instanceof Error ? err.message : "Unable to answer query.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sample Prompts */}
      <div className="flex flex-wrap gap-2">
        {SAMPLE_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => void submitQuestion(prompt)}
            className="rounded-full border border-slate-700 bg-slate-900/90 px-3.5 py-1.5 text-xs text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200 cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Surface */}
      <div className="surface-metallic flex min-h-[440px] flex-col rounded-2xl">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl p-4 text-xs leading-relaxed ${
                msg.role === "user"
                  ? "ml-auto max-w-2xl border border-cyan-500/40 bg-cyan-500/15 text-white"
                  : "max-w-3xl border border-slate-800 bg-slate-950/90 text-slate-200"
              }`}
            >
              <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] tracking-wider uppercase text-cyan-400">
                {msg.role === "assistant" && <Bot className="h-3.5 w-3.5" />}
                {msg.role === "user" ? "Customer Query" : "Grounded Industrial Assistant"}
              </div>
              <p className="whitespace-pre-line">{msg.text}</p>

              {/* Missing Info / Guardrail Notices */}
              {msg.meta && msg.meta.missingInformationNotices.length > 0 && (
                <div className="mt-3 space-y-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-[11px] text-amber-200">
                  {msg.meta.missingInformationNotices.map((notice, idx) => (
                    <p key={idx} className="flex items-start gap-1.5">
                      <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{notice}</span>
                    </p>
                  ))}
                </div>
              )}

              {/* Citations */}
              {msg.meta && msg.meta.citations.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {msg.meta.citations.map((cit, idx) => (
                    <Link
                      key={`${cit.sku}-${idx}`}
                      href={`/products/${cit.slug}`}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[10px] text-cyan-300 hover:border-cyan-400"
                    >
                      <ShieldCheck className="h-3 w-3 text-emerald-400" />
                      {cit.sku} · {cit.datasheetCode}
                    </Link>
                  ))}
                </div>
              )}

              {/* RFQ Suggestion */}
              {msg.meta?.suggestRfq && (
                <div className="mt-3">
                  <Link
                    href="/portal"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/45 bg-blue-600/20 px-3 py-1.5 text-[11px] font-semibold text-blue-200 hover:bg-blue-600/30"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    Open Customer Portal to Submit RFQ →
                  </Link>
                </div>
              )}
            </div>
          ))}
          {loading && (
            <p className="text-xs text-slate-400">
              Retrieving verified catalogue & compatibility records...
            </p>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitQuestion(input);
          }}
          className="flex items-center gap-2 border-t border-slate-800 p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about SKUs, tapers, cutting tools, or approved compatibility..."
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}
