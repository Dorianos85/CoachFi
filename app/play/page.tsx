"use client";

import { ArrowLeft, ArrowRight, CloudRain, Pause, Play, RotateCcw } from "lucide-react";
import Link from "next/link";
import { memo, useEffect, useRef, useState } from "react";
import { Critter, Food, type Animal } from "@/components/animals/Critter";
import { Habitat, Stash } from "@/components/animals/Habitat";
import { useLanguage } from "@/context/LanguageContext";
import { useMode } from "@/context/ModeContext";
import { capacity, goal, move, season, startGame, tick } from "@/lib/reserves";
import s from "./game.module.css";

const animals: Animal[] = ["squirrel", "bee", "beaver", "camel"];
const Scenery = memo(Habitat);
const Hero = memo(Critter);
const names = {
  pl: [
    ["Wiewiórka", "Łap orzeszki i zanoś je do dziupli."],
    ["Pszczoła", "Łap krople nektaru i wracaj do ula."],
    ["Bóbr", "Zbieraj gałązki i zanoś je do żeremia."],
    ["Wielbłąd", "Łap daktyle i napełnij koszyk w oazie."],
  ],
  en: [
    ["Squirrel", "Catch nuts and take them to the hollow."],
    ["Bee", "Collect drops of nectar and fly to the hive."],
    ["Beaver", "Collect twigs and take them to the lodge."],
    ["Camel", "Catch dates and fill the basket at the oasis."],
  ],
};

export default function Game() {
  const { mode } = useMode();
  const { locale } = useLanguage();
  const pl = locale === "pl";
  const [selected, select] = useState(0);
  const animal = animals[selected];
  const roster = names[pl ? "pl" : "en"];
  const [status, setStatus] = useState<"ready" | "running" | "paused">("ready");
  const [field, setField] = useState(startGame);
  const [winners, setWinners] = useState<Animal[]>([]);
  const board = useRef<HTMLDivElement>(null);
  const won = field.saved >= goal;
  const running = status === "running" && !won;
  const ready = status === "ready";
  const seconds = Math.ceil((season-field.elapsed)/1000);
  const messages = pl ? {
    start: "Złap pierwszy skarb. Potem stuknij schowek po lewej!",
    catch: "Mam! Jeszcze jeden czy wracamy do schowka?",
    full: "Więcej nie uniesiemy! W lewo do schowka.",
    save: "Bezpieczne! Teraz nawet ulewa nam niestraszna.",
    rain: "Plusk! Jedna sztuka uciekła. Schowane ocalały.",
    safe: "Pada, a nasz zapas suchutki. Przybij piątkę!",
  } : {
    start: "Stand under the loot. Then tap the stash on the left!",
    catch: "Got it! One more or back to the stash?",
    full: "All full! To the stash on the left!",
    save: "Safe and snug! Bring on the rain.",
    rain: "Splash! Lost one. Your stash is still safe.",
    safe: "Rain outside, dry inside. High five!",
  };

  useEffect(() => {
    if (won) setWinners(prev => prev.includes(animal) ? prev : [...prev, animal]);
  }, [won, animal]);

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let frame: number;
    function animate(now: number) {
      const dt = Math.min(now - last, 80);
      if (dt >= 25) {
        const sample = Math.random();
        setField(prev => tick(prev, dt, () => sample));
        last = now;
      }
      frame = requestAnimationFrame(animate);
    }
    function key(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target instanceof HTMLInputElement ||
          (e.target instanceof Element && e.target.closest('[role="dialog"],select,textarea'))) return;
      if (e.key === "Escape") setStatus("paused");
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const step = e.key === "ArrowLeft" ? -1 : 1;
        setField(prev => move(prev, prev.lane + step));
      }
    }
    function pause() { setStatus("paused"); }
    frame = requestAnimationFrame(animate);
    window.addEventListener("keydown", key);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", pause);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", key);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [running]);

  function begin() {
    setStatus("running");
    requestAnimationFrame(() => board.current?.scrollIntoView({ block: "center" }));
  }

  function reset() {
    setStatus("ready");
    setField(startGame());
  }

  if (!mode) return null;
  return (
    <div className={s.game} lang={pl ? "pl" : "en"}>
      <div className={s.top}>
        <h1>{pl ? "Zapasy z Milą" : "Stash Dash with Mila"}</h1>
        {ready ? <Link href={mode === "kids" ? "/kids" : "/"}>{pl ? "Wróć" : "Back"}</Link> :
          <button onClick={reset}><RotateCcw size={16}/> {pl ? "Od nowa" : "Restart"}</button>}
      </div>
      {ready && <div className={s.roster}>
        {animals.map((a, i) => <button key={a} aria-pressed={a === animal} onClick={() => select(i)}>
          <Critter animal={a} className={s.portrait}/>
          <span>{winners.includes(a) ? "★ " : ""}{roster[i][0]}</span>
        </button>)}
      </div>}
      <div className={s.frame} ref={board}>
        <div className={s.stats}>
          <div><Stash animal={animal}/><span>{pl ? "Schowane" : "Saved"}</span><b>{field.saved}/{goal}</b></div>
          <div><Food animal={animal}/><span>{pl ? "Niesiesz" : "Carry"}</span><b>{field.carried}/{capacity}</b></div>
          <div><CloudRain size={21}/><span>{pl ? "Deszcz" : "Rain"}</span><b>{seconds} s</b></div>
        </div>
        <div className={s.board} data-rain={field.spawned > 10 && field.elapsed < 900}>
          <div className={s.scene}><Scenery animal={animal}/></div>
          {field.drops.map(drop => <div key={drop.id} className={s.food} style={{left:(drop.lane*20+10)+"%", top:(drop.progress*82+3)+"%"}}>
            <Food animal={animal}/>
          </div>)}
          <div className={s.home}><Stash animal={animal}/></div>
          <div className={s.player} style={{left: (field.lane*20+10)+"%"}}>
            <Hero animal={animal}/>
            {!!field.carried && <b key={field.carried}>{field.carried}</b>}
          </div>
          {running ? [0,1,2,3,4].map(i =>
            <button key={i} className={s.lane} style={{left:i*20+"%"}} aria-label={i ? (pl ? "Tor " : "Lane ")+i : (pl ? "Schowaj" : "Stash")}
              onClick={() => setField(prev => move(prev,i))}/>) :
            <div className={s.modal}>
              <strong>{won ? (pl ? "Zapas gotowy!" : "Stash complete!") : ready ? roster[selected][1] : (pl ? "Przerwa" : "Paused")}</strong>
              {ready && <p>{pl ? "Schowaj 8 sztuk. Deszcz zabiera jedną z niesionych." : "Save 8 items. Rain takes one unsaved item."}</p>}
              {won && <p>{pl ? `W schowku: ${field.saved}. Deszcz zabrał: ${field.lost}. Kto zbiera następny?` : `Saved: ${field.saved}. Lost to rain: ${field.lost}. Who’s up next?`}</p>}
              <button onClick={won ? reset : begin}><Play size={16} fill="currentColor"/>{won ? (pl ? "Zmień postać" : "Choose another") : ready ? (pl ? "Graj" : "Play") : (pl ? "Wznów" : "Resume")}</button>
            </div>}
        </div>
        <div className={s.tip} role="status">
          <img alt="Mila" src={won || field.event === "save" ? "/brand/mila/mila-head-happy.svg" : "/brand/mila/mila-head-talk.svg"} width={50} height={50}/>
          <span>{won ? (pl ? "Tak działa oszczędzanie. Co chcesz odłożyć na później?" : "That’s saving! What would you like to put aside for later?") :
            ready ? (pl ? "Wybierz bohatera. Stukaj w tory lub użyj strzałek." : "Choose a hero. Tap the lanes or use arrow keys.") :
            messages[field.event]}</span>
        </div>
        {running && <div className={s.controls}>
          <button onClick={() => setField(prev => move(prev, prev.lane-1))} aria-label={pl ? "W lewo" : "Left"}><ArrowLeft/></button>
          <button onClick={() => setField(prev => move(prev, 0))}>{pl ? "Do schowka" : "Stash it"}</button>
          <button onClick={() => setField(prev => move(prev, prev.lane+1))} aria-label={pl ? "W prawo" : "Right"}><ArrowRight/></button>
          <button aria-label={pl ? "Pauza" : "Pause"} onClick={() => setStatus("paused")}><Pause/></button>
        </div>}
      </div>
      {(won || ready) && mode === "adult" && <Link className={s.bonus} href="/stories">{pl ? "Gra dla dorosłych · Budżet na koncert" : "Adult game · Budget for a concert"} <ArrowRight size={17}/></Link>}
    </div>
  );
}
