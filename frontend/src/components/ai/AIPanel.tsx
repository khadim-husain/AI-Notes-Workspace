"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, X, Send, Loader2, FileText, CheckSquare, Lightbulb,
  MessageSquare, Copy, Check, Zap, RefreshCw, PenTool
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAIStore } from "@/store/ai.store";
import { aiService } from "@/services/ai.service";
import { useNotesStore } from "@/store/notes.store";
import { useTypingAnimation } from "@/hooks";
import { generateId, cn } from "@/lib/utils";
import type { Note, AIMessage } from "@/types";

function TypingMessage({ content, onDone }: { content: string; onDone?: () => void }) {
  const { displayed, isDone } = useTypingAnimation(content, 12, true);
  useEffect(() => { if (isDone && onDone) onDone(); }, [isDone, onDone]);
  return (
    <span className="whitespace-pre-wrap leading-relaxed">
      {displayed}
      {!isDone && <span className="inline-block w-0.5 h-4 bg-primary ml-0.5 animate-pulse" />}
    </span>
  );
}

function AIFeatureButton({ icon: Icon, label, onClick, loading, desc }: {
  icon: React.ElementType; label: string; onClick: () => void; loading?: boolean; desc: string;
}) {
  return (
    <button onClick={onClick} disabled={loading}
      className="w-full flex items-center gap-3 p-3 rounded-xl border border-border/60 hover:border-primary/40 hover:bg-accent/30 transition-all group text-left disabled:opacity-50">
      <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shrink-0 group-hover:shadow-glow transition-shadow">
        {loading ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" /> : <Icon className="w-3.5 h-3.5 text-white" />}
      </div>
      <div>
        <p className="text-xs font-semibold">{label}</p>
        <p className="text-[10px] text-muted-foreground">{desc}</p>
      </div>
    </button>
  );
}

export function AIPanel({ note }: { note: Note }) {
  const { messages, addMessage, clearMessages, setChatOpen, isProcessing, setProcessing, usage, fetchUsage, incrementUsage } = useAIStore();
  const { updateNote } = useNotesStore();
  const [input, setInput] = useState("");
  const [activeTab, setActiveTab] = useState<"chat" | "tools">("tools");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastMsgAnimated, setLastMsgAnimated] = useState<string | null>(null);
  const [promptSuggestions, setPromptSuggestions] = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    aiService.getPromptSuggestions().then(res => {
      setPromptSuggestions(res.data);
    });
    fetchUsage();
  }, [fetchUsage]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const copyText = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const runSummary = async () => {
    if (note.content.length < 20) {
      toast.warning("Note content is too short to summarize");
      return;
    }
    setProcessing(true, "summary");
    try {
      const res = await aiService.generateSummary({ noteId: note.id, content: note.content, feature: "summary" });
      const summary = res.data.result as string;
      updateNote(note.id, { aiSummary: summary });
      const msg: AIMessage = { id: generateId(), role: "assistant", content: `**Summary:**\n\n${summary}`, createdAt: new Date().toISOString() };
      addMessage(msg);
      setLastMsgAnimated(msg.id);
      incrementUsage(res.data.tokensUsed);
      setActiveTab("chat");
    } finally { setProcessing(false); }
  };

  const runActionItems = async () => {
    if (note.content.length < 20) {
      toast.warning("Note content is too short to extract action items");
      return;
    }
    setProcessing(true, "action-items");
    try {
      const res = await aiService.extractActionItems({ noteId: note.id, content: note.content, feature: "action-items" });
      const items = res.data.result as string[];
      updateNote(note.id, { aiActionItems: items });
      const content = `**Action Items:**\n\n${items.map((i, idx) => `${idx + 1}. ${i}`).join("\n")}`;
      const msg: AIMessage = { id: generateId(), role: "assistant", content, createdAt: new Date().toISOString() };
      addMessage(msg);
      setLastMsgAnimated(msg.id);
      incrementUsage(res.data.tokensUsed);
      setActiveTab("chat");
    } finally { setProcessing(false); }
  };

  const runSuggestTitle = async () => {
    setProcessing(true, "title");
    try {
      const res = await aiService.suggestTitle({ noteId: note.id, content: note.content, feature: "title" });
      const title = res.data.result as string;
      const msg: AIMessage = { id: generateId(), role: "assistant", content: `**Suggested Title:**\n\n"${title}"`, createdAt: new Date().toISOString() };
      addMessage(msg);
      setLastMsgAnimated(msg.id);
      fetchUsage();
      setActiveTab("chat");
    } finally { setProcessing(false); }
  };

  const runGenerateDraft = async () => {
    if (!input.trim()) {
      setActiveTab("chat");
      setInput("Write a note about...");
      return;
    }
    setProcessing(true, "chat");
    try {
      const res = await aiService.generateNote(input);
      const { title, content } = res.data;
      updateNote(note.id, { title, content });
      const msg: AIMessage = { id: generateId(), role: "assistant", content: `I've drafted a note for you about "${title}".\n\nYou can see it in the editor now!`, createdAt: new Date().toISOString() };
      addMessage(msg);
      setLastMsgAnimated(msg.id);
      setInput("");
      fetchUsage();
    } catch {
      toast.error("Failed to generate draft");
    } finally { setProcessing(false); }
  };

  const sendMessage = async () => {
    if (!input.trim() || isProcessing) return;
    const userMsg: AIMessage = { id: generateId(), role: "user", content: input.trim(), createdAt: new Date().toISOString() };
    addMessage(userMsg);
    setInput("");
    setProcessing(true, "chat");
    try {
      const res = await aiService.chat([...messages, userMsg], note.id);
      addMessage(res.data);
      setLastMsgAnimated(res.data.id);
      incrementUsage(200);
    } finally { setProcessing(false); }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl gradient-primary flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold">AI Assistant</p>
            <p className="text-[10px] text-muted-foreground">Powered by Peblo AI</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && activeTab === "chat" && (
            <Button variant="ghost" size="icon-sm" onClick={clearMessages} title="Clear chat">
              <RefreshCw className="w-3.5 h-3.5" />
            </Button>
          )}
          <Button variant="ghost" size="icon-sm" onClick={() => setChatOpen(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        {(["tools", "chat"] as const).map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={cn("flex-1 py-2 text-xs font-medium transition-colors capitalize",
              activeTab === tab ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground")}>
            {tab === "tools" ? "AI Tools" : `Chat ${messages.length > 0 ? `(${messages.length})` : ""}`}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === "tools" ? (
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-3">
            {note.content.length < 5 && (
              <div className="bg-primary/5 rounded-xl p-3 border border-primary/10 mb-4">
                <p className="text-[11px] font-medium text-primary mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3" /> Get Started
                </p>
                <p className="text-[10px] text-muted-foreground leading-relaxed">
                  This note is empty! Try <strong>Draft with AI</strong> below to generate a note about any topic.
                </p>
              </div>
            )}
            <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">Quick Actions</p>
            <AIFeatureButton icon={FileText} label="Summarize Note" desc="Generate a concise summary" onClick={runSummary} loading={isProcessing} />
            <AIFeatureButton icon={CheckSquare} label="Extract Action Items" desc="Find tasks and to-dos" onClick={runActionItems} loading={isProcessing} />
            <AIFeatureButton icon={Lightbulb} label="Suggest Better Title" desc="AI-generated title options" onClick={runSuggestTitle} loading={isProcessing} />
            <AIFeatureButton icon={PenTool} label="Draft with AI" desc="Generate a full note from a prompt" onClick={runGenerateDraft} loading={isProcessing} />
            <div className="pt-2">
              <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-2">Prompt Suggestions</p>
              <div className="space-y-1.5">
                {promptSuggestions.slice(0, 5).map((prompt) => (
                  <button key={prompt} onClick={() => { setInput(prompt); setActiveTab("chat"); }}
                    className="w-full text-left text-xs text-muted-foreground px-3 py-2 rounded-lg border border-border/60 hover:border-primary/40 hover:bg-accent/30 transition-all">
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Usage Indicator */}
            <div className="pt-4 border-t border-border/40">
              <div className="bg-muted/30 rounded-xl p-3 border border-border/40">
                <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-2">
                  <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-violet-500" /> AI Usage</span>
                  <span>{usage.requestsThisMonth} / 100</span>
                </div>
                <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full gradient-primary transition-all duration-500" 
                    style={{ width: `${Math.min(100, (usage.requestsThisMonth / 100) * 100)}%` }} 
                  />
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      ) : (
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <Sparkles className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-xs text-muted-foreground">Ask me anything about this note</p>
              </div>
            ) : (
              messages.map((msg) => (
                <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className={cn("flex gap-2", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
                  <div className={cn("w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold mt-0.5",
                    msg.role === "user" ? "bg-primary text-primary-foreground" : "gradient-primary text-white")}>
                    {msg.role === "user" ? "U" : <Sparkles className="w-3 h-3" />}
                  </div>
                  <div className={cn("max-w-[85%] group", msg.role === "user" ? "items-end" : "items-start")}>
                    <div className={cn("rounded-2xl px-3 py-2.5 text-xs leading-relaxed",
                      msg.role === "user" ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-muted rounded-tl-sm")}>
                      {msg.role === "assistant" && msg.id === lastMsgAnimated
                        ? <TypingMessage content={msg.content} />
                        : <span className="whitespace-pre-wrap">{msg.content}</span>}
                    </div>
                    {msg.role === "assistant" && (
                      <button onClick={() => copyText(msg.id, msg.content)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity mt-1 p-1 rounded hover:bg-accent text-muted-foreground">
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      </button>
                    )}
                  </div>
                </motion.div>
              ))
            )}
            {isProcessing && (
              <div className="flex gap-2">
                <div className="w-6 h-6 rounded-full gradient-primary flex items-center justify-center shrink-0">
                  <Sparkles className="w-3 h-3 text-white animate-pulse" />
                </div>
                <div className="bg-muted rounded-2xl rounded-tl-sm px-3 py-2.5">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40"
                        animate={{ y: [0, -4, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>
      )}

      {/* Chat input */}
      {activeTab === "chat" && (
        <div className="p-3 border-t border-border">
          <div className="flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }}}
              placeholder="Ask anything about this note…"
              className="flex-1 text-xs bg-muted/50 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-ring border border-border/60 placeholder:text-muted-foreground/50 resize-none" />
            <Button size="icon-sm" onClick={sendMessage} disabled={!input.trim() || isProcessing}
              className="gradient-primary text-white shrink-0 h-9 w-9 rounded-xl shadow-glow">
              {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground/50 mt-2 text-center">AI responses are generated and may not be accurate</p>
        </div>
      )}
    </div>
  );
}
