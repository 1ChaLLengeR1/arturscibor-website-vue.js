import { nextTick, watch, type Ref, type WatchSource } from "vue";

const DURATION_MS = 380;
const EASING = "cubic-bezier(0.4, 0, 0.2, 1)";

/**
 * Płynna zmiana wysokości elementu, gdy zmienia się jego treść (rozwijanie / zwijanie).
 * Mierzy wysokość przed zmianą `source` i po niej, a różnicę animuje — treść może być
 * dowolna, bez stałej `max-height`. Przy systemowym „ogranicz ruch" zmiana jest natychmiastowa.
 */
export function useHeightTransition(element: Ref<HTMLElement | null>, source: WatchSource): void {
  watch(
    source,
    async () => {
      const el = element.value;
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // `flush: "pre"` — DOM ma jeszcze starą treść.
      el.getAnimations().forEach((animation) => animation.cancel());
      const from = el.offsetHeight;
      await nextTick();
      const to = el.offsetHeight;
      if (from === to) return;

      el.style.overflow = "hidden";
      const animation = el.animate(
        [
          { height: `${from}px`, opacity: 0.6 },
          { height: `${to}px`, opacity: 1 },
        ],
        { duration: DURATION_MS, easing: EASING }
      );
      const done = () => {
        el.style.overflow = "";
      };
      animation.finished.then(done, done);
    },
    { flush: "pre" }
  );
}
