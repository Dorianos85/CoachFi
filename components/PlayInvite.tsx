"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Music2, Play, Sparkle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useMode } from "@/context/ModeContext";
import { Critter, Food } from "./animals/Critter";
import styles from "./PlayInvite.module.css";

export function PlayInvite() {
  const { locale } = useLanguage();
  const { modeRecord, selectKidsMode } = useMode();
  const kids = usePathname() === "/kids";
  if (!modeRecord || (locale !== "en" && locale !== "pl")) return null;
  const pl = locale === "pl";
  return (
    <div className={styles.games}>
      <Link href="/play" className={styles.main} onNavigate={() => { if (kids && modeRecord.mode !== "kids") selectKidsMode(); }}>
        <span className={styles.copy}>
          <span className={styles.label}>{pl ? "Zapasy z Milą" : "Stash Dash with Mila"}</span>
          <strong>{pl ? "Schowaj 8 orzeszków przed deszczem!" : "Stash 8 nuts before the rain!"}</strong>
          <span className={styles.go}><Play size={15} fill="currentColor" aria-hidden />{pl ? "Zagraj z Milą" : "Play with Mila"}</span>
        </span>
        <span className={styles.scene} aria-hidden>
          <Sparkle className={styles.star} size={19} fill="currentColor" />
          <Food animal="squirrel" className={styles.nut} />
          <Critter animal="squirrel" className={styles.hero} />
          <Critter animal="bee" className={styles.bee} />
        </span>
      </Link>
      {!kids && modeRecord.mode === "adult" && (
        <Link href="/stories" className={styles.story}>
          <Music2 size={20} aria-hidden />
          <strong>{pl ? "Koncert pod gwiazdami" : "Under the Stars"}</strong>
          <span>{pl ? "3 decyzje" : "3 choices"}</span>
          <ArrowRight size={18} aria-hidden />
        </Link>
      )}
    </div>
  );
}
