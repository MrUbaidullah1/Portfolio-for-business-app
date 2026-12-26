import React, { useState } from 'react';
import { Info, Send, Sparkles } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { useData } from '../context/DataContext';
import { askBusinessAssistant } from '../services/assistant';
import type { AssistantMessage } from '../types';
import { formatDate, generateId } from '../utils/format';

const QUICK_PROMPTS = [
  'Summarize my business performance',
  'Which products need restocking?',
  'Explain my expense breakdown',
  'List overdue or open invoices',
  'Show my top-selling products',
];

export function AssistantPage() {
  const { data } = useData();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        `Hello! I can summarize live revenue, expenses, low-stock priorities, open invoices, and top-selling items for ${data.settings.businessName}.\n\n` +
        'When deployed on a full-stack host with GEMINI_API_KEY configured on the server, questions are answered via the secure /api/assistant proxy. On static hosts like GitHub Pages, BizFlow automatically switches to clearly labelled Local Demo Analysis computed directly from your current browser records.',
      source: 'local-demo',
      timestamp: new Date().toISOString(),
    },
  ]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: AssistantMessage = {
      id: generateId('msg'),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const reply = await askBusinessAssistant(trimmed, data);
      setMessages((prev) => [
        ...prev,
        {
          id: generateId('msg'),
          role: 'assistant',
          content: reply.text,
          source: reply.source,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Business assistant"
        description="Ask plain-English questions about your live sales, expenses, inventory, and open invoices."
      />

      <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-sky-600 dark:text-sky-400" />
        <span>
          No API keys are ever bundled into frontend code. Responses are grounded strictly in your
          recorded business figures and never generate speculative financial forecasts.
        </span>
      </div>

      {/* Quick Prompts */}
      <div className="mb-4 flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => void sendQuestion(prompt)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition-colors disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Conversation Card */}
      <div className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="flex-1 space-y-4 p-5 max-h-[55vh] overflow-y-auto">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <Sparkles className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                    <span>
                      {msg.source === 'gemini'
                        ? 'Live AI Response (Server Proxy)'
                        : 'Local Demo Analysis (No Backend Required)'}
                    </span>
                  </div>
                )}
                {msg.content}
              </div>
              <span className="mt-1 text-[11px] text-slate-400 tabular-nums">
                {formatDate(msg.timestamp, { includeTime: true })}
              </span>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Sparkles className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              Analyzing your business records...
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-slate-200 dark:border-slate-800 p-4"
        >
          <input
            type="text"
            value={input}
            maxLength={600}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about revenue, expenses, low stock, or open invoices..."
            aria-label="Ask business assistant"
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-sky-700 disabled:opacity-50 transition-colors shrink-0"
          >
            <Send className="h-4 w-4" />
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}
