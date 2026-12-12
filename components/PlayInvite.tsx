"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useMode } from "@/context/ModeContext";
import { Critter } from "./animals/Critter";
import styles from "./Stage.module.css";

export function PlayInvite() {
  const { locale } = useLanguage();
  const { modeRecord } = useMode();
  if (!modeRecord || (locale !== "en" && locale !== "pl")) return null;
  const pl = locale === "pl";
  return (
    <Link href="/play" className={styles.invite}>
      <div className={styles.stage}>
        <div className={styles.copy}>
          <span className={styles.eyebrow}>{pl ? "Gra z Milą  ·  4 postacie" : "Play with Mila  ·  4 characters"}</span>
          <strong className={styles.title}>{pl ? "Ile orzeszków schowasz przed deszczem?" : "How many nuts can you stash before it rains?"}</strong>
          <span className={styles.go}>{pl ? "Zagraj z Milą" : "Play with Mila"} <ArrowRight size={18} /></span>
        </div>
        <Critter animal="squirrel" className={styles.mila} />
      </div>
    </Link>
  );
}
