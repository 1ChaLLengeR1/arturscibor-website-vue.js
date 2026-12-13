import { onBeforeUnmount, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { useStore } from "vuex";

/** Po kliknięciu linku śledzenie czeka na koniec płynnego przewijania (zapas, gdy brak `scrollend`). */
const SCROLL_LOCK_MS = 1200;

/**
 * Śledzi, która sekcja strony głównej jest na ekranie, i zapisuje jej kotwicę w Vuex
 * (`util/activeSection`) — nagłówek podkreśla na tej podstawie link, także przy zwykłym
 * przewijaniu. Sekcja jest aktywna, gdy jej górna krawędź minęła 1/3 wysokości okna.
 */
export function useSectionSpy(hashes: string[]): void {
  const store = useStore();
  const route = useRoute();

  let frame = 0;
  let lockTimer = 0;
  let locked = false;

  function setActive(hash: string | null): void {
    if (store.getters["util/activeSection"] !== hash) store.commit("util/activeSection", hash);
  }

  function measure(): void {
    frame = 0;
    if (locked) return;

    const line = window.innerHeight / 3;
    let current: string | null = null;
    for (const hash of hashes) {
      const section = document.querySelector(hash);
      if (section && section.getBoundingClientRect().top <= line) current = hash;
    }
    // Ostatnia sekcja bywa niższa od okna — na samym dole strony aktywna jest ona.
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom && hashes.length) current = hashes[hashes.length - 1];

    setActive(current);
  }

  function onScroll(): void {
    if (!frame) frame = requestAnimationFrame(measure);
  }

  function unlock(): void {
    window.clearTimeout(lockTimer);
    locked = false;
    onScroll();
  }

  // Kliknięcie linku: od razu podkreśl cel i nie przeskakuj po sekcjach mijanych po drodze.
  watch(
    () => route.hash,
    (hash) => {
      if (!hashes.includes(hash)) return;
      setActive(hash);
      locked = true;
      window.clearTimeout(lockTimer);
      lockTimer = window.setTimeout(unlock, SCROLL_LOCK_MS);
    }
  );

  onMounted(() => {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("scrollend", unlock);
    onScroll();
  });

  onBeforeUnmount(() => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    window.removeEventListener("scrollend", unlock);
    window.clearTimeout(lockTimer);
    cancelAnimationFrame(frame);
    setActive(null);
  });
}
