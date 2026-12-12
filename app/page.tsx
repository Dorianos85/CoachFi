"use client";

import {
  ArrowRight,
  BookOpenCheck,
  Baby,
  ChevronDown,
  Calculator,
  ChartNoAxesCombined,
  CheckCircle2,
  CircleDollarSign,
  CreditCard,
  Landmark,
  Mic,
  PiggyBank,
  ShieldCheck,
  Target,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { VoiceButton } from "@/components/VoiceButton";
import { PlayInvite } from "@/components/PlayInvite";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";
import { useMode } from "@/context/ModeContext";
import { mockUser } from "@/data/mockUser";
import { EXAMPLE_SCORE, useHealthSnapshot, type HealthAnswers } from "@/context/progressHooks";
import { getAllStageProgress } from "@/lib/learningProgress";
import { pickLocalized, type LocalizedMap } from "@/lib/i18n";
import { dashboardCopy } from "@/lib/dashboardCopy";
import { formatCurrency, formatNumber, LOCALE_INTL } from "@/lib/utils";

type DashboardCopy = (typeof dashboardCopy)["en"];

// The dashboard ships with illustrative figures. Until the user runs the free
// Health Check we must label them clearly as an example — never as their data.
const demoCopy: LocalizedMap<{ badge: string; note: string; yourScore: string }> = {
  en: {
    badge: "Example",
    note: "Sample data — run the free Health Check to see your own numbers.",
    yourScore: "Your score",
  },
  pl: {
    badge: "Przykład",
    note: "Dane przykładowe — zrób darmową diagnozę, aby zobaczyć swoje liczby.",
    yourScore: "Twój wynik",
  },
  es: {
    badge: "Ejemplo",
    note: "Datos de ejemplo: haz el diagnóstico gratuito para ver tus cifras.",
    yourScore: "Tu puntuación",
  },
  fr: {
    badge: "Exemple",
    note: "Données d'exemple — faites le diagnostic gratuit pour voir vos chiffres.",
    yourScore: "Votre score",
  },
  ja: {
    badge: "サンプル",
    note: "サンプルデータです。無料診断を実行すると実際の数値が表示されます。",
    yourScore: "あなたのスコア",
  },
  zh: {
    badge: "示例",
    note: "示例数据：完成免费的财务诊断即可查看你自己的数据。",
    yourScore: "你的得分",
  },
  hi: {
    badge: "उदाहरण",
    note: "नमूना डेटा: अपने आंकड़े देखने के लिए मुफ़्त वित्तीय जांच करें।",
    yourScore: "आपका स्कोर",
  },
  "pt-BR": {
    badge: "Exemplo",
    note: "Dados de exemplo: faça o Check-up gratuito para ver os seus números.",
    yourScore: "Sua pontuação",
  },
  tr: {
    badge: "Örnek",
    note: "Örnek veriler: kendi rakamlarını görmek için ücretsiz Finans Kontrolü'nü yap.",
    yourScore: "Puanın",
  },
};

// Copy for values derived from the user's own Health Check answers.
const realCopy: LocalizedMap<{
  nextNoSurplus: string;
  nextCushionDone: string;
  risk: { none: string; low: string; medium: string; high: string };
  budgetNote: string;
}> = {
  en: {
    nextNoSurplus: "Your expenses are at or above your income. Start by finding one regular cost you can cut this month.",
    nextCushionDone: "Your emergency fund covers about 6 months. Next, learn how long-term investing works before taking any risk.",
    risk: { none: "no debt", low: "low debt load", medium: "medium debt load", high: "high debt load" },
    budgetNote: "Example categories — Coach FI does not read your bank data.",
  },
  pl: {
    nextNoSurplus: "Wydatki są równe dochodom lub je przekraczają. Zacznij od znalezienia jednego stałego kosztu do obcięcia w tym miesiącu.",
    nextCushionDone: "Poduszka finansowa pokrywa ok. 6 miesięcy. Teraz poznaj zasady długoterminowego inwestowania, zanim podejmiesz ryzyko.",
    risk: { none: "brak długu", low: "niskie zadłużenie", medium: "średnie zadłużenie", high: "wysokie zadłużenie" },
    budgetNote: "Przykładowe kategorie — Coach FI nie czyta danych z Twojego banku.",
  },
  es: {
    nextNoSurplus: "Tus gastos igualan o superan tus ingresos. Empieza por encontrar un gasto fijo que puedas recortar este mes.",
    nextCushionDone: "Tu fondo de emergencia cubre unos 6 meses. Ahora aprende cómo funciona la inversión a largo plazo antes de asumir riesgos.",
    risk: { none: "sin deudas", low: "deuda baja", medium: "deuda media", high: "deuda alta" },
    budgetNote: "Categorías de ejemplo: Coach FI no lee tus datos bancarios.",
  },
  fr: {
    nextNoSurplus: "Vos dépenses égalent ou dépassent vos revenus. Commencez par repérer une dépense régulière à réduire ce mois-ci.",
    nextCushionDone: "Votre épargne de précaution couvre environ 6 mois. Découvrez maintenant l'investissement à long terme avant de prendre des risques.",
    risk: { none: "aucune dette", low: "endettement faible", medium: "endettement moyen", high: "endettement élevé" },
    budgetNote: "Catégories d'exemple — Coach FI ne lit pas vos données bancaires.",
  },
  zh: {
    nextNoSurplus: "你的支出已等于或超过收入。先找出本月可以削减的一项固定开支。",
    nextCushionDone: "你的应急基金大约可覆盖 6 个月。下一步，在承担风险前先了解长期投资的原理。",
    risk: { none: "无负债", low: "负债较低", medium: "负债中等", high: "负债较高" },
    budgetNote: "示例类别 — Coach FI 不会读取你的银行数据。",
  },
  ja: {
    nextNoSurplus: "支出が収入と同じか上回っています。まず今月削れる固定費を1つ見つけましょう。",
    nextCushionDone: "緊急資金は約6か月分あります。次はリスクを取る前に長期投資のしくみを学びましょう。",
    risk: { none: "借入なし", low: "借入は少なめ", medium: "借入は中程度", high: "借入が多め" },
    budgetNote: "カテゴリはサンプルです。Coach FIは銀行データを読み取りません。",
  },
  hi: {
    nextNoSurplus: "आपका खर्च आपकी आय के बराबर या उससे ज़्यादा है। इस महीने घटाने लायक एक नियमित खर्च ढूंढकर शुरुआत करें।",
    nextCushionDone: "आपका इमरजेंसी फ़ंड लगभग 6 महीने का है। अब जोखिम लेने से पहले लंबी अवधि के निवेश को समझें।",
    risk: { none: "कोई कर्ज़ नहीं", low: "कम कर्ज़", medium: "मध्यम कर्ज़", high: "ज़्यादा कर्ज़" },
    budgetNote: "उदाहरण श्रेणियां — Coach FI आपका बैंक डेटा नहीं पढ़ता।",
  },
  "pt-BR": {
    nextNoSurplus: "Seus gastos igualam ou superam sua renda. Comece encontrando um custo fixo que você possa cortar este mês.",
    nextCushionDone: "Sua reserva de emergência cobre cerca de 6 meses. Agora aprenda como funciona o investimento de longo prazo antes de correr riscos.",
    risk: { none: "sem dívidas", low: "dívida baixa", medium: "dívida média", high: "dívida alta" },
    budgetNote: "Categorias de exemplo — o Coach FI não lê seus dados bancários.",
  },
  tr: {
    nextNoSurplus: "Giderlerin gelirine eşit ya da daha fazla. Bu ay kısabileceğin bir düzenli gideri bularak başla.",
    nextCushionDone: "Acil durum fonun yaklaşık 6 ayı karşılıyor. Risk almadan önce uzun vadeli yatırımın nasıl işlediğini öğren.",
    risk: { none: "borç yok", low: "düşük borç", medium: "orta borç", high: "yüksek borç" },
    budgetNote: "Örnek kategoriler — Coach FI banka verilerini okumaz.",
  },
};

type DebtLevel = "none" | "low" | "medium" | "high";

/** Plain-number view of the user's own Health Check answers. */
function deriveFromAnswers(answers: HealthAnswers) {
  const surplus = answers.monthlyIncome - answers.monthlyExpenses;
  const cushionMonths = answers.monthlyExpenses > 0 ? answers.savings / answers.monthlyExpenses : 0;
  const savingsRate = answers.monthlyIncome > 0 ? Math.max(0, surplus) / answers.monthlyIncome : 0;
  // Same debt-pressure measure the Health Check score uses.
  const debtPressure = answers.monthlyIncome > 0 ? answers.debt / (answers.monthlyIncome * 4) : answers.debt > 0 ? 1 : 0;
  const debtLevel: DebtLevel =
    answers.debt <= 0 ? "none" : debtPressure < 0.25 ? "low" : debtPressure < 0.75 ? "medium" : "high";
  // A monthly transfer the user can actually afford: half of the surplus, rounded to 10.
  const suggestedTransfer = surplus > 0 ? Math.max(10, Math.round((surplus * 0.5) / 10) * 10) : 0;
  return { surplus, cushionMonths, savingsRate, debtPressure, debtLevel, suggestedTransfer };
}

function ExampleBadge({ label }: { label: string }) {
  return (
    <span className="shrink-0 whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-black uppercase tracking-wide text-amber-700">
      {label}
    </span>
  );
}

const routeVisuals = [
  { icon: ShieldCheck, tone: "var(--cf-area-mila)" },
  { icon: WalletCards, tone: "var(--cf-area-learn)" },
  { icon: Landmark, tone: "var(--cf-area-goals)" },
  { icon: TrendingUp, tone: "var(--cf-area-progress)" },
  { icon: PiggyBank, tone: "var(--cf-area-rewards)" },
] satisfies Array<{
  icon: LucideIcon;
  tone: string;
}>;

const lessonHrefs = ["/learn/credit-rates", "/learn/long-term-investing", "/learn/saving-habit"];
const lessonIcons = [CreditCard, ChartNoAxesCombined, PiggyBank] satisfies LucideIcon[];

const spendingSignalsData = [
  { value: 132, change: -18, tone: "var(--cf-chart-1)" },
  { value: 640, change: 96, tone: "var(--cf-chart-3)" },
  { value: 418, change: 0, tone: "var(--cf-chart-2)" },
  { value: 840, change: 140, tone: "var(--cf-chart-highlight)" },
];

type ChartDatum = {
  year: string;
  cash: number;
  invest: number;
};

export default function Page() {
  const { t, locale } = useLanguage();
  const { selectKidsMode } = useMode();
  const copy = pickLocalized(dashboardCopy, locale);
  const intlLocale = LOCALE_INTL[locale] ?? "en-US";
  const fmt = (v: number) => formatCurrency(v, t.currency, intlLocale);
  const demo = pickLocalized(demoCopy, locale);

  const real = pickLocalized(realCopy, locale);

  // Real score + metrics once the user has run the diagnosis; labelled examples until then.
  const health = useHealthSnapshot();
  const realScore = health?.score ?? null;
  const answers = health?.answers ?? null;
  const derived = answers ? deriveFromAnswers(answers) : null;
  const [lessonsDone, setLessonsDone] = useState(0);
  const [lessonsTotal, setLessonsTotal] = useState(0);
  const [stageProgress, setStageProgress] = useState<Record<string, number>>({});
  useEffect(() => {
    const read = () => {
      const stages = getAllStageProgress();
      setLessonsTotal(stages.length);
      setLessonsDone(stages.filter((stage) => stage.status === "completed").length);
      setStageProgress(Object.fromEntries(stages.map((stage) => [stage.stageId, stage.progressPct])));
    };
    read();
    window.addEventListener("coachfi-learning", read);
    window.addEventListener("coachfi-cloud-synced", read);
    return () => {
      window.removeEventListener("coachfi-learning", read);
      window.removeEventListener("coachfi-cloud-synced", read);
    };
  }, [locale]);
  const isDemo = realScore === null;
  const pl = locale === "pl";
  const custom = pl || locale === "en";
  const title = custom
    ? isDemo
      ? pl ? "Masz dochód. Co dalej?" : "Got paid. Now what?"
      : pl ? "Twój plan finansowy" : "Your money plan"
    : copy.hero.title;
  const intro = custom
    ? pl ? "Poćwicz z Milą, jak odkładać na cel i zostawić coś na przyjemności."
         : "Practice saving for a goal with Mila and leave room for fun."
    : copy.hero.description;
  const shownScore = realScore ?? EXAMPLE_SCORE;
  const scoreArc = Math.round((Math.max(0, Math.min(100, shownScore)) / 100) * 360);

  const metrics = !derived ? [] : copy.metrics.map((metric, index) => {
    if (index === 0) {
      // Cushion: savings as a share of a 6-month emergency-fund goal.
      const pct = Math.max(0, Math.min(100, Math.round((derived.cushionMonths / 6) * 100)));
      return { ...metric, value: `${pct}%` };
    }
    if (index === 1) {
      // Monthly surplus: income minus expenses.
      return { ...metric, value: fmt(derived.surplus) };
    }
    return {
      ...metric,
      value: `${lessonsDone}/${lessonsTotal}`,
      caption: custom ? pl ? "ukończonych etapów" : "stages complete" : metric.caption,
    };
  });

  const nextStepText = !derived
    ? null
    : derived.surplus <= 0
      ? real.nextNoSurplus
      : derived.cushionMonths >= 6
        ? real.nextCushionDone
        : copy.score.nextText(fmt(derived.suggestedTransfer));

  const spendingSignals = spendingSignalsData.map((signal, index) => ({
    label: copy.budget.signals[index] ?? "",
    tone: signal.tone,
    value: fmt(signal.value),
    change: signal.change === 0 ? "0" : `${signal.change > 0 ? "+" : "-"}${fmt(Math.abs(signal.change))}`,
  }));

  return (
    <div className="space-y-5 pb-6 md:space-y-7" aria-labelledby="dashboard-title">
      <section className={custom ? "grid items-center gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] xl:gap-7" : undefined}>
        <div>
          <div className="flex items-start gap-2">
            <h1 id="dashboard-title" className="text-[1.6rem] font-black leading-[1.1] text-text md:text-4xl xl:text-[2.4rem]">
              {title}
            </h1>
            <VoiceButton text={title + " " + intro} locale={locale} variant="icon" className="shrink-0" />
          </div>
          <p className="mt-2 max-w-md text-sm font-semibold leading-5 text-muted md:text-base">{intro}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
            <Button asChild className="min-h-11 px-4 py-2 shadow-none">
              <Link href="/learn">
                <BookOpenCheck className="h-4 w-4 shrink-0" aria-hidden />
                {custom ? pl ? "Lekcje" : "Lessons" : t.nav.learn}
              </Link>
            </Button>
            <Link href="/coach" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-black text-grape hover:underline">
              <Mic className="h-4 w-4 shrink-0" aria-hidden />
              {copy.score.askMila}
            </Link>
          </div>
        </div>
        <PlayInvite />
      </section>

      <div className="flex flex-wrap gap-x-6 gap-y-1 border-y border-border-subtle py-1 text-sm font-black">
        <Link href="/challenge" className="inline-flex min-h-11 items-center gap-2 hover:underline">
          <Target className="h-5 w-5 shrink-0 text-grape" aria-hidden />{t.nav.challenge}
        </Link>
        <Link href="/kids" onNavigate={selectKidsMode} className="inline-flex min-h-11 items-center gap-2 hover:underline">
          <Baby className="h-5 w-5 shrink-0 text-grape" aria-hidden />{t.nav.kids}
        </Link>
      </div>

      <section className="rounded-card bg-surface-brand p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full"
              style={{ background: `conic-gradient(var(--cf-grape) 0deg ${scoreArc}deg, var(--cf-surface) ${scoreArc}deg 360deg)` }}>
              <span className="flex h-14 w-14 items-baseline justify-center rounded-full bg-white pt-3 text-xl font-black text-text">
                <span data-testid="home-score">{shownScore}</span>
                <span className="sr-only"> {copy.score.outOf}</span>
                <span className="text-[.62rem]" aria-hidden>/100</span>
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {isDemo && <ExampleBadge label={demo.badge} />}
                <h2 className="text-lg font-black leading-tight text-text">{isDemo ? copy.score.title : demo.yourScore}</h2>
              </div>
              {isDemo && <p className="mt-1 max-w-lg text-sm font-semibold leading-5 text-muted">
                {custom ? pl ? "Wynik i plan po podaniu e-maila." : "Enter your email after the check to unlock your score and plan." : demo.note}
              </p>}
            </div>
          </div>
          <Button asChild variant="outline" className="min-h-11 px-4 py-2">
            <Link href="/health-check">
              <Calculator className="h-4 w-4 shrink-0" aria-hidden />
              {isDemo ? copy.hero.diagnosis : t.nav.healthCheck}
            </Link>
          </Button>
        </div>

        {derived && (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {metrics.map((metric) => <Metric key={metric.label} {...metric} />)}
            </div>
            <div className="mt-4">
              <h3 className="text-sm font-black text-text">{copy.score.nextTitle}</h3>
              <p className="mt-1 text-sm font-semibold leading-6 text-muted" data-testid="home-next-step">{nextStepText}</p>
            </div>
          </>
        )}
      </section>

      {derived && <FinanceRoute
        copy={copy}
        fmt={fmt}
        intlLocale={intlLocale}
        derived={derived}
        stageProgress={stageProgress}
        riskLabels={real.risk}
      />}

      <section>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-black text-text md:text-2xl">{copy.lessons.title}</h2>
          <Link href="/learn" className="inline-flex min-h-11 items-center text-sm font-black text-grape hover:underline">
            {copy.lessons.all}
          </Link>
        </div>
        <div className="mt-2 divide-y divide-border-subtle border-y border-border-subtle">
          {copy.lessons.items.map((lesson, index) => (
            <LessonCard key={lesson.title} {...lesson} href={lessonHrefs[index] ?? "/learn"} icon={lessonIcons[index] ?? PiggyBank} />
          ))}
        </div>
      </section>

      <DecisionSimulator copy={copy} fmt={fmt} answers={answers} />

      <details className="group rounded-card border border-border-subtle bg-white p-4">
        <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-3 font-black text-text">
          <ExampleBadge label={demo.badge} />
          {copy.budget.eyebrow}
          <ChevronDown className="ml-auto h-5 w-5 group-open:rotate-180" aria-hidden />
        </summary>
        <p className="mt-2 text-sm font-bold text-muted">{real.budgetNote}</p>
        <div className="mt-4 grid gap-2 md:grid-cols-2">
          {spendingSignals.map((signal) => <SignalRow key={signal.label} {...signal} />)}
        </div>
      </details>
    </div>
  );
}

function Metric({
  label,
  value,
  caption,
}: {
  label: string;
  value: string;
  caption: string;
}) {
  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-primary/10 bg-background px-3 py-3">
      <p className="text-[10px] font-black uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1.5 text-xl font-black leading-none text-text">{value}</p>
      <p className="mt-1 text-xs font-bold text-muted">{caption}</p>
    </div>
  );
}

function FinanceRoute({
  copy,
  fmt,
  intlLocale,
  derived,
  stageProgress,
  riskLabels,
}: {
  copy: DashboardCopy;
  fmt: (value: number) => string;
  intlLocale: string;
  derived: ReturnType<typeof deriveFromAnswers>;
  stageProgress: Record<string, number>;
  riskLabels: Record<DebtLevel, string>;
}) {
  const clampPct = (value: number) => Math.max(0, Math.min(100, Math.round(value)));
  const steps = copy.route.steps.map((step, index) => {
    const visual = routeVisuals[index];
    if (index === 0) {
      const months = Math.round(derived.cushionMonths * 10) / 10;
      return {
        ...step,
        ...visual,
        subtitle: `${months.toLocaleString(intlLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} / ${copy.simulator.results.months(6)}`,
        progress: clampPct((derived.cushionMonths / 6) * 100),
      };
    }
    if (index === 1) {
      return {
        ...step,
        ...visual,
        subtitle: `${fmt(derived.surplus)} ${step.subtitle}`,
        // Share of income left over, against a 20% target.
        progress: clampPct((derived.savingsRate / 0.2) * 100),
      };
    }
    if (index === 2) {
      return {
        ...step,
        ...visual,
        subtitle: riskLabels[derived.debtLevel],
        progress: clampPct((1 - Math.min(1, derived.debtPressure)) * 100),
      };
    }
    // Investing / retirement: the stage description, with progress from the matching lessons.
    const stageId = index === 3 ? "long-term-investing" : "retirement";
    return { ...step, ...visual, progress: clampPct(stageProgress[stageId] ?? 0) };
  });

  return (
    <section className="rounded-lg border border-primary/10 bg-white/88 p-5 shadow-soft" aria-labelledby="route-title">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-black uppercase text-grape">{copy.route.eyebrow}</p>
          </div>
          <h2 id="route-title" className="mt-1 text-2xl font-black text-text">
            {copy.route.title}
          </h2>
        </div>
        <p className="max-w-xl text-sm font-semibold leading-6 text-muted">
          {copy.route.description}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-5">
        {steps.map((step, index) => (
          <RouteStep key={step.title} step={step} index={index} total={steps.length} />
        ))}
      </div>
    </section>
  );
}

function RouteStep({
  step,
  index,
  total,
}: {
  step: {
    title: string;
    subtitle: string;
    icon: LucideIcon;
    progress: number;
    tone: string;
  };
  index: number;
  total: number;
}) {
  const Icon = step.icon;

  return (
    <article className="relative rounded-lg border border-primary/10 bg-background p-4">
      {index < total - 1 && (
        <span
          className="absolute left-[calc(100%-2px)] top-8 hidden h-0.5 w-4 bg-primary/20 md:block"
          aria-hidden="true"
        />
      )}
      <div className="flex items-center justify-between gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-lg text-on-area" style={{ backgroundColor: step.tone }}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="text-xs font-black uppercase text-muted">0{index + 1}</span>
      </div>
      <h3 className="mt-4 text-lg font-black text-text">{step.title}</h3>
      <p className="mt-1 text-sm font-bold text-muted">{step.subtitle}</p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white">
        <div className="h-full rounded-full bg-grape" style={{ width: `${step.progress}%` }} />
      </div>
    </article>
  );
}

function DecisionSimulator({
  copy,
  fmt,
  answers,
}: {
  copy: DashboardCopy;
  fmt: (value: number) => string;
  answers: HealthAnswers | null;
}) {
  const { locale } = useLanguage();
  const [monthlySaving, setMonthlySaving] = useState(900);
  const [years, setYears] = useState(15);
  const [overpayment, setOverpayment] = useState(400);

  const simulation = useMemo(() => {
    // The user's own expenses and savings once they ran the Health Check;
    // a sample household until then (this is a what-if simulator).
    const monthlyExpenses = answers ? answers.monthlyExpenses : mockUser.monthlyExpenses;
    const savings = answers ? answers.savings : mockUser.savings;
    const emergencyTarget = monthlyExpenses * 6;
    const emergencyGap = Math.max(emergencyTarget - savings, 0);
    const monthsToEmergency = Math.max(1, Math.ceil(emergencyGap / monthlySaving));
    const monthlyRate = 0.055 / 12;
    const months = years * 12;
    const futureValue =
      monthlyRate === 0
        ? monthlySaving * months
        : monthlySaving * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
    const conservativeValue = monthlySaving * months;
    const estimatedInterestSaved = overpayment * 12 * Math.min(years, 12) * 0.42;
    const chartData = Array.from({ length: years + 1 }, (_, year) => {
      const month = year * 12;
      const invested =
        month === 0 ? 0 : monthlySaving * ((Math.pow(1 + monthlyRate, month) - 1) / monthlyRate);

      return {
        year: copy.simulator.yearTick(year),
        cash: monthlySaving * month,
        invest: Math.round(invested),
      };
    }).filter(
      (_, index) => index === 0 || index === years || index % Math.max(1, Math.floor(years / 5)) === 0
    );

    return {
      emergencyTarget,
      monthsToEmergency,
      futureValue,
      conservativeValue,
      estimatedInterestSaved,
      chartData,
    };
  }, [answers, copy.simulator, monthlySaving, overpayment, years]);

  return (
    <section className="rounded-lg border border-primary/10 bg-white/90 p-5 shadow-soft" aria-labelledby="sim-title">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-black uppercase text-primary">{copy.simulator.eyebrow}</p>
          <h2 id="sim-title" className="mt-1 text-2xl font-black text-text">
            {copy.simulator.title}
          </h2>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-lg bg-success px-3 py-2 text-xs font-black uppercase text-text">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          {copy.simulator.badge}
        </span>
      </div>

      {!answers && <p className="mt-3 text-sm font-semibold text-muted">
        {locale === "pl" ? "Symulacja na przykładowych danych. Przesuń suwaki i porównaj wyniki."
          : locale === "en" ? "This simulation uses sample data. Move the sliders to compare outcomes."
          : pickLocalized(demoCopy, locale).note}
      </p>}

      <div className="mt-6 grid gap-6 2xl:grid-cols-[310px_minmax(0,1fr)]">
        <div className="space-y-5">
          <SliderControl
            id="monthly-saving"
            label={copy.simulator.monthlySaving}
            value={monthlySaving}
            min={100}
            max={2500}
            step={50}
            formatted={fmt(monthlySaving)}
            onChange={setMonthlySaving}
          />
          <SliderControl
            id="investment-years"
            label={copy.simulator.years}
            value={years}
            min={3}
            max={30}
            step={1}
            formatted={copy.simulator.yearsValue(years)}
            onChange={setYears}
          />
          <SliderControl
            id="overpayment"
            label={copy.simulator.overpayment}
            value={overpayment}
            min={0}
            max={2000}
            step={50}
            formatted={fmt(overpayment)}
            onChange={setOverpayment}
          />
        </div>

        <div className="grid gap-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <ResultTile
              icon={ShieldCheck}
              label={copy.simulator.results.emergency}
              value={copy.simulator.results.months(simulation.monthsToEmergency)}
            />
            <ResultTile icon={TrendingUp} label={copy.simulator.results.growth} value={fmt(simulation.futureValue)} />
            <ResultTile
              icon={CircleDollarSign}
              label={copy.simulator.results.overpayment}
              value={fmt(simulation.estimatedInterestSaved)}
            />
          </div>

          <GrowthChart data={simulation.chartData} labels={copy.simulator} />
        </div>
      </div>
    </section>
  );
}

function SliderControl({
  id,
  label,
  value,
  min,
  max,
  step,
  formatted,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  formatted: string;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-black text-text">
          {label}
        </label>
        <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-sm font-black text-primary">{formatted}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-3 h-2 w-full cursor-pointer"
        style={{ accentColor: "var(--cf-grape)" }}
      />
    </div>
  );
}

function ResultTile({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-primary/10 bg-background p-4">
      <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
      <p className="mt-3 text-xs font-black uppercase text-muted">{label}</p>
      <p className="mt-1 text-xl font-black text-text">{value}</p>
    </div>
  );
}

function SignalRow({
  label,
  value,
  change,
  tone,
}: {
  label: string;
  value: string;
  change: string;
  tone: string;
}) {
  return (
    <div className="flex min-h-16 items-center justify-between gap-4 rounded-lg border border-primary/10 bg-background px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: tone }} />
        <p className="font-black text-text">{label}</p>
      </div>
      <div className="text-right">
        <p className="font-black text-text">{value}</p>
        <p className="text-xs font-bold text-muted">{change}</p>
      </div>
    </div>
  );
}

function GrowthChart({
  data,
  labels,
}: {
  data: ChartDatum[];
  labels: Pick<DashboardCopy["simulator"], "chartTitle" | "chartCash" | "chartInvest">;
}) {
  const width = 640;
  const height = 260;
  const left = 46;
  const right = 20;
  const top = 24;
  const bottom = 42;
  const innerWidth = width - left - right;
  const innerHeight = height - top - bottom;
  const maxValue = Math.max(...data.map((item) => item.invest), 1);
  const pointsFor = (key: "cash" | "invest") =>
    data.map((item, index) => {
      const x = left + (index / Math.max(data.length - 1, 1)) * innerWidth;
      const y = top + innerHeight - (item[key] / maxValue) * innerHeight;
      return { ...item, x, y, value: item[key] };
    });
  const cashPoints = pointsFor("cash");
  const investPoints = pointsFor("invest");
  const line = (points: Array<{ x: number; y: number }>) =>
    points.map((point) => `${point.x},${point.y}`).join(" ");
  const area = (points: Array<{ x: number; y: number }>) =>
    `M ${points.map((point) => `${point.x} ${point.y}`).join(" L ")} L ${
      points[points.length - 1].x
    } ${top + innerHeight} L ${points[0].x} ${top + innerHeight} Z`;

  return (
    <div className="rounded-lg border border-primary/10 bg-background p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-sm font-black text-text">{labels.chartTitle}</p>
        <div className="flex flex-wrap items-center gap-3 text-xs font-black text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-chart-highlight" />
            {labels.chartCash}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-grape" />
            {labels.chartInvest}
          </span>
        </div>
      </div>
      <svg
        role="img"
        aria-label={`${labels.chartTitle}: ${labels.chartCash} vs ${labels.chartInvest}`}
        viewBox={`0 0 ${width} ${height}`}
        className="h-64 w-full"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="coachfi-cash-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--cf-chart-highlight)" stopOpacity="0.2" />
            <stop offset="100%" stopColor="var(--cf-chart-highlight)" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="coachfi-invest-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--cf-chart-1)" stopOpacity="0.26" />
            <stop offset="100%" stopColor="var(--cf-chart-1)" stopOpacity="0.04" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
          const y = top + innerHeight - tick * innerHeight;
          return (
            <g key={tick}>
              <line x1={left} x2={width - right} y1={y} y2={y} stroke="var(--cf-border-subtle)" strokeDasharray="5 6" />
              <text x={8} y={y + 4} fill="var(--cf-text-muted)" fontSize="12" fontWeight="800">
                {formatNumber((maxValue * tick) / 1000)}k
              </text>
            </g>
          );
        })}
        <path d={area(cashPoints)} fill="url(#coachfi-cash-area)" />
        <path d={area(investPoints)} fill="url(#coachfi-invest-area)" />
        <polyline points={line(cashPoints)} fill="none" stroke="var(--cf-chart-highlight)" strokeWidth="4" strokeLinecap="round" />
        <polyline points={line(investPoints)} fill="none" stroke="var(--cf-chart-1)" strokeWidth="4" strokeLinecap="round" />
        {investPoints.map((point, index) => (
          <g key={`${point.year}-${point.value}`}>
            <circle cx={point.x} cy={point.y} r="5" fill="var(--cf-chart-1)" stroke="var(--cf-bg)" strokeWidth="3" />
            <text
              x={point.x}
              y={height - 14}
              fill="var(--cf-text-muted)"
              fontSize="12"
              fontWeight="800"
              textAnchor={index === 0 ? "start" : index === investPoints.length - 1 ? "end" : "middle"}
            >
              {point.year}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function LessonCard({
  href,
  title,
  time,
  tag,
  icon: Icon,
}: {
  href: string;
  title: string;
  time: string;
  tag: string;
  icon: LucideIcon;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-16 items-center gap-3 py-3 transition hover:bg-surface-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-area-learn text-text">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-black uppercase text-primary">
          {tag} - {time}
        </span>
        <span className="mt-1 block text-base font-black leading-tight text-text">{title}</span>
      </span>
      <ArrowRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
    </Link>
  );
}
