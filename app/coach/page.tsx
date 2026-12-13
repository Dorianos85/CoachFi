"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Mic, MicOff, Send, Sparkles, Volume2, Zap } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { SectionHeader } from "@/components/SectionHeader";
import { VoiceButton } from "@/components/VoiceButton";
import { MilaAvatar } from "@/components/MilaAvatar";
import { Button } from "@/components/ui/button";
import { useConsent } from "@/context/ConsentContext";
import { useVoice } from "@/context/VoiceContext";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedContent } from "@/lib/localizedContent";
import { localeSpeechLang } from "@/lib/i18n";
import { useSpeechInput } from "@/hooks/useSpeechInput";
import { beginAgentConversation, endAgentConversation } from "@/lib/signInGate";
import { missionExercise, practice, readCoachReply, type ChatTurn } from "@/lib/mila/coachChat";
import { cn } from "@/lib/utils";
import { chatErrorMessage } from "@/lib/chat-errors";

interface ChatMessage {
  role: "coach" | "user";
  text: string;
  streaming?: boolean;
  status?: string;
  puzzle?: ReturnType<typeof missionExercise>;
  choice?: number;
}

export default function CoachPage() {
  const { locale, t } = useLanguage();
  const copy = getLocalizedContent(locale).coach;
  const ui = locale === "pl" || locale === "en" ? practice[locale] : null;
  const { hasOptionalConsent, openSettings } = useConsent();
  const aiEnabled = hasOptionalConsent("aiCoach");
  const hasVoiceConsent = hasOptionalConsent("voice");
  const voiceEnabled = useRef(false);
  useEffect(() => { voiceEnabled.current = hasOptionalConsent("voice"); }, [hasOptionalConsent]);
  const { isPlaying: voicePlaying, currentText: spokenText, speak } = useVoice();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [voiceEntry, setVoiceEntry] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const mission = useRef<ChatMessage["puzzle"]>(undefined);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const agentConversation = useRef(false);

  // API history for context (only user/assistant pairs)
  const apiHistory = useRef<ChatTurn[]>([]);
  const latestSend = useRef(sendMessage);
  useEffect(() => { latestSend.current = sendMessage; });

  const { isListening, isSupported: speechSupported, start: startListening, stop: stopListening } = useSpeechInput({
    lang: localeSpeechLang[locale],
    onResult: useCallback((text: string) => {
      setSpeechError(null);
      latestSend.current(text);
    }, []),
    onError: useCallback((msg: string) => setSpeechError(msg), []),
  });

  useEffect(() => {
    const pane = bottomRef.current?.parentElement;
    if (pane) pane.scrollTop = pane.scrollHeight;
  }, [messages, isTyping]);

  useEffect(() => {
    mission.current = missionExercise(locale, new URLSearchParams(window.location.search).get("mission"));
    setInput(mission.current?.prompt ?? "");
    const greeting = ui ? [ui.welcome] : copy.initialMessages;
    setMessages(greeting.map((text) => ({ role: "coach", text })));
    if (mission.current) inputRef.current?.scrollIntoView({ block: "center" });
  }, [locale, ui, copy]);

  useEffect(() => {
    setVoiceEntry(new URLSearchParams(window.location.search).get("voice") === "1");
  }, []);

  useEffect(() => {
    apiHistory.current = [];
    setIsTyping(false);
    setMessages((prev) => prev.map((m) => m.streaming
      ? { ...m, streaming: false, status: ui?.interrupted ?? copy.offline }
      : m));
    return () => {
      pending.current?.abort();
      pending.current = null;
    };
  }, [locale, aiEnabled, ui, copy]);

  useEffect(() => {
    return () => {
      if (agentConversation.current) endAgentConversation("coach");
    };
  }, []);

  function practiceReply(userText: string): ChatMessage {
    const quick = ui?.answers[copy.quickActions.indexOf(userText)];
    const puzzle = mission.current?.prompt === userText ? mission.current : undefined;
    return {
      role: "coach",
      status: ui ? (aiEnabled ? ui.offline + " " : "") + ui.local : copy.offline,
      text: puzzle?.question ?? quick ?? ui?.hint ?? copy.fallback,
      puzzle,
    };
  }

  async function sendMessage(raw: string) {
    const userText = raw.trim();
    if (!userText || pending.current) return;
    if (!agentConversation.current) {
      agentConversation.current = true;
      beginAgentConversation("coach");
    }
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userText }]);

    if (!aiEnabled) {
      const local = practiceReply(userText);
      setMessages((prev) => [...prev, local]);
      return;
    }

    const request = new AbortController();
    pending.current = request;
    setIsTyping(true);
    // Let the server's 45s deadline expire first, including any rate-limit checks.
    const timeout = window.setTimeout(() => request.abort(), 55_000);
    let reply = "";
    const result = await readCoachReply(userText, locale, apiHistory.current, request.signal, (text) => {
      if (pending.current !== request) return;
      reply = text;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        return [...(last?.streaming ? prev.slice(0, -1) : prev), { role: "coach", text, streaming: true }];
      });
    });
    window.clearTimeout(timeout);
    if (pending.current !== request) return;
    pending.current = null;
    setIsTyping(false);
    if (result === "configuration" || result === "unavailable") {
      setMessages((prev) => [...prev, { role: "coach", text: chatErrorMessage(result, locale) }]);
      return;
    }
    if (result === "offline") {
      const local = practiceReply(userText);
      setMessages((prev) => [...prev, local]);
      return;
    }

    const status = result === "live"
      ? (ui ? "Mila · AI" : copy.live)
      : (ui?.interrupted ?? copy.offline);
    setMessages((prev) => [...prev.slice(0, -1), { role: "coach", text: reply, status }]);
    if (result === "live") {
      // Only successful, consented pairs can be shared with the next request.
      apiHistory.current.push({ role: "user", content: userText }, { role: "assistant", content: reply });
      apiHistory.current = apiHistory.current.slice(-6);
      if (voiceEnabled.current) void speak(reply, { locale });
    }
  }

  return (
    <section aria-label={t.coach.title}>
      <SectionHeader
        eyebrow={t.coach.eyebrow}
        title={t.coach.title}
        description={t.coach.description}
        readText={messages[messages.length - 1]?.role === "coach" ? messages[messages.length - 1].text : t.coach.description}
      />

      <div className="mb-5 rounded-2xl border border-primary/12 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-primary text-on-primary">
              <Volume2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-2xl font-black text-text">{copy.heroTitle}</h2>
              <p className="mt-2 max-w-2xl text-sm font-semibold leading-6 text-muted">
                {copy.heroCopy}
              </p>
            </div>
          </div>
          <VoiceButton
            text={copy.introText}
            label={copy.introButton}
            variant="pill"
            className="shrink-0"
          />
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        {/* Chat area */}
        <div className="flex min-w-0 flex-col rounded-2xl border border-primary/10 bg-white shadow-soft">
          <div
            className="flex-1 space-y-4 overflow-y-auto p-5"
            style={{ maxHeight: 500 }}
            aria-live="polite"
            aria-label="Coach chat"
          >
            {messages.map((message, index) => (
              <AnimatePresence key={index} mode="wait">
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
                >
                  {message.role === "coach" && (
                    <MilaAvatar
                      size="sm"
                      isSpeaking={!!message.streaming || (voicePlaying && spokenText === message.text)}
                      className="mr-2 mt-1"
                    />
                  )}
                  <div className="group flex min-w-0 max-w-[82%] flex-col gap-1">
                    {message.status && <span className="text-xs font-bold text-muted">{message.status}</span>}
                    <div
                      className={cn(
                        "flex items-start gap-2 rounded-2xl px-4 py-3 text-sm font-semibold leading-6",
                        message.role === "user"
                          ? "rounded-tr-sm bg-primary text-on-primary"
                          : "rounded-tl-sm border border-primary/10 bg-primary/5 text-text"
                      )}
                    >
                      <span className="min-w-0 flex-1 whitespace-pre-wrap break-words">
                        {message.text}
                        {message.streaming && (
                          <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-primary align-middle" />
                        )}
                      </span>
                      {message.role === "coach" && !message.streaming && message.text && (
                        <VoiceButton
                          text={message.text}
                          variant="icon"
                          label={copy.messageLabel}
                          className="mt-0.5 shrink-0"
                        />
                      )}
                    </div>
                    {message.puzzle && ui && (
                      message.choice === undefined ? (
                        <div className="mt-2 flex gap-2">
                          {message.puzzle.choices.map((label, choice) => (
                            <button
                              key={label}
                              type="button"
                              className="min-h-11 rounded-xl border border-primary/30 bg-white px-4 font-bold text-primary hover:bg-primary/5"
                              onClick={() => setMessages((prev) => prev.map((m, i) => i === index ? { ...m, choice } : m))}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-1 rounded-xl bg-primary/5 p-3 text-sm leading-6 text-text">
                          <strong>{message.puzzle.choices[message.choice]} · {message.choice === message.puzzle.correct ? ui.correct : ui.incorrect}</strong>{" "}
                          {message.puzzle.explanation}
                        </p>
                      )
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            ))}

            {isTyping && !messages[messages.length - 1]?.streaming && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-end gap-2"
              >
                <MilaAvatar size="sm" isSpeaking />
                <div className="flex gap-1 rounded-2xl rounded-tl-sm border border-primary/10 bg-primary/5 px-4 py-3">
                  {[0, 0.15, 0.3].map((delay) => (
                    <motion.span
                      key={delay}
                      className="h-2 w-2 rounded-full bg-primary/40"
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input bar */}
          <div className="border-t border-primary/10 p-3">
            {!aiEnabled && (
              <div className="mb-3 rounded-lg border border-primary/10 bg-primary/5 p-3 text-xs font-semibold leading-5 text-muted">
                {ui?.consent ?? copy.consentNotice}{" "}
                <button
                  type="button"
                  onClick={openSettings}
                  className="font-black text-primary underline"
                >
                  {copy.changeConsent}
                </button>
              </div>
            )}
            {speechError && (
              <p className="mb-2 rounded-lg bg-warning px-3 py-2 text-xs font-semibold text-text">
                {speechError}
              </p>
            )}
            {voiceEntry && (
              <p className="mb-2 rounded-lg bg-area-mila px-3 py-2 text-sm font-semibold text-text">
                {locale === "pl"
                  ? speechSupported
                    ? "Naciśnij mikrofon i zadaj pytanie. Przeglądarka przepisze je na tekst, a Mila odpowie swoim głosem po włączeniu zgód na AI i głos."
                    : "Ta przeglądarka nie umożliwia dyktowania. Wpisz pytanie, a po włączeniu zgód na AI i głos usłyszysz odpowiedź Mili."
                  : speechSupported
                    ? "Tap the microphone and ask a question. Your browser transcribes it. Turn on AI and voice consent to hear Mila reply."
                    : "Dictation is unavailable in this browser. Type a question and turn on AI and voice consent to hear Mila reply."}
              </p>
            )}
            <form
              onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
              className="flex gap-2"
            >
              {speechSupported && (
                <button
                  type="button"
                  onClick={() => {
                    if (!hasVoiceConsent) { openSettings(); return; }
                    setSpeechError(null);
                    isListening ? stopListening() : startListening();
                  }}
                  disabled={isTyping}
                  aria-label={locale === "pl" ? (isListening ? "Zatrzymaj" : "Mów do Mili") : (isListening ? "Stop" : "Talk to Mila")}
                  className={cn(
                    "grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40",
                    isListening
                      ? "border-attention bg-warning text-attention animate-pulse"
                      : "border-primary/15 bg-white text-muted hover:text-primary"
                  )}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              )}
              <input
                ref={inputRef}
                id="mila-chat-input"
                maxLength={800}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isListening ? (locale === "pl" ? "Słucham…" : "Listening…") : t.coach.placeholder}
                disabled={isTyping}
                aria-label={t.coach.placeholder}
                className="min-h-11 min-w-0 flex-1 rounded-input border-2 border-border bg-white px-4 text-sm font-semibold text-text placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
              />
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || isTyping}
                aria-label={t.coach.send}
                className="h-11 w-11 shrink-0 rounded-xl"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
            {ui && !isTyping && !messages[messages.length - 1]?.puzzle && (
              <button
                type="button"
                className="mt-2 min-h-11 rounded-xl bg-primary/5 px-4 text-sm font-bold text-primary hover:bg-primary/10"
                onClick={() => {
                  const puzzle = mission.current ?? missionExercise(locale, "concert")!;
                  setMessages((prev) => [...prev, { role: "coach", text: puzzle.question, puzzle, status: ui.local }]);
                  if (input === puzzle.prompt) setInput("");
                }}
              >
                {ui.puzzle}
              </button>
            )}
          </div>
        </div>

        {/* Quick actions + status */}
        <div className="grid content-start gap-4">
          <div className="rounded-2xl border border-primary/10 bg-white p-5 text-center shadow-soft">
            <MilaAvatar
              size="lg"
              isSpeaking={isTyping || voicePlaying}
              className="mx-auto"
            />
            <p className="mt-3 text-sm font-black uppercase tracking-normal text-primary">
              {voicePlaying ? copy.speaking : isTyping ? copy.answering : copy.ready}
            </p>
          </div>

          <div className="rounded-2xl border border-primary/10 bg-white p-5 shadow-soft">
            <h2 className="flex items-center gap-2 text-base font-black text-text">
              <Zap className="h-4 w-4 text-primary" aria-hidden="true" />
              {t.coach.quickActions}
            </h2>
            <div className="mt-3 grid gap-2">
              {copy.quickActions.map((label) => (
                <button
                  key={label}
                  type="button"
                  disabled={isTyping}
                  onClick={() => sendMessage(label)}
                  className="flex w-full items-center gap-2 rounded-xl border border-primary/12 bg-white px-3 py-2.5 text-left text-sm font-bold text-text transition hover:border-primary/35 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40"
                >
                  <Sparkles className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-4 rounded-lg bg-primary/5 p-3 text-xs font-semibold leading-5 text-muted">
              {aiEnabled ? copy.freeQuestionNote : ui?.hint ?? copy.consentNotice}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
