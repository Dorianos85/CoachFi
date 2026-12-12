"use client";

import { ProgressPath } from "@/components/ProgressPath";
import { IncomeJarPlanner } from "@/components/IncomeJarPlanner";
import { SectionHeader } from "@/components/SectionHeader";
import { BudgetSplit } from "./_components/BudgetSplit";
import { VoiceButton } from "@/components/VoiceButton";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedContent } from "@/lib/localizedContent";

export default function LearnPage() {
  const { locale, t } = useLanguage();
  const copy = getLocalizedContent(locale);

  return (
    <section aria-labelledby="learn-title">
      <SectionHeader
        id="learn-title"
        soundtrack="study"
        eyebrow={t.learn.eyebrow}
        title={t.learn.title}
        description={t.learn.description}
        readText={t.learn.readText}
      />

      <ProgressPath />
      <details className="my-5 rounded-lg border border-primary/10 bg-white p-4 shadow-soft">
        <summary className="mb-2 cursor-pointer text-sm font-black text-primary">{copy.voice.readLearningPath}</summary>
        <VoiceButton
          text={copy.learn.pathVoice}
          label={copy.voice.readLearningPath}
          variant="pill"
          className="py-2.5"
        />
        <p className="mt-3 text-sm font-semibold leading-6 text-muted">
          {copy.learn.pathVoice}
        </p>
      </details>

      {/* US audience (English, Spanish): 50/30/20. Polish and other locales keep the 6-jar planner. */}
      {locale === "en" || locale === "es" ? (
        <BudgetSplit className="mb-5" />
      ) : (
        <IncomeJarPlanner mode="adult" className="mb-5" />
      )}

    </section>
  );
}
