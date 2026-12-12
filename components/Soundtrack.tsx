"use client";

import { Music2, Pause, Play, Volume1, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useVoice } from "@/context/VoiceContext";
import { isVoiceConversationOpen, subscribeSignInProgress } from "@/lib/signInGate";
import styles from "./Soundtrack.module.css";

const tracks = {
  game: { title: "Hazelnut Hop", url: "/music/hazelnut-hop.mp3" },
  study: { title: "Willow · A4 = 432 Hz", url: "/music/willow-432.mp3" },
};
type Kind = keyof typeof tracks;
const AudioState = createContext<{
  kind?: Kind;
  pending: boolean;
  enabled: boolean;
  error: boolean;
  hold: boolean;
  setGamePaused: (paused: boolean) => void;
  volume: number;
  changeVolume: (volume: number) => void;
  toggle: () => void;
} | null>(null);

function routeMusic(path: string): Kind | undefined {
  if (path === "/play" || path === "/stories") return "game";
  if (/^\/(learn|challenge|quiz|cards|review|kids)(\/|$)/.test(path)) return "study";
}

export function SoundtrackProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  const kind = routeMusic(path);
  const { isPlaying, isLoading } = useVoice();
  const talking = useSyncExternalStore(subscribeSignInProgress, isVoiceConversationOpen, () => false);
  const [gamePaused, setGamePaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const [volume, setVolume] = useState(35);
  const player = useRef<{ context: AudioContext; gain: GainNode; request: AbortController } | null>(null);
  const hold = hidden || talking || isLoading || isPlaying || gamePaused;

  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  function release() {
    const current = player.current;
    player.current = null;
    current?.request.abort();
    if (current) void current.context.close().catch(() => {});
  }

  useEffect(() => {
    setEnabled(false);
    setPending(false);
    setError(false);
    try {
      const value = Number(localStorage.getItem("coachfi-music-" + kind) ?? 35);
      setVolume(value >= 0 && value <= 100 ? value : 35);
    } catch { setVolume(35); }
    return release;
  }, [kind]);

  useEffect(() => {
    const current = player.current;
    if (!current) return;
    if (!enabled || hold) void current.context.suspend().catch(() => {});
    else void current.context.resume().catch(() => {
      if (player.current === current) {
        setEnabled(false);
        setError(true);
        release();
      }
    });
  }, [enabled, hold]);

  async function toggle() {
    if (!kind) return;
    setError(false);
    if (pending) {
      release();
      setEnabled(false);
      setPending(false);
      return;
    }
    if (player.current) {
      setEnabled(!enabled);
      return;
    }
    setPending(true);
    setEnabled(true);
    const request = new AbortController();
    try {
      const context = new AudioContext();
      const gain = context.createGain();
      player.current = { context, gain, request };
      gain.gain.value = volume / 100;
      gain.connect(context.destination);
      // Unlock playback on the user gesture, before any network wait.
      if (!hold) await context.resume();
      const response = await fetch(tracks[kind].url, {signal: request.signal});
      if (!response.ok) throw new Error("Audio unavailable");
      const data = await context.decodeAudioData(await response.arrayBuffer());
      if (request.signal.aborted) return;
      const source = context.createBufferSource();
      source.buffer = data;
      source.loop = true;
      source.connect(gain);
      source.start();
      setPending(false);
    } catch {
      if (request.signal.aborted) return;
      release();
      setPending(false);
      setEnabled(false);
      setError(true);
    }
  }

  function changeVolume(value: number) {
    setVolume(value);
    const current = player.current;
    if (current) current.gain.gain.setTargetAtTime(value / 100, current.context.currentTime, .02);
    try { localStorage.setItem("coachfi-music-" + kind, String(value)); } catch {}
  }

  return <AudioState.Provider value={{kind, pending, enabled, hold, error, setGamePaused, volume, changeVolume, toggle}}>
    {children}
  </AudioState.Provider>;
}

export function Soundtrack({ kind, paused = false }: { kind: Kind; paused?: boolean }) {
  const { locale } = useLanguage();
  const audio = useContext(AudioState);
  const [open, setOpen] = useState(false);
  const pl = locale === "pl";
  const label = kind === "game" ? (pl ? "Muzyka do gry" : "Game music") : (pl ? "Muzyka do nauki" : "Study music");
  const wrap = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const id = useId();
  const setPaused = audio?.setGamePaused;
  useEffect(() => {
    setPaused?.(paused);
    return () => setPaused?.(false);
  }, [paused, setPaused]);
  useEffect(() => {
    if (!open) return;
    function close(e: Event) {
      if (e.target instanceof Node && !wrap.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, [open]);
  if (!audio || audio.kind !== kind) return null;
  const closePanel = () => { setOpen(false); toggle.current?.focus(); };
  return <div ref={wrap} className={styles.wrap} onKeyDown={e => {
    if (open && e.key === "Escape") { e.stopPropagation(); closePanel(); }
  }}>
    <button ref={toggle} type="button" className={styles.icon} data-on={audio.enabled && !audio.hold}
      title={label} aria-label={label} aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
      <Music2 size={20} aria-hidden />
    </button>
    {open && <div className={styles.panel} id={id} role="group" aria-label={label}>
      <div className={styles.row}>
        <div><small>{label}</small><strong>{tracks[kind].title}</strong></div>
        <button type="button" onClick={closePanel} aria-label={pl ? "Zamknij" : "Close"}><X size={18}/></button>
      </div>
      <button type="button" className={styles.action} onClick={audio.toggle}>
        {audio.enabled ? <Pause size={17}/> : <Play size={17}/>}
        {audio.pending ? (pl ? "Anuluj ładowanie" : "Cancel loading") : audio.enabled ? (pl ? "Wyłącz muzykę" : "Stop music") : (pl ? "Włącz muzykę" : "Play music")}
      </button>
      <label className={styles.row}><Volume1 size={19}/><input aria-label={pl ? "Głośność muzyki" : "Music volume"} type="range" min="0" max="100" value={audio.volume} onChange={e=>audio.changeVolume(+e.target.value)}/>{audio.volume}%</label>
      <div role="status">{audio.error ? (pl ? "Nie udało się odtworzyć. Spróbuj ponownie." : "Could not play. Try again.") :
        audio.enabled && audio.hold ? (pl ? "Muzyka wstrzymana" : "Music paused") : null}</div>
    </div>}
  </div>;
}
