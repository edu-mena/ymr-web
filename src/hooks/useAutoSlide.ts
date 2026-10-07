// src/hooks/useAutoSlide.ts
//
// Avanço automático de carrosséis.
// - O temporizador é reiniciado sempre que o índice muda (também após
//   navegação manual), por isso o slide seguinte nunca aparece "logo a seguir"
//   a um clique.
// - Pausa enquanto o separador está escondido.
// - `pause`/`resume` são pausas temporárias (rato/foco); `setPlaying`/
//   `togglePlaying` controlam a pausa explícita do utilizador.
import { useCallback, useEffect, useState } from "react";

export function useAutoSlide(length: number, delay = 5000, startPaused = false) {
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(startPaused);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [hidden, setHidden] = useState(
    () => typeof document !== "undefined" && document.visibilityState === "hidden"
  );

  // Se o pedido de pausa inicial mudar (ex.: prefers-reduced-motion), respeita-o.
  useEffect(() => {
    if (startPaused) setUserPaused(true);
  }, [startPaused]);

  // Mantém o índice válido quando o número de slides muda.
  useEffect(() => {
    if (length > 0 && index >= length) setIndex(0);
  }, [length, index]);

  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const running = length > 1 && !userPaused && !hoverPaused && !hidden;

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => {
      setIndex(i => (i + 1) % length);
    }, delay);
    return () => window.clearTimeout(id);
  }, [running, index, length, delay]);

  const next = useCallback(() => setIndex(i => (length ? (i + 1) % length : 0)), [length]);
  const prev = useCallback(() => setIndex(i => (length ? (i - 1 + length) % length : 0)), [length]);
  const goTo = useCallback(
    (i: number) => setIndex(length ? ((i % length) + length) % length : 0),
    [length]
  );
  const pause = useCallback(() => setHoverPaused(true), []);
  const resume = useCallback(() => setHoverPaused(false), []);
  const set = useCallback((i: number) => setIndex(i), []);
  const setPlaying = useCallback((playing: boolean) => setUserPaused(!playing), []);
  const togglePlaying = useCallback(() => setUserPaused(p => !p), []);

  return {
    index,
    setIndex: set,
    next,
    prev,
    goTo,
    pause,
    resume,
    /** false quando o utilizador pausou explicitamente. */
    isPlaying: !userPaused,
    setPlaying,
    togglePlaying,
  };
}
