"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Zap } from "lucide-react";
import { useEffect, useState } from "react";

import { SectionHeader } from "@/components/SectionHeader";
import { VoiceButton } from "@/components/VoiceButton";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";
import { useStreak } from "@/context/StreakContext";
import {
  challengeDay,
  getDailyQuestion,
  getSecondsUntilMidnight,
  isChallengeCompletedToday,
  markChallengeCompleted,
  type ChallengeQuestion,
} from "@/data/challengeQuestions";
import { getQuestionById } from "@/lib/allQuestions";
import { notifyCloud } from "@/lib/sync/syncQueue";
import { addTokens } from "@/lib/tokens";
import { pickLocalized, type LocalizedMap } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const challengeCopy: LocalizedMap<{ earnedThisSession: string }> = {
  en: { earnedThisSession: "Tokens earned this session" },
  pl: { earnedThisSession: "Zdobyte tokeny tej sesji" },
  es: { earnedThisSession: "Tokens ganados en esta sesión" },
  fr: { earnedThisSession: "Jetons gagnés dans cette session" },
  ja: { earnedThisSession: "このセッションで獲得したトークン" },
  zh: { earnedThisSession: "本次获得的积分" },
  hi: { earnedThisSession: "इस सत्र में कमाए गए पॉइंट" },
  "pt-BR": { earnedThisSession: "Pontos ganhos nesta sessão" },
  tr: { earnedThisSession: "Bu oturumda kazanılan puanlar" },
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function formatCountdown(seconds: number, t: { hours: string; minutes: string; seconds: string }) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${pad(h)}${t.hours} ${pad(m)}${t.minutes} ${pad(s)}${t.seconds}`;
}

export default function ChallengePage() {
  const { locale, t } = useLanguage();
  const { markActive } = useStreak();

  const [day, setDay] = useState("");
  const [question, setQuestion] = useState<ChallengeQuestion | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [alreadyDone, setAlreadyDone] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [tokenBalance, setTokenBalance] = useState(0);

  useEffect(() => {
    function refresh() {
      const now = new Date();
      const today = challengeDay(now);
      setCountdown(getSecondsUntilMidnight(now));
      if (today !== day) {
        setDay(today);
        setSelected(null);
        setSubmitted(false);
        setTokenBalance(0);
        setAlreadyDone(isChallengeCompletedToday(now));
      }
    }
    function syncCompletion() {
      refresh();
      setAlreadyDone(isChallengeCompletedToday());
    }
    refresh();
    const timer = window.setInterval(refresh, 1000);
    document.addEventListener("visibilitychange", syncCompletion);
    window.addEventListener("pageshow", syncCompletion);
    window.addEventListener("storage", syncCompletion);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", syncCompletion);
      window.removeEventListener("pageshow", syncCompletion);
      window.removeEventListener("storage", syncCompletion);
    };
  }, [day]);

  useEffect(() => {
    if (!day) return;
    const daily = getDailyQuestion();
    setQuestion(getQuestionById(daily.id, locale) ?? daily);
    setSelected(null);
    setSubmitted(false);
    setAlreadyDone(isChallengeCompletedToday());
  }, [day, locale]);

  function handleSubmit() {
    if (!selected || !question || submitted || alreadyDone) return;
    function record(answer: string, current: ChallengeQuestion) {
      // A stale tab can resume just before a delayed clock tick, or after
      // another tab has already earned today's points.
      const now = new Date();
      if (challengeDay(now) !== day || current.id !== getDailyQuestion(now).id) return;
      if (isChallengeCompletedToday(now)) {
        setAlreadyDone(true);
        return;
      }
      const correct = answer === current.correctAnswer;
      setSubmitted(true);
      if (correct) {
        markChallengeCompleted(now);
        addTokens(current.reward, "Daily challenge", "daily_challenge");
        setTokenBalance(current.reward);
        setAlreadyDone(true);
        markActive();
      }
      notifyCloud("challenge", {
        questionId: current.id,
        isCorrect: correct,
        reward: correct ? current.reward : 0,
      });
    }
    if (navigator.locks) {
      void navigator.locks.request("coachfi-challenge", () => record(selected, question));
    } else {
      record(selected, question);
    }
  }

  const isCorrect = submitted && selected === question?.correctAnswer;

  return (
    <section aria-labelledby="challenge-title">
      <SectionHeader
        id="challenge-title"
        soundtrack="study"
        eyebrow={t.challenge.eyebrow}
        title={t.challenge.title}
        description={t.challenge.description}
        readText={t.challenge.readText}
      />

      <div className="mx-auto max-w-2xl">
        {/* Reward badge */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center gap-3 rounded-2xl border-2 border-primary-border bg-area-rewards px-5 py-4 text-text"
        >
          <Zap className="h-6 w-6 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-black uppercase tracking-wide opacity-80">{t.challenge.reward}</p>
            <p className="text-2xl font-black">{t.challenge.rewardValue}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs font-bold opacity-70">{t.challenge.timerLabel}</p>
            <p className="font-black tabular-nums">{formatCountdown(countdown, t.challenge)}</p>
          </div>
        </motion.div>

        {/* Completed state */}
        <AnimatePresence>
          {alreadyDone && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl bg-success/15 border border-success/30 p-6 text-center"
            >
              <p className="text-4xl">🏆</p>
              <p className="mt-3 text-xl font-black text-text">{t.challenge.completedTitle}</p>
              {isCorrect && question && (
                <div role="status" className="mt-2">
                  <p className="font-bold text-text">{t.challenge.correctBanner}</p>
                  <p className="mt-2 text-sm text-muted">{question.explanation}</p>
                </div>
              )}
              <p className="mt-1 text-sm text-muted">{t.challenge.completedDesc}</p>
              <div className="mt-4 rounded-xl bg-white/70 px-4 py-3">
                <p className="text-xs font-bold text-muted">{t.challenge.timerLabel}</p>
                <p className="mt-1 text-2xl font-black tabular-nums text-text">
                  {formatCountdown(countdown, t.challenge)}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Question card */}
        {!alreadyDone && question && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-primary/10 bg-white p-6 shadow-soft"
          >
            <div className="flex items-start gap-3">
              <p className="flex-1 text-lg font-black leading-7 text-text">{question.question}</p>
              <VoiceButton
                text={[question.question, ...question.answers.map((a) => `${a.id}. ${a.text}`)].join(". ")}
                locale={locale}
                variant="icon"
                className="mt-0.5 shrink-0"
              />
            </div>

            <div className="mt-5 grid gap-3">
              {question.answers.map((answer) => {
                const isSelected = selected === answer.id;
                const correct = submitted && answer.id === question.correctAnswer;
                const wrong = submitted && isSelected && answer.id !== question.correctAnswer;

                return (
                  <motion.button
                    key={answer.id}
                    type="button"
                    whileTap={!submitted ? { scale: 0.98 } : {}}
                    disabled={submitted}
                    aria-pressed={isSelected}
                    onClick={() => setSelected(answer.id)}
                    className={cn(
                      "w-full rounded-xl border-2 px-4 py-3.5 text-left text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      !submitted && !isSelected && "border-primary/10 bg-white text-text hover:border-primary/30",
                      !submitted && isSelected && "border-primary bg-primary/5 text-primary",
                      correct && "border-success bg-success/10 text-success",
                      wrong && "border-destructive bg-destructive/10 text-destructive",
                    )}
                  >
                    <span className="mr-3 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-current/10 text-xs font-black">
                      {answer.id}
                    </span>
                    {answer.text}
                    {correct && <span className="ml-2">✓</span>}
                    {wrong && <span className="ml-2">✗</span>}
                  </motion.button>
                );
              })}
            </div>

            {/* Result banner */}
            <AnimatePresence>
              {submitted && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="overflow-hidden"
                >
                  <div
                    className={cn(
                      "mt-4 rounded-xl p-4 text-sm font-bold",
                      isCorrect ? "bg-success/15 text-success" : "bg-warning text-text"
                    )}
                  >
                    <div className="flex items-start gap-2">
                      <p className="flex-1">{isCorrect ? t.challenge.correctBanner : t.challenge.wrongBanner}</p>
                      <VoiceButton
                        text={`${isCorrect ? t.challenge.correctBanner : t.challenge.wrongBanner}. ${question.explanation}`}
                        locale={locale}
                        variant="icon"
                        className="shrink-0"
                      />
                    </div>
                    <p className="mt-2 font-black text-text">{t.challenge.explanation}:</p>
                    <p className="mt-1 font-normal text-muted">{question.explanation}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!submitted && (
              <Button
                type="button"
                size="lg"
                className="mt-5 w-full"
                disabled={!selected}
                onClick={handleSubmit}
              >
                {t.challenge.answerButton}
              </Button>
            )}
          </motion.div>
        )}

        {/* Token balance earned this session */}
        {tokenBalance > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-2xl bg-primary/5 px-5 py-4 text-center"
          >
            <p className="text-sm font-bold text-muted">{pickLocalized(challengeCopy, locale).earnedThisSession}</p>
            <p className="text-3xl font-black text-primary">+{tokenBalance}</p>
          </motion.div>
        )}
      </div>
    </section>
  );
}
