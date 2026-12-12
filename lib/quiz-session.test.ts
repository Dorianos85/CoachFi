import { afterEach, describe, expect, it, vi } from "vitest";
import { MONEY_MINDSET_QUIZ } from "@/data/moneyMindsetLesson";
import { stageLessons } from "@/data/stageLessons";
import { getAllQuestions } from "@/lib/allQuestions";
import { STAGE_QUESTION_IDS } from "@/lib/learningProgress";
import { claimQuizReward, quizQuestionsFor, submitQuizAnswer } from "./quiz-session";

describe("quiz sessions", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("uses the complete localized set for every lesson URL, including challenge questions", () => {
    const lessons = { ...stageLessons, "money-mindset": { quizHref: MONEY_MINDSET_QUIZ } };
    for (const [stage, { quizHref }] of Object.entries(lessons)) {
      const topic = new URL(quizHref, "https://example.test").searchParams.get("topic")!;
      const pl = quizQuestionsFor("pl", topic);
      const en = quizQuestionsFor("en", topic);
      expect(pl.map(q => q.id)).toEqual(STAGE_QUESTION_IDS[stage]);
      expect(pl.map(q => q.correctAnswer)).toEqual(en.map(q => q.correctAnswer));
      pl.forEach((question, index) => {
        expect(question.question).not.toBe(en[index].question);
        expect(question.answers.some(a => a.id === question.correctAnswer)).toBe(true);
      });
    }
  });

  it("starts at a requested question near the end and still asks four unique questions", () => {
    const last = getAllQuestions("en").at(-1)!;
    const session = quizQuestionsFor("en", undefined, last.id);
    expect(session[0].id).toBe(last.id);
    expect(new Set(session.map(q => q.id)).size).toBe(4);
  });

  it("counts initial mistakes, including a retry on the final question", () => {
    let answers: readonly boolean[] = [];
    for (const [index, correct] of [false, true, true, false].entries()) {
      answers = submitQuizAnswer(answers, index, correct);
      if (!correct) answers = submitQuizAnswer(answers, index, true);
    }
    expect(answers).toEqual([false, true, true, false]);
  });

  it("does not grant duplicate points on restart or after a locale switch", () => {
    const saved = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    });
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-12T23:59:59Z"));
    const pl = quizQuestionsFor("pl", "mindset");
    const en = quizQuestionsFor("en", "mindset");
    expect(claimQuizReward(pl[0].id)).toBe(true);
    expect(claimQuizReward(pl[1].id)).toBe(true);
    expect(claimQuizReward(en[0].id)).toBe(false);
    vi.advanceTimersByTime(1000);
    expect(claimQuizReward(en[0].id)).toBe(true);
  });
});
