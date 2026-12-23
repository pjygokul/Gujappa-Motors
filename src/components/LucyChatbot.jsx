import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Sparkles,
  Send,
  X,
  MessageCircle,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { askLucy, LUCY_QUICK_PROMPTS } from '../data/lucyKnowledge';
import { CONTACT_CONFIG, buildLucyWhatsAppUrl } from '../data/contact';

/** Minimal safe markdown formatter for **bold**, *italic* and newlines inside chat bubbles. */
function FormattedText({ text }) {
  const lines = text.split('\n');
  const renderInline = (str) => {
    const tokens = str.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return tokens.map((token, idx) => {
      if (token.startsWith('**') && token.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold text-inherit">
            {token.slice(2, -2)}
          </strong>
        );
      }
      if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
        return (
          <em key={idx} className="italic opacity-85">
            {token.slice(1, -1)}
          </em>
        );
      }
      return <React.Fragment key={idx}>{token}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />;
        return (
          <p key={i} className="leading-relaxed">
            {renderInline(line)}
          </p>
        );
      })}
    </div>
  );
}

const WELCOME_MESSAGE = {
  id: 'welcome',
  sender: 'lucy',
  type: 'info',
  text:
    `Hi! I’m **Lucy**, GUJAPPA’s website assistant.\n\n` +
    `I answer questions using **GUJAPPA’s verified business data** (services, 4 divisions, hours, brands, location & 3D Virtual Workshop). If I don’t know something, I’ll forward you directly to our team on WhatsApp (**${CONTACT_CONFIG.lucyWhatsAppDisplay}**).`,
  links: [{ label: '3D Virtual Workshop', to: '/virtual-workshop' }],
};

export function LucyChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, open]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 180);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const sendMessage = (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query || typing) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    window.setTimeout(() => {
      const reply = askLucy(query);
      setMessages((prev) => [
        ...prev,
        {
          id: `l-${Date.now()}`,
          sender: 'lucy',
          ...reply,
        },
      ]);
      setTyping(false);
    }, 420);
  };

  const resetChat = () => {
    setMessages([WELCOME_MESSAGE]);
    setInput('');
    setTyping(false);
  };

  return (
    <>
      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Lucy AI Assistant"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-20 right-3 z-[900] flex h-[min(560px,calc(100vh-110px))] w-[min(372px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-gujappa-border bg-white shadow-2xl sm:bottom-24 sm:right-6"
          >
            {/* Header */}
            <div className="bg-automotive-grid flex shrink-0 items-center justify-between gap-3 bg-gujappa-navy px-4 py-3.5 text-white">
              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gujappa-orange text-white shadow-md">
                  <Sparkles className="h-5 w-5" />
                  <span
                    className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-gujappa-navy bg-emerald-400"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h2 className="font-heading text-sm font-bold leading-tight text-white">
                    Lucy
                  </h2>
                  <p className="text-[11px] text-slate-300">
                    GUJAPPA Assistant &middot; Verified Info Only
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={resetChat}
                  title="Restart conversation"
                  aria-label="Restart conversation"
                  className="flex h-8 w-8 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-white/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Lucy chat"
                  className="flex h-8 w-8 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-gujappa-orange"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-gujappa-silver/50 p-4">
              {messages.map((msg) =>
                msg.sender === 'user' ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-gujappa-navy px-3.5 py-2.5 text-xs leading-relaxed text-white shadow-sm">
                      {msg.text}
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex justify-start">
                    <div
                      className={`max-w-[90%] rounded-2xl rounded-bl-sm border px-3.5 py-2.5 text-xs shadow-sm ${
                        msg.type === 'fallback'
                          ? 'border-gujappa-orange/40 bg-gujappa-orange-soft text-gujappa-navy'
                          : 'border-gujappa-border bg-white text-gujappa-text'
                      }`}
                    >
                      <FormattedText text={msg.text} />

                      {/* Escalation WhatsApp CTA when outside knowledge base */}
                      {msg.whatsappUrl && (
                        <a
                          href={msg.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gujappa-orange px-3 py-2.5 font-heading text-[10.5px] font-bold uppercase tracking-[0.08em] text-white shadow-sm transition-colors hover:bg-gujappa-orange-hover"
                        >
                          <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{msg.whatsappLabel}</span>
                        </a>
                      )}

                      {/* Helpful internal / map links */}
                      {(msg.links?.length > 0 || msg.externalLink) && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-gujappa-border/70 pt-2.5">
                          {msg.links?.map((link) => (
                            <Link
                              key={link.to}
                              to={link.to}
                              onClick={() => setOpen(false)}
                              className="rounded-md border border-gujappa-navy/20 bg-gujappa-silver px-2.5 py-1 font-heading text-[10px] font-semibold text-gujappa-navy transition-colors hover:border-gujappa-orange hover:bg-white hover:text-gujappa-orange"
                            >
                              {link.label} →
                            </Link>
                          ))}
                          {msg.externalLink && (
                            <a
                              href={msg.externalLink.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md border border-gujappa-navy/20 bg-gujappa-silver px-2.5 py-1 font-heading text-[10px] font-semibold text-gujappa-navy transition-colors hover:border-gujappa-orange hover:bg-white hover:text-gujappa-orange"
                            >
                              <span>{msg.externalLink.label}</span>
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}

              {typing && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-gujappa-border bg-white px-4 py-3 shadow-sm">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gujappa-orange" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gujappa-orange [animation-delay:0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gujappa-orange [animation-delay:0.3s]" />
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex shrink-0 gap-1.5 overflow-x-auto border-t border-gujappa-border bg-white px-3 py-2">
              {LUCY_QUICK_PROMPTS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => sendMessage(chip.query)}
                  className="shrink-0 rounded-full border border-gujappa-border bg-gujappa-silver px-3 py-1 font-heading text-[10px] font-semibold text-gujappa-navy transition-colors hover:border-gujappa-orange hover:bg-gujappa-orange-soft hover:text-gujappa-orange"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex shrink-0 items-center gap-2 border-t border-gujappa-border bg-white p-3"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Lucy about GUJAPPA..."
                className="flex-1 rounded-lg border border-gujappa-border bg-gujappa-silver/50 px-3.5 py-2.5 text-xs text-gujappa-text placeholder:text-gujappa-muted focus:border-gujappa-orange focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gujappa-orange text-white shadow-sm transition-colors hover:bg-gujappa-orange-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            {/* Footer Transparency Bar */}
            <div className="flex shrink-0 items-center justify-between border-t border-gujappa-border bg-gujappa-silver/70 px-3.5 py-2 text-[10px] text-gujappa-muted">
              <span>Trained on GUJAPPA data only</span>
              <a
                href={buildLucyWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-gujappa-navy hover:text-gujappa-orange"
              >
                <MessageCircle className="h-3 w-3 text-gujappa-orange" />
                <span>{CONTACT_CONFIG.lucyWhatsAppDisplay}</span>
              </a>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Bottom-Right Floating Launcher Button (replaces old WhatsApp button) */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Lucy assistant' : 'Ask Lucy AI Assistant'}
        aria-expanded={open}
        className={`group fixed bottom-5 right-5 z-[900] inline-flex items-center gap-2.5 rounded-full px-4 py-3.5 text-white shadow-cta transition-all duration-300 ease-editorial hover:-translate-y-1 sm:bottom-6 sm:right-6 ${
          open
            ? 'bg-gujappa-navy hover:bg-gujappa-navy-deep'
            : 'whatsapp-pulse bg-gujappa-orange hover:bg-gujappa-orange-hover'
        }`}
      >
        {open ? (
          <X className="h-5 w-5 shrink-0" strokeWidth={2.3} />
        ) : (
          <span className="relative flex h-5 w-5 items-center justify-center">
            <Sparkles className="h-5 w-5 shrink-0" strokeWidth={2.2} />
            <span
              className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-white bg-emerald-400"
              aria-hidden="true"
            />
          </span>
        )}
        <span className="font-heading text-[11px] font-bold uppercase tracking-[0.12em]">
          {open ? 'Close' : 'Ask Lucy'}
        </span>
      </button>
    </>
  );
}
