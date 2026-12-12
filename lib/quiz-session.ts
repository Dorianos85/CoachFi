import { getAllQuestions, getQuestionById, type UnifiedQuestion } from "@/lib/allQuestions";
import type { Locale } from "@/lib/i18n";
import { STAGE_QUESTION_IDS } from "@/lib/learningProgress";

const stages = new Map([
  ["mindset", "money-mindset"], ["saving", "saving-habit"], ["inflation", "inflation"],
  ["credit", "credit-rates"], ["emergency", "emergency-fund"], ["investing", "long-term-investing"],
  ["retirement", "retirement"], ["family", "family-plan"],
]);

export function quizQuestionsFor(locale: Locale, topic?: string, startId?: string) {
  const stage = topic && stages.get(topic);
  if (stage) {
    return STAGE_QUESTION_IDS[stage]
      .map(id => getQuestionById(id, locale))
      .filter((question): question is UnifiedQuestion => !!question);
  }
  const pool = getAllQuestions(locale);
  const first = pool.findIndex(q => q.id === startId);
  if (first >= 0) return [...pool.slice(first), ...pool.slice(0, first)].slice(0, 4);
  for (let i = 0; i < 4; i++) {
    const index = i + Math.floor(Math.random() * (pool.length - i));
    [pool[i], pool[index]] = [pool[index], pool[i]];
  }
  return pool.slice(0, 4);
}

// Each question contributes exactly one answer, even when the learner retries it.
export function submitQuizAnswer(firstAnswers: readonly boolean[], index: number, correct: boolean) {
  return index === firstAnswers.length ? [...firstAnswers, correct] : firstAnswers;
}

// A local UX limit, not a server-side entitlement. Keep only the current UTC day.
export function claimQuizReward(id: string) {
  const day = new Date().toISOString().slice(0, 10);
  const key = "coachfi-quiz-rewards-v1";
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    const ids: string[] = saved?.day === day && Array.isArray(saved.ids) ? saved.ids : [];
    if (ids.includes(id)) return false;
    localStorage.setItem(key, JSON.stringify({ day, ids: [...ids, id] }));
    return true;
  } catch {
    return false;
  }
}

export const quizRules: Record<Locale, string> = {
  pl: "Liczy się pierwsza odpowiedź. Za trafienie dostajesz punkty raz dziennie na pytanie. Poprawki służą nauce.",
  en: "Your first answer counts. Earn points once per question per day. Retries are for practice.",
  es: "Cuenta la primera respuesta. Ganas puntos una vez al día por pregunta. Repite para practicar.",
  fr: "Seule la première réponse compte. Gagnez des points une fois par question et par jour. Réessayez pour apprendre.",
  ja: "最初の回答が得点になります。ポイントは各問題につき1日1回。再挑戦は練習です。",
  zh: "只计算第一次回答。每道题每天只能获得一次积分。重试用于练习。",
  hi: "पहला जवाब ही गिना जाता है। हर सवाल के लिए दिन में एक बार अंक मिलते हैं। दोबारा कोशिश अभ्यास के लिए है।",
  "pt-BR": "Vale a primeira resposta. Ganhe pontos uma vez por pergunta por dia. Tente de novo para praticar.",
  tr: "İlk yanıt sayılır. Her soru için günde bir kez puan kazanırsın. Tekrarlar alıştırma içindir.",
};
