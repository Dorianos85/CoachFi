"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Soundtrack } from "@/components/Soundtrack";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/context/LanguageContext";
import { MONEY_MINDSET_QUIZ, moneyMindsetLesson } from "@/data/moneyMindsetLesson";
import { pickLocalized } from "@/lib/i18n";
import { recordLessonStep } from "@/lib/signInGate";

export default function MoneyMindsetLessonPage() {
  const { locale } = useLanguage();
  const copy = pickLocalized(moneyMindsetLesson, locale);
  const [stepIndex, setStepIndex] = useState(0);
  const step = copy.steps[stepIndex];

  useEffect(() => {
    recordLessonStep("money-mindset", stepIndex + 1);
  }, [stepIndex]);
  const isLast = stepIndex === copy.steps.length - 1;

  return (
    <section aria-labelledby="money-mindset-lesson-title">
      <div className="mb-3 flex items-center justify-between gap-3 text-sm font-black text-primary">
        <Link href="/learn">← {locale === "pl" ? "Lekcje" : "Lessons"}</Link>
        <span>{copy.stepLabel(stepIndex + 1, copy.steps.length)}</span>
        <Soundtrack kind="study" />
      </div>
      <h1 id="money-mindset-lesson-title" className="text-3xl font-black leading-tight text-text md:text-4xl">
        {copy.title}
      </h1>
      <Card className="mt-6 border-primary/15 bg-white">
        <CardContent className="p-5 md:p-6">
          <h2 aria-live="polite" className="text-2xl font-black leading-tight text-text">{step.title}</h2>
          <p className="mt-4 text-base font-semibold leading-7 text-text">{step.body}</p>
          <div className="mt-6">
            {isLast ? (
              <Button asChild size="lg" className="w-full">
                <Link href={MONEY_MINDSET_QUIZ}>{copy.quiz}</Link>
              </Button>
            ) : (
              <Button type="button" size="lg" className="w-full" onClick={() => setStepIndex((index) => index + 1)}>
                {copy.next}
              </Button>
            )}
          </div>
          {stepIndex > 0 && <Button variant="outline" type="button" className="mt-3 w-full" onClick={() => setStepIndex(i => i - 1)}>
            {locale === "pl" ? "Poprzedni krok" : "Previous step"}
          </Button>}
        </CardContent>
      </Card>
    </section>
  );
}
