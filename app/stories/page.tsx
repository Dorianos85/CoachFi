"use client";

import { ArrowRight, Check, MessageCircle, RotateCcw, Smile, Wallet, Trophy, Music, TrainFront, CakeSlice, Volume2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Stage } from "@/components/Stage";
import { Soundtrack } from "@/components/Soundtrack";
import stage from "@/components/Stage.module.css";
import { VoiceButton } from "@/components/VoiceButton";
import { useConsent } from "@/context/ConsentContext";
import { useLanguage } from "@/context/LanguageContext";
import { useMode } from "@/context/ModeContext";
import { useVoice } from "@/context/VoiceContext";
import { stories } from "@/lib/milaStories";
import { alternative, outcome } from "@/lib/milaOutcome";
import s from "./play.module.css";

const icons = { concert: Music, trip: TrainFront, party: CakeSlice };

export default function Stories() {
  const { mode } = useMode();
  const { locale } = useLanguage();
  if (mode === "kids") return <Link href="/kids">{locale === "pl" ? "Wróć do trybu dzieci" : "Back to Kids Mode"}</Link>;
  if (mode !== "adult") return null;
  return <Game lang={locale === "pl" ? "pl" : "en"} />;
}

function Game({ lang }: { lang: "pl" | "en" }) {
  const pl = lang === "pl";
  const { hasOptionalConsent, openSettings } = useConsent();
  const voiceEnabled = hasOptionalConsent("voice");
  const { stop, currentText } = useVoice();
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const [feedback, setFeedback] = useState(false);
  const [wins, setWins] = useState<number[]>([]);
  const panel = useRef<HTMLDivElement>(null);
  const deck = stories[lang];
  const story = deck[index];
  const result = outcome(story, picks);
  const { cash, fun, won, choices } = result;
  const complete = picks.length === story.rounds.length;
  const roundIndex = picks.length - Number(feedback);
  const round = story.rounds[roundIndex];
  const next = deck.findIndex((_, i) => i > index && !wins.includes(i));
  const nextIndex = next >= 0 ? next : deck.findIndex((_, i) => !wins.includes(i));
  const alt = complete && !won ? alternative(story, picks) : undefined;
  const money = (n: number) => pl ? n + " zł" : (n < 0 ? "−" : "") + "$" + Math.abs(n);
  const title = complete
    ? won ? (pl ? "Mamy to!" : "We did it!") : cash < 0
      ? (pl ? "Brakuje " : "Over by ") + money(-cash)
      : (pl ? "Do celu brakuje " : "Fun points to go · ") + (story.minFun - fun)
    : round.title;
  const line = feedback ? choices[choices.length - 1].feedback : round.prompt;
  const narrationStop = useRef(stop);
  narrationStop.current = stop;
  const narrationActive = useRef(false);
  narrationActive.current = currentText === line;

  useEffect(() => () => {
    if (narrationActive.current) narrationStop.current();
  }, []);

  useEffect(() => {
    if (!voiceEnabled && currentText === line) stop();
  }, [voiceEnabled, currentText, line, stop]);

  function advance() {
    if (currentText === line) stop();
    requestAnimationFrame(() => {
      const node = panel.current;
      if (!node) return;
      node.focus({ preventScroll: true });
      const rect = node.getBoundingClientRect();
      if (rect.top < 105 || rect.bottom > innerHeight - 160) node.scrollIntoView({block:"start"});
    });
  }

  function start(i: number) {
    setIndex(i);
    setFeedback(false);
    setPicks([]);
    advance();
  }

  function choose(i: number) {
    if (feedback) return;
    const updated = [...picks, i];
    setPicks(updated);
    if (outcome(story, updated).won && !wins.includes(index)) setWins([...wins, index]);
    setFeedback(true);
    advance();
  }

  return (
    <div className={s.game} lang={lang}>
      <nav className={s.tabs} aria-label={pl ? "Odcinki" : "Episodes"}>
        {deck.map(({ id }, i) => {
          const Icon = wins.includes(i) ? Check : icons[id];
          return <button key={id} type="button" aria-current={index === i ? "step" : undefined}
            onClick={() => { if (index !== i) start(i); }}>
            <Icon size={17} aria-hidden />{(pl ? ["Koncert","Wyjazd","Urodziny"] : ["Concert","Trip","Party"])[i]}
            {wins.includes(i) && <span className="sr-only">{pl ? "Wygrana" : "Won"}</span>}
          </button>;
        })}
        <Soundtrack kind="game" />
      </nav>
      <Stage scene={story.id} happy={feedback && (!complete || won)}>
        <span className={stage.eyebrow}>{pl ? "Gra z Milą" : "Play with Mila"} · {index+1} / {deck.length}</span>
        <h1 className={stage.title}>{story.title}</h1>
        <p className={s.intro}>{story.intro}</p>
      </Stage>
      <div ref={panel} tabIndex={-1} className={s.panel} role="group" aria-label={title}>
        <div className={s.scores}>
          <div><Wallet size={19} /><span>{pl ? "Zostało" : "Left"}</span><b data-low={cash<0}>{money(cash)}</b></div>
          <div><Smile size={19}/><span>{pl ? "Frajda" : "Fun"}</span><b>{fun} / {story.minFun}</b></div>
        </div>
        <p className={s.goal}>{pl ? `Zdobądź min. ${story.minFun} pkt frajdy za maks. ${money(story.budget)}.` : `Score at least ${story.minFun} fun points without spending over ${money(story.budget)}.`}</p>
        <div key={story.id + picks.length + String(feedback)} className={s.turn} aria-live="polite">
          <div className={s.heading}>
            {won ? <Trophy size={26}/> : <span>{roundIndex+1}/{story.rounds.length}</span>}
            <h2>{title}</h2>
          </div>
          <p>{line}</p>
          <div className={s.narration}>
            {voiceEnabled ? (
              <VoiceButton
                text={line}
                locale={lang}
                variant="pill"
                label={pl ? "Posłuchaj Mili" : "Listen to Mila"}
                className="min-h-11 px-4 text-sm"
              />
            ) : (
              <button type="button" className={s.enableVoice} onClick={openSettings}>
                <Volume2 size={17} aria-hidden />{pl ? "Włącz głos Mili" : "Enable Mila’s voice"}
              </button>
            )}
          </div>
          {!feedback ? <div className={s.options}>
            {round.choices.map(({ label, cost, fun }, i) =>
              <button key={i} onClick={() => choose(i)}>
                <strong>{label}</strong>
                <span>{cost === 0 ? (pl ? "Za darmo" : "Free") : money(cost)} <b><Smile size={16}/> +{fun}</b></span>
              </button>)}
          </div> : !complete ? <>
            <p className={s.receipt}>{choices.at(-1)?.label} · {money(choices.at(-1)!.cost)} · +{choices.at(-1)?.fun} {pl ? "pkt frajdy" : "fun"}</p>
            <button className={s.primary} onClick={() => { setFeedback(false); advance(); }}>{pl ? "Co dalej?" : "What’s next?"} <ArrowRight size={18}/></button>
          </> : <>
            <div className={s.summary}>
              {choices.map((choice,i) => <div key={i}><span>{choice.label}</span><b>{money(choice.cost)}</b><span>+{choice.fun} <Smile size={15}/></span></div>)}
            </div>
            {alt ? <p><strong>{pl ? "Spróbuj inaczej. " : "Try this. "}</strong>
              {alt.changed.map(i => choices[i].label + " → " + alt.choices[i].label).join(" · ")}. {pl ? "Zostanie " : "Left over "}{money(alt.cash)} · {alt.fun} {pl ? "pkt frajdy" : "fun"}.</p> :
              <p><strong>{wins.length === deck.length ? (pl ? "Trzy wygrane! " : "Three wins! ") : ""}</strong>{story.lesson}</p>}
            <p className={s.receipt}>{story.action}</p>
            <div className={s.actions}>
              {won && nextIndex !== -1 && <button className={s.primary} onClick={() => start(nextIndex)}>{deck[nextIndex].title}<ArrowRight size={17}/></button>}
              <Link className={won && nextIndex === -1 ? s.primary : s.secondary} href={`/coach?mission=${story.id}`}><MessageCircle size={17}/>{pl ? "Przećwicz z Milą" : "Practice with Mila"}</Link>
              <button className={won ? s.secondary : s.primary} onClick={() => start(index)}><RotateCcw size={17}/>{pl ? "Zagraj ponownie" : "Play again"}</button>
            </div>
          </>}
        </div>
      </div>
    </div>
  );
}
