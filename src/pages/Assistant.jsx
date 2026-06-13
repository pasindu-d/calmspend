const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import ReactMarkdown from 'react-markdown';
import AppLayout from '@/components/layout/AppLayout';

const SUGGESTIONS = [
  'How much did I spend this month?',
  'What is my biggest expense category?',
  'Can I save more this month?',
  'Show my spending trend',
];

export default function Assistant() {
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    initConversation();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const initConversation = async () => {
    const conv = await db.agents.createConversation({
      agent_name: 'finance_assistant',
      metadata: { name: 'Finance Chat' },
    });
    setConversation(conv);
    const unsub = db.agents.subscribeToConversation(conv.id, (data) => {
      setMessages(data.messages || []);
    });
    return unsub;
  };

  const handleSend = async (text) => {
    const msg = text || input.trim();
    if (!msg || !conversation || sending) return;
    setInput('');
    setSending(true);
    await db.agents.addMessage(conversation, { role: 'user', content: msg });
    setSending(false);
  };

  const handleNew = async () => {
    setMessages([]);
    setConversation(null);
    await initConversation();
  };

  const visibleMessages = messages.filter(m => m.role === 'user' || m.role === 'assistant');

  return (
    <AppLayout>
      <div className="h-screen flex flex-col bg-background">
        {/* Header */}
        <div className="px-4 pt-12 pb-3 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-primary to-teal-600 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-4.5 h-4.5 text-white w-4 h-4" />
            </div>
            <div>
              <h1 className="text-base font-heading font-bold text-foreground">AI Assistant</h1>
              <p className="text-xs text-muted-foreground">Ask anything about your finances</p>
            </div>
          </div>
          <button onClick={handleNew} className="w-8 h-8 bg-muted rounded-xl flex items-center justify-center">
            <Plus className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4">
          {visibleMessages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center h-full gap-6 py-8"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-accent rounded-3xl flex items-center justify-center">
                <span className="text-4xl">🤖</span>
              </div>
              <div className="text-center">
                <h2 className="text-base font-semibold text-foreground">CalmSpend AI</h2>
                <p className="text-sm text-muted-foreground mt-1">Your personal finance assistant</p>
              </div>
              <div className="w-full space-y-2">
                <p className="text-xs text-muted-foreground text-center mb-2">Try asking:</p>
                {SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => handleSend(s)}
                    className="w-full text-left bg-card border border-border rounded-2xl px-4 py-3 text-sm text-foreground hover:border-primary/50 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          <AnimatePresence>
            {visibleMessages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} gap-2`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-primary to-teal-600 flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-xs text-white">AI</span>
                  </div>
                )}
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-br-md'
                    : 'bg-card border border-border text-foreground rounded-bl-md'
                }`}>
                  {msg.role === 'assistant' ? (
                    <ReactMarkdown className="prose prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 prose-p:my-1">
                      {msg.content}
                    </ReactMarkdown>
                  ) : (
                    <p>{msg.content}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {sending && (
            <div className="flex justify-start gap-2">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-primary to-teal-600 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-xs text-white">AI</span>
              </div>
              <div className="bg-card border border-border rounded-2xl rounded-bl-md px-4 py-3">
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <motion.div
                      key={i}
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                      className="w-1.5 h-1.5 rounded-full bg-primary"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-4 pb-6 pt-3 flex-shrink-0 border-t border-border bg-background">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
              placeholder="Ask about your spending..."
              className="flex-1 h-12 rounded-2xl border-border"
            />
            <Button
              onClick={() => handleSend()}
              disabled={!input.trim() || sending || !conversation}
              className="w-12 h-12 rounded-2xl p-0 flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}