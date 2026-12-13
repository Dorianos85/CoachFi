import type { Locale } from "@/lib/i18n";
import { chatErrorMessage } from "@/lib/chat-errors";

type MissionExercise = {
  prompt: string;
  question: string;
  choices: [string, string];
  correct: number;
  explanation: string;
};

const exercises: Record<"en" | "pl", Record<"concert" | "trip" | "party", MissionExercise>> = {
  pl: {
    concert: {
      prompt: "Mila, jak zaplanować budżet na koncert? Daj mi zagadkę.",
      question: "Dogrywka! Masz 180 zł. Bilet kosztuje 120 zł, a powrót 30 zł. Ile zostaje na pamiątkę?",
      choices: ["30 zł", "60 zł"],
      correct: 0,
      explanation: "180 − 120 − 30 = 30 zł. Najpierw zabezpiecz powrót. Autograf może być darmowy!",
    },
    trip: {
      prompt: "Mila, jak zaplanować budżet na wyjazd? Daj mi zagadkę.",
      question: "Walizka spakowana! Po opłaceniu noclegu i przejazdu zostaje 150 zł na 3 dni. Chcesz mieć 30 zł w zapasie. Ile możesz wydać dziennie?",
      choices: ["50 zł", "40 zł"],
      correct: 1,
      explanation: "(150 − 30) ÷ 3 = 40 zł dziennie. Zaplanuj rezerwę przed podziałem pieniędzy na dni.",
    },
    party: {
      prompt: "Mila, jak zaplanować budżet na przyjęcie? Daj mi zagadkę.",
      question: "Masz 100 zł na przyjęcie dla 5 osób. Dekoracje kosztują 20 zł. Ile zostaje na przekąski na osobę?",
      choices: ["16 zł", "20 zł"],
      correct: 0,
      explanation: "(100 − 20) ÷ 5 = 16 zł na osobę. Odejmij stałe koszty, zanim podzielisz budżet między gości.",
    },
  },
  en: {
    concert: {
      prompt: "Mila, how can I budget for a concert? Give me a puzzle.",
      question: "Encore! You have $180. The ticket costs $120 and the ride home costs $30. What's left for merch?",
      choices: ["$30", "$60"],
      correct: 0,
      explanation: "$180 − $120 − $30 = $30. Cover the ride home first. An autograph might be free!",
    },
    trip: {
      prompt: "Mila, how can I budget for a trip? Give me a puzzle.",
      question: "Bags packed! After travel and lodging you have $150 for 3 days. You want $30 in reserve. How much can you spend per day?",
      choices: ["$50", "$40"],
      correct: 1,
      explanation: "($150 − $30) ÷ 3 = $40 per day. Set aside the reserve before dividing up the money.",
    },
    party: {
      prompt: "Mila, how can I budget for a party? Give me a puzzle.",
      question: "You have $100 for a party for 5 people. Decorations cost $20. What's left for snacks per person?",
      choices: ["$16", "$20"],
      correct: 0,
      explanation: "($100 − $20) ÷ 5 = $16 per person. Subtract fixed costs before dividing the budget among guests.",
    },
  },
};

export function missionExercise(locale: Locale, mission: string | null) {
  if (mission !== "concert" && mission !== "trip" && mission !== "party") return;
  return exercises[locale === "pl" ? "pl" : "en"][mission];
}

// Keep the order of the six quick actions in localizedContent.coach.
export const practice = {
  pl: {
    welcome: "Cześć, tu Mila! Wybierz temat albo spróbuj zagadki. Liczymy na przykładach, więc swoje dane możesz zachować dla siebie.",
    local: "Gotowe ćwiczenie · bez AI",
    offline: "Czat AI jest teraz niedostępny.",
    interrupted: "Połączenie przerwane. Odpowiedź jest niepełna.",
    consent: "AI jest wyłączona. Możesz rozwiązywać zagadki i korzystać z gotowych odpowiedzi.",
    hint: "Wybierz szybką akcję albo sprawdź się w zagadce.",
    puzzle: "Zagraj w zagadkę",
    correct: "W punkt!",
    incorrect: "Mały haczyk!",
    answers: [
      "Rok temu 20 zł wystarczało na 5 bułek po 4 zł. Dziś po 5 zł kupisz tylko 4. Tak działa spadek siły nabywczej. Inflację mierzy się na całym koszyku produktów i usług.",
      "Zagraj w powtórkę. Wybierz jeden dzień tygodnia i małą kwotę, którą możesz odłożyć po opłaceniu potrzeb. Po tygodniu sprawdź, czy da się to powtórzyć.",
      "Pralka psuje się dzień przed wypłatą. Co pokryje naprawę? Fundusz awaryjny to rezerwa na takie niespodzianki. Zapisz przykład jednej z nich i oszacuj koszt.",
      "Pobawcie się w sklep. Daj dziecku 10 papierowych monet i wyceń trzy rzeczy na 3, 5 i 6 monet. Które dwie kupi, a z czego zrezygnuje?",
      "Stała stopa pozostaje taka sama przez ustalony okres. Zmienna może wzrosnąć lub spaść. Wymyśl ratę i sprawdź, co stanie się z budżetem, jeśli wzrośnie o 100 zł.",
      "Nieużywany abonament za 20 zł miesięcznie kosztuje 240 zł rocznie. Zerknij na jedną cykliczną opłatę. Czy dziś też byłaby warta tej ceny?",
    ],
  },
  en: {
    welcome: "Hi, I'm Mila! Pick a topic or try a puzzle. We'll use examples so you can keep your own numbers private.",
    local: "Practice · prewritten, no AI",
    offline: "AI chat is currently unavailable.",
    interrupted: "Connection lost. This answer is incomplete.",
    consent: "AI is off. You can still solve puzzles and explore prewritten answers.",
    hint: "Pick a quick action or test yourself with a puzzle.",
    puzzle: "Try a puzzle",
    correct: "Nailed it!",
    incorrect: "Here's the catch!",
    answers: [
      "Last year $20 bought five $4 sandwiches. At $5 each, the same $20 buys only four. That's a loss of purchasing power. Inflation measures price changes across a whole basket of goods and services.",
      "Try a repeat challenge. Choose a day and a small amount you can set aside after covering essentials. Check next week whether you can repeat it.",
      "The washing machine breaks the day before payday. How would you cover the repair? An emergency fund is a reserve for surprises like this. Name one and estimate the cost.",
      "Play store. Hand your child 10 paper coins and price three items at 3, 5 and 6 coins. Which two can they buy and what would they give up?",
      "A fixed rate stays the same for an agreed period. A variable rate can rise or fall. Imagine a monthly payment and see what happens to a sample budget if it goes up by $100.",
      "An unused $20 monthly subscription costs $240 a year. Pick one recurring charge. Would you still pay that price today?",
    ],
  },
};

export type ChatTurn = { role: "user" | "assistant"; content: string };

export async function readCoachReply(
  message: string, locale: Locale, history: ChatTurn[], signal: AbortSignal, onText: (text: string) => void,
): Promise<"live" | "offline" | "interrupted" | "configuration" | "unavailable"> {
  let text = "";
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-CoachFI-Consent": "ai-coach" },
      body: JSON.stringify({ message, history, locale }),
      signal,
    });
    if (res.status === 503 && res.headers.get("Content-Type")?.startsWith("application/json")) {
      const error = await res.json();
      if (error?.fallback === true) {
        return error.error === chatErrorMessage("configuration", locale) ? "configuration" : "unavailable";
      }
    }
    if (!res.ok || !res.body || !res.headers.get("Content-Type")?.startsWith("text/plain") ||
      res.headers.get("X-CoachFI-Provider") === "fallback" || res.headers.get("X-CoachFI-Model") === "predefined") {
      return "offline";
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      const chunk = decoder.decode(value, { stream: !done });
      if (chunk) {
        text += chunk;
        if (text.trim()) onText(text);
      }
      if (done) break;
    }
    return text.trim() ? "live" : "offline";
  } catch {
    return text.trim() ? "interrupted" : "offline";
  }
}
