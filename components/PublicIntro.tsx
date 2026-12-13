import { ArrowRight, BookOpen, Play, Sparkles } from "lucide-react";
import Link from "next/link";
import { MilaFace } from "@/components/MilaFace";
import { guidePaths, publicPages, siteUrl } from "@/lib/seo";

type PublicPath = keyof typeof publicPages;
const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Coach FI",
  alternateName: "CoachFIAI",
  url: siteUrl,
  description: publicPages["/"].description,
};
const polish: Record<PublicPath, readonly [string, string]> = {
  "/": ["Finanse od podstaw z Milą", "Coach FI pomaga dorosłym i rodzinom ćwiczyć oszczędzanie, układać budżet i poznawać finanse przez krótkie lekcje, quizy i gry."],
  "/play": ["Zapasy z Milą", "Pomóż wiewiórce schować orzeszki w dziupli przed deszczem. Wybierz też pszczołę, bobra albo wielbłąda i przejdź trzy poziomy."],
  "/learn": ["Nauka finansów w 8 etapach", "Przećwicz oszczędzanie, budżet, inflację i kredyt. Krótkie lekcje, quizy i powtórki pomagają utrwalić materiał."],
  "/kids": ["Kieszonkowe, oszczędzanie i zabawa", "Poznaj różnicę między potrzebą a zachcianką, wybierz swój cel i zdobywaj gwiazdki za krótkie lekcje."],
  "/stories": ["Gry budżetowe z Milą", "Zaplanowanie koncertu, wyjazdu lub przyjęcia wymaga trzech decyzji. Zobacz, jak każda zmienia Twój budżet i przebieg historii."],
};

export function PublicIntro({ path, language, begin }: { path: PublicPath; language: string; begin?: () => void }) {
  const pl = language === "pl";
  const page = publicPages[path];
  const [title, description] = pl ? polish[path] : [page.title, page.description];
  return (
    <section className="space-y-5" aria-labelledby="public-intro-title">
      {path === "/" && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />}
      <div className="grid items-center gap-8 rounded-card border border-border-subtle bg-area-mila p-6 sm:p-9 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 text-sm font-black text-grape"><Sparkles size={18} aria-hidden /> Coach FI</p>
          <h1 id="public-intro-title" className="text-3xl font-black leading-tight text-text lg:text-5xl">{title}</h1>
          <p className="mt-4 max-w-xl text-lg font-semibold leading-relaxed text-muted">{description}</p>
          {begin && <button type="button" className="mt-5 min-h-11 rounded-button bg-primary px-4 font-black text-on-primary" onClick={begin}>
            {pl ? "Wybierz tryb i zacznij" : "Choose mode and start"}
          </button>}
        </div>
        <div className="mx-auto hidden h-52 w-full max-w-64 lg:block"><MilaFace full /></div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {path !== "/play" && <Link className="flex items-center gap-3 rounded-card border border-border-subtle bg-surface p-4 font-black text-grape hover:underline" href="/play">
          <Play className="shrink-0" size={18} aria-hidden />{pl ? "Zagraj z Milą" : "Play with Mila"}
        </Link>}
        {path !== "/learn" && <Link className="flex items-center gap-3 rounded-card border border-border-subtle bg-surface p-4 font-black text-grape hover:underline" href="/learn">
          <BookOpen className="shrink-0" size={18} aria-hidden />{pl ? "Zobacz lekcje" : "Explore lessons"}
        </Link>}
        <Link className="flex items-center gap-3 rounded-card border border-border-subtle bg-surface p-4 font-black text-grape hover:underline" href={pl ? guidePaths.pl : guidePaths.en}>
          <ArrowRight className="shrink-0" size={18} aria-hidden />{pl ? "Jak nauczyć dziecko oszczędzania?" : "How do you teach kids to save?"}
        </Link>
      </div>
    </section>
  );
}
