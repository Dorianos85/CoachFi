import { useEffect, useRef } from "react";

// Also works with the exit animations in the onboarding and consent dialogs.
export function useModalFocus(open: boolean, close?: () => void) {
  const panel = useRef<HTMLElement | null>(null);
  const dismiss = useRef(close);
  dismiss.current = close;
  useEffect(() => {
    const node = panel.current;
    if (!node || !open) return;
    const previous = document.activeElement;
    const controls = () => Array.from(node.querySelectorAll<HTMLElement>(
      "button:not(:disabled),input:not(:disabled),a[href],select,textarea,[tabindex='0']"
    )).filter(el => el.getClientRects().length);
    if (!node.contains(previous)) node.focus({preventScroll:true});
    function keyboard(e: KeyboardEvent) {
      if (e.key === "Escape" && dismiss.current) {
        e.preventDefault();
        dismiss.current();
      }
      if (e.key !== "Tab") return;
      const items = controls();
      const last = items[items.length-1];
      if (!items.length || !items.includes(document.activeElement as HTMLElement) ||
        document.activeElement === (e.shiftKey ? items[0] : last)) {
        e.preventDefault();
        (e.shiftKey ? last : items[0])?.focus();
      }
    }
    document.addEventListener("keydown",keyboard);
    return () => {
      document.removeEventListener("keydown",keyboard);
      if (previous instanceof HTMLElement && previous.isConnected && node.contains(document.activeElement)) {
        previous.focus({preventScroll:true});
      }
    };
  },[open]);
  return (node: HTMLElement | null) => { panel.current = node; };
}
