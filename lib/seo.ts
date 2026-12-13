import type { Metadata } from "next";

export const siteUrl = "https://coachfiai.com";
export const guidePaths = {
  pl: "/pl/jak-nauczyc-dziecko-oszczedzania",
  en: "/en/teaching-kids-to-save",
} as const;

export const publicPages = {
  "/": {
    title: "Learn personal finance with Mila",
    description: "Coach FI helps adults and families build saving habits, practice budgeting and learn about money through short lessons, quizzes and games with Mila.",
  },
  "/play": {
    title: "Stash Dash with Mila · A saving game for kids",
    description: "Catch nuts as a squirrel and carry them to the hollow before the rain. Choose a bee, beaver or camel to try a different habitat through three levels.",
  },
  "/learn": {
    title: "Personal finance lessons · 8 stages",
    description: "Practice saving, budgeting, inflation, credit and long-term planning in eight short stages. Use quizzes and reviews to remember what you learn.",
  },
  "/kids": {
    title: "Money lessons and games for kids",
    description: "Explore needs and wants, pocket money and saving goals. Play with Mila and collect stars by completing short lessons.",
  },
  "/stories": {
    title: "Budget games · A concert, trip and birthday party",
    description: "Make three spending decisions in interactive stories with Mila. Stay within budget and see how your choices change the outcome.",
  },
} as const;

export function isSavingGuide(path: string) {
  return path === guidePaths.pl || path === guidePaths.en;
}

const socialImage = "/coach-fi-preview.jpg";

export function pageMetadata(path: string, title: string, description: string, language = "en"): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website", siteName: "Coach FI", url: path, title, description,
      locale: language === "pl" ? "pl_PL" : "en_US",
      images: [{ url: socialImage, width: 1200, height: 630, alt: "Coach FI · Learn about money with Mila" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [socialImage] },
  };
}

export function guideMetadata(lang: keyof typeof guidePaths): Metadata {
  const title = lang === "pl" ? "Jak nauczyć dziecko oszczędzania?" : "How do you teach kids to save?";
  const description = lang === "pl"
    ? "Przećwicz oszczędzanie z dzieckiem. Plan na cztery tygodnie, przykłady z kieszonkowym i gra z Milą."
    : "Teach your child to save with a four-week allowance plan, examples and a game with Mila.";
  const path = guidePaths[lang];
  return {
    ...pageMetadata(path, title, description, lang),
    alternates: { canonical: path, languages: { ...guidePaths, "x-default": guidePaths.en } },
    openGraph: {
      ...pageMetadata(path, title, description, lang).openGraph,
      type: "article",
      alternateLocale: lang === "pl" ? "en_US" : "pl_PL",
    },
  };
}
