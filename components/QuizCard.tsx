"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, XCircle, ChevronRight, RotateCcw } from "lucide-react";

import type { UnifiedQuestion } from "@/lib/allQuestions";
import { useLanguage } from "@/context/LanguageContext";
import { VoiceButton } from "@/components/VoiceButton";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getLocalizedContent } from "@/lib/localizedContent";
import { claimQuizReward, quizQuestionsFor, submitQuizAnswer } from "@/lib/quiz-session";
import { getCardById, recordAnswer } from "@/lib/srs";
import { cn } from "@/lib/utils";
import { getVoiceDemoLocale } from "@/lib/voiceDemoScripts";

const MAX_QUIZ_VOICE_LENGTH = 500;

function limitVoiceText(text: string) {
  if (text.length <= MAX_QUIZ_VOICE_LENGTH) return text;
  return `${text.slice(0, MAX_QUIZ_VOICE_LENGTH - 3).trimEnd()}...`;
}

function buildQuestionVoiceText(question: UnifiedQuestion) {
  return limitVoiceText([
    question.question,
    ...question.answers.map((answer) => `${answer.id}. ${answer.text}`),
  ].join(" "));
}

interface QuizCardProps {
  onReward?: (amount: number) => void;
  onComplete?: (correctCount: number, totalCount: number) => void;
  startQuestionId?: string;
  topic?: string;
  onRestart?: () => void;
}

export function QuizCard({ onReward, onComplete, startQuestionId, topic, onRestart }: QuizCardProps) {
  const { locale, t } = useLanguage();
  const copy = getLocalizedContent(locale);
  const voiceLocale = getVoiceDemoLocale(locale);
  const sessionQuestions = useMemo(
    () => quizQuestionsFor(locale, topic, startQuestionId),
    [locale, topic, startQuestionId]
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [firstAnswers, setFirstAnswers] = useState<readonly boolean[]>([]);
  const [earned, setEarned] = useState(0);
  const question = sessionQuestions[questionIndex];
  const isCorrect = submitted && selected === question.correctAnswer;
  const isLast = questionIndex === sessionQuestions.length - 1;
  const allDone = submitted && isLast;
  const questionVoiceText = buildQuestionVoiceText(question);

  function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    if (!selected || submitted) return;
    setSubmitted(true);
    const correct = selected === question.correctAnswer;
    setEarned(0);
    const answers = submitQuizAnswer(firstAnswers, questionIndex, correct);
    if (answers === firstAnswers) return;
    setFirstAnswers(answers);
    const card = getCardById(question.id);
    if (!card || card.nextReview <= new Date().toISOString().slice(0, 10)) {
      recordAnswer(question.id, correct);
    }
    if (correct && claimQuizReward(question.id)) {
      onReward?.(question.reward);
      setEarned(question.reward);
    }
    if (isLast) onComplete?.(answers.filter(Boolean).length, sessionQuestions.length);
  }

  const navRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!submitted) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    navRef.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [submitted]);

  function handleNext() {
    setQuestionIndex((i) => i + 1);
    setSelected("");
    setSubmitted(false);
  }

  function handleRestart() {
    setQuestionIndex(0);
    setSelected("");
    setSubmitted(false);
    setFirstAnswers([]);
    onRestart?.();
  }

  const progress = Math.round((firstAnswers.length / sessionQuestions.length) * 100);

  return (
    <div className="focus-card rounded-lg p-5 md:p-6">
      {/* Progress bar */}
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between text-sm font-bold text-muted">
          <span>
            {t.quiz.progress
              .replace("{current}", String(questionIndex + 1))
              .replace("{total}", String(sessionQuestions.length))}
          </span>
          <span>{t.quiz.progressPct.replace("{pct}", String(progress))}</span>
        </div>
        <Progress value={progress} valueLabel={t.quiz.progressPct.replace("{pct}", String(progress))} />
      </div>

      <form onSubmit={handleSubmit}>
        <fieldset>
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-sm font-black uppercase text-primary">{t.quiz.checkKnowledge}</p>
            <VoiceButton
              text={questionVoiceText}
              label={copy.voice.readQuestion}
              locale={voiceLocale}
              variant="pill"
              className="hidden sm:inline-flex"
            />
            <VoiceButton
              text={questionVoiceText}
              label={copy.voice.readQuestion}
              locale={voiceLocale}
              variant="icon"
              className="sm:hidden"
            />
          </div>
          <legend className="text-2xl font-black leading-tight text-text md:text-3xl break-words hyphens-auto">
            {question.question}
          </legend>

          <AnimatePresence mode="wait">
            <motion.div
              key={questionIndex}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22 }}
              className="mt-5 grid gap-3"
            >
              {question.answers.map((answer) => {
                const isSelected = selected === answer.id;
                const showCorrect = submitted && answer.id === question.correctAnswer;
                const showWrong = submitted && isSelected && answer.id !== question.correctAnswer;

                return (
                  <label
                    key={answer.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg border p-4 font-bold text-text transition focus-within:ring-2 focus-within:ring-primary",
                      !submitted && "border-primary/15 bg-white/85 hover:border-primary/35 hover:bg-white",
                      !submitted && isSelected && "border-primary bg-primary/5 shadow-sm",
                      showCorrect && "border-success bg-success/15",
                      showWrong && "border-warning bg-warning/10",
                      submitted && !showCorrect && !showWrong && "border-primary/10 bg-white/60 opacity-60"
                    )}
                  >
                    <input
                      type="radio"
                      name={question.id}
                      value={answer.id}
                      checked={isSelected}
                      disabled={submitted}
                      onChange={() => setSelected(answer.id)}
                      className="h-5 w-5 shrink-0 accent-primary"
                    />
                    <span className="min-w-0 flex-1 break-words">
                      <span className="mr-2 font-black">{answer.id}.</span>
                      {answer.text}
                    </span>
                    {showCorrect && <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />}
                    {showWrong && <XCircle className="h-5 w-5 shrink-0 text-warning" aria-hidden="true" />}
                  </label>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </fieldset>

        {!submitted && (
          <Button type="submit" size="lg" className="mt-5 w-full" disabled={!selected}>
            {t.quiz.submit}
          </Button>
        )}
      </form>

      {/* Feedback */}
      <AnimatePresence>
        {submitted && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn(
              "mt-5 rounded-lg p-4 text-sm font-bold leading-6",
              isCorrect ? "bg-success/20 text-text" : "bg-warning/20 text-text"
            )}
            aria-live="polite"
          >
            {isCorrect ? "✓ " : `✗ ${question.correctAnswer} · `}{question.explanation}
            {earned > 0 && <span className="ml-2">+{earned} {t.common.tokenUnit}</span>}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation — scrolled clear of the fixed mode switcher once it appears. */}
      {submitted && (
        <div
          ref={navRef}
          className="mt-4 flex flex-col gap-3 sm:flex-row scroll-mb-[calc(var(--cf-mode-bar-space,0px)+1.5rem)]"
          data-testid="quiz-nav"
        >
          {!isLast && (
            <Button type="button" size="lg" className="flex-1" onClick={handleNext}>
              {t.quiz.next}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
          {!isCorrect && (
            <Button
              type="button"
              size="lg"
              variant="outline"
              className="flex-1"
              onClick={() => { setSelected(""); setSubmitted(false); }}
            >
              {t.quiz.retry}
            </Button>
          )}
          {allDone && (
            <Button type="button" size="lg" variant="outline" onClick={handleRestart}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t.quiz.restart}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
