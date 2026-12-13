import { ArrowRight, ArrowUpRight, BookOpen, ChevronDown, Globe2, Play, Sparkle } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/Logo";
import { MilaFace } from "@/components/MilaFace";
import { guidePaths, siteUrl } from "@/lib/seo";
import s from "./SavingGuide.module.css";

export const savingGuideFaq = {
  pl: [
    {
      question: "Ile kieszonkowego dziecko powinno odkładać?",
      answer: "Ustalcie kwotę, którą dziecko może odłożyć kilka razy z rzędu. Przy 10 zł kieszonkowego porównajcie dwa plany. Po 2 zł uzbieracie 20 zł w 10 tygodni, a po 5 zł w 4 tygodnie. Zapytaj, ile dziecko chce mieć na bieżące wydatki.",
    },
    {
      question: "Jak ćwiczyć bez prawdziwych pieniędzy?",
      answer: "Wytnijcie dziesięć papierowych monet. W domowym sklepie naklejka kosztuje trzy monety, a latawiec osiem. Czy po zakupie naklejki wystarczy na latawiec? Zostanie siedem monet, więc zabraknie jednej. Poproś dziecko o nowy plan.",
    },
    {
      question: "Co zrobić, jeśli dziecko wyda całe kieszonkowe?",
      answer: "Zapytaj, co sprawiło mu radość i czy nadal chce zbierać na ten sam cel. Policzcie, o ile przesunie się zakup, jeśli ten tydzień pominiecie. Przy kolejnym kieszonkowym pozwól dziecku najpierw zasilić słoik.",
    },
  ],
  en: [
    {
      question: "How much of an allowance should a child save?",
      answer: "Pick an amount your child can set aside several times in a row. With a $5 weekly allowance, compare two plans. Saving $1 a week buys a $12 kite in 12 weeks. Saving $3 takes 4 weeks. Ask how much they want to keep for spending along the way.",
    },
    {
      question: "Can we practice without real money?",
      answer: "Cut out ten paper coins. In your pretend shop, a sticker costs three coins and a kite costs eight. Can you still afford the kite after buying the sticker? With seven left, you’re one coin short. Ask your child to come up with a new plan.",
    },
    {
      question: "What if my child spends the whole allowance?",
      answer: "Ask what they enjoyed and whether they still want to save for the same thing. Work out how the purchase date changes if you skip a week. Next time, let your child put money in the jar first.",
    },
  ],
};

const guide = {
  pl: {
    alternate: "/en/teaching-kids-to-save",
    category: "Poradnik dla rodziców",
    title: "Jak nauczyć dziecko oszczędzania?",
    intro: "Niech dziecko wybierze mały cel. Sprawdźcie cenę, ustalcie, ile z kieszonkowego trafi co tydzień do słoika, i zaznaczajcie każdą wpłatę na rysunku. Raz w tygodniu policzcie, ile jeszcze brakuje.",
    play: "Zagraj z Milą",
    jump: "Ćwiczenie w domu",
    question: "A gdybyśmy zbierali na latawiec?",
    example: "Przykład na 4 tygodnie",
    exercise: "Latawiec za 20 zł",
    steps: [
      ["Narysujcie marzenie", "Na kartce narysujcie latawiec z czterech trójkątów. Przyklejcie rysunek do pustego słoika. Każde pole jest warte 5 zł."],
      ["Podzielcie kieszonkowe", "Z 10 zł tygodniowo dziecko wkłada 5 zł do słoika i zostawia 5 zł na własne wydatki. Po każdej wpłacie koloruje jeden trójkąt."],
      ["Sprawdźcie plan w połowie drogi", "Po dwóch wpłatach w słoiku jest 10 zł. Zapytaj, ile brakuje. Kolejne dwie wpłaty po 5 zł dopełnią rysunek i dadzą razem 20 zł."],
    ],
    week: "Tydzień",
    amounts: ["5 zł", "10 zł", "15 zł", "20 zł"],
    caption: "Tyle będzie w słoiku po każdej wpłacie.",
    challenge: "Co wiewiórka wie o oszczędzaniu?",
    game: "W grze „Zapasy z Milą” złapcie z dzieckiem osiem orzechów i zanieście je do dziupli. Deszcz może zabrać jeden niesiony orzech. Te w dziupli są bezpieczne.",
    discussion: "Po rundzie zapytaj dziecko, co w domu mogłoby być taką dziuplą dla kieszonkowego.",
    lessons: "Zobacz lekcje dla dzieci",
    faq: "Pytania rodziców",
    source: "Więcej pomysłów na rozmowę o celu i podziale oszczędzania na małe kroki znajdziesz w materiale amerykańskiego Consumer Financial Protection Bureau.",
    more: "Poznaj ścieżkę nauki",
  },
  en: {
    alternate: "/pl/jak-nauczyc-dziecko-oszczedzania",
    category: "A guide for parents",
    title: "How do you teach kids to save?",
    intro: "Let your child pick a small goal. Check the price together, decide how much of each week’s allowance goes in a jar, and mark each deposit on a drawing. Once a week, count how much is left to save.",
    play: "Play with Mila",
    jump: "Try it at home",
    question: "What if we saved up for a kite?",
    example: "A four-week example",
    exercise: "The $12 kite",
    steps: [
      ["Draw the goal", "Draw a kite made of four triangles. Tape the drawing to an empty jar. Each triangle stands for $3."],
      ["Split the allowance", "From a $5 weekly allowance, your child puts $3 in the jar and keeps $2 to spend. Color in a triangle each time money goes in."],
      ["Check in halfway", "After two deposits, there’s $6 in the jar. Ask how much is left to save. Two more $3 deposits will finish the picture and bring the total to $12."],
    ],
    week: "Week",
    amounts: ["$3", "$6", "$9", "$12"],
    caption: "How much the jar holds after each deposit.",
    challenge: "What can a squirrel teach us about saving?",
    game: "In Stash Dash with Mila, help your child catch eight nuts and store them in the tree hollow. Rain can wash away one nut on the way. The nuts in the hollow stay safe.",
    discussion: "After the round, ask your child what could work like a tree hollow for their allowance at home.",
    lessons: "Explore kids’ lessons",
    faq: "Questions parents ask",
    source: "The US Consumer Financial Protection Bureau offers more ideas for talking about savings goals and breaking them into smaller steps.",
    more: "Explore the learning path",
  },
};

function Kite({ filled }: { filled: number }) {
  const panels = ["M40 40L6 40L40 7Z", "M40 40V7L74 40Z", "M40 40H74L40 92Z", "M40 40V92L6 40Z"];
  const colors = ["#f98570", "#ffcf49", "#7d67da", "#49cba4"];
  return (
    <svg aria-hidden="true" viewBox="0 0 80 100" fill="none" stroke="#382855" strokeWidth="3" strokeLinejoin="round">
      {panels.map((d, index) => <path key={d} d={d} fill={index < filled ? colors[index] : "#fffdf2"} />)}
      <circle cx="40" cy="40" r="4" fill="white" />
    </svg>
  );
}

export function SavingGuide({ lang }: { lang: "pl" | "en" }) {
  const copy = guide[lang];
  const alternate = lang === "pl" ? "en" : "pl";
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: copy.title,
    description: copy.intro,
    inLanguage: lang,
    mainEntityOfPage: siteUrl + guidePaths[lang],
    image: siteUrl + "/coach-fi-preview.jpg",
    author: { "@type": "Organization", name: "Coach FI", url: siteUrl },
  };
  return (
    <div lang={lang} className={s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, "\\u003c") }} />
      <header className={s.header}>
        <Link href="/"><Logo size="clamp(24px, 4vw, 32px)" /></Link>
        <Link lang={alternate} hrefLang={alternate} href={copy.alternate}>
          <Globe2 size={18} aria-hidden />{alternate === "en" ? "English" : "Polski"}
        </Link>
      </header>
      <main>
        <article>
          <div className={s.hero}>
            <div>
              <p className={s.tag}><BookOpen size={18} aria-hidden />{copy.category}</p>
              <h1>{copy.title}</h1>
              <p className={s.lead}>{copy.intro}</p>
              <div className={s.actions}>
                <Link className={s.primary} href="/play"><Play size={17} fill="currentColor" aria-hidden />{copy.play}</Link>
                <a href="#kite">{copy.jump}<ChevronDown size={17} aria-hidden /></a>
              </div>
            </div>
            <div className={s.art}>
              <div className={s.mila} aria-hidden><MilaFace full /></div>
              <Sparkle className={s.spark} fill="#ffdb6b" aria-hidden />
              <div className={s.flying}><Kite filled={4} /></div>
              <p>{copy.question}</p>
            </div>
          </div>

          <section className={s.lesson} id="kite">
            <div>
              <p className={s.tag}>{copy.example}</p>
              <h2>{copy.exercise}</h2>
              <ol className={s.steps}>
                {copy.steps.map(([title, detail], i) => (
                  <li key={title}>
                    <span aria-hidden>{i + 1}</span>
                    <div><h3>{title}</h3><p>{detail}</p></div>
                  </li>
                ))}
              </ol>
            </div>
            <figure className={s.chart}>
              <ol>
                {copy.amounts.map((amount, i) => (
                  <li key={amount}>
                    <span>{copy.week} {i + 1}</span>
                    <Kite filled={i + 1} />
                    <strong>{amount}</strong>
                  </li>
                ))}
              </ol>
              <figcaption>{copy.caption}</figcaption>
            </figure>
          </section>

          <section className={s.game}>
            <div>
              <h2>{copy.challenge}</h2>
              <Link href="/kids">{copy.lessons}<ArrowRight size={18} aria-hidden /></Link>
            </div>
            <div>
              <p>{copy.game}</p>
              <p>{copy.discussion}</p>
            </div>
          </section>
          <section className={s.questions}>
            <h2>{copy.faq}</h2>
            {savingGuideFaq[lang].map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}<ChevronDown aria-hidden /></summary>
                <p>{answer}</p>
              </details>
            ))}
            <p className={s.source}>
              {copy.source}{" "}
              <a lang="en" href="https://www.consumerfinance.gov/consumer-tools/money-as-you-grow/school-age-children-preteens/explore-saving/">
                School-age children and saving <ArrowUpRight size={15} aria-hidden />
              </a>
            </p>
            <Link href="/learn">{copy.more}<ArrowRight size={18} aria-hidden /></Link>
          </section>
        </article>
      </main>
    </div>
  );
}
