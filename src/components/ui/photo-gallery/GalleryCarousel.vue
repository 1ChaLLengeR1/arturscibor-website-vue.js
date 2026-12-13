<template>
  <div class="carousel" role="group" aria-roledescription="carousel" :aria-label="label">
    <ul ref="track" class="carousel__slides" @scroll.passive="onScroll">
      <li
        v-for="(image, index) in images"
        :key="image.key"
        class="carousel__slide"
        :class="{ 'carousel__slide--active': index === active }"
      >
        <img :src="image.url" :alt="image.alt" loading="lazy" draggable="false" />
      </li>
    </ul>

    <div v-if="images.length > 1" class="carousel__pagination">
      <div class="carousel__dots">
        <button
          v-for="(image, index) in images"
          :key="image.key"
          type="button"
          class="carousel__dot"
          :class="{ 'carousel__dot--active': index === active }"
          :aria-label="t('gallery.goTo', { number: index + 1 })"
          :aria-current="index === active ? 'true' : undefined"
          @click="goTo(index)"
        ></button>
      </div>
      <p class="carousel__counter" aria-live="polite">{{ active + 1 }} / {{ images.length }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import type { GalleryImage } from "./types";

/**
 * Figma: „Galeria projektu / Karuzela (mobile)". Karuzela przesuwana palcem (natywne
 * przewijanie z przyciąganiem), z widocznym brzegiem następnego zdjęcia, kropkami i licznikiem.
 *
 * Żeby zdjęcia dochodziły do krawędzi ekranu, rodzic daje komponentowi ujemny margines
 * i tę samą wartość w zmiennej `--gallery-inset` (wcięcie pierwszego i ostatniego slajdu).
 */
defineProps<{
  images: GalleryImage[];
  /** Nazwa galerii dla czytników ekranu. */
  label: string;
}>();

const { t } = useI18n();

const track = ref<HTMLElement | null>(null);
const active = ref(0);

function slideOffsets(): number[] {
  if (!track.value) return [];
  const first = track.value.firstElementChild as HTMLElement | null;
  const start = first?.offsetLeft ?? 0;
  return Array.from(track.value.children, (slide) => (slide as HTMLElement).offsetLeft - start);
}

function onScroll(): void {
  if (!track.value) return;
  const position = track.value.scrollLeft;
  // Koniec przewijania = ostatni slajd, nawet jeśli nie dojechał do lewej krawędzi.
  const atEnd = position + track.value.clientWidth >= track.value.scrollWidth - 2;
  const offsets = slideOffsets();
  let nearest = 0;
  offsets.forEach((offset, index) => {
    if (Math.abs(offset - position) < Math.abs(offsets[nearest] - position)) nearest = index;
  });
  active.value = atEnd ? offsets.length - 1 : nearest;
}

function goTo(index: number): void {
  track.value?.scrollTo({ left: slideOffsets()[index] ?? 0, behavior: "smooth" });
}

watch(
  () => track.value?.children.length,
  () => {
    active.value = 0;
    track.value?.scrollTo({ left: 0 });
  }
);
</script>

<style lang="scss" scoped>
.carousel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.875rem;
  font-family: var(--font-sans);
}

.carousel__slides {
  display: flex;
  gap: 0.75rem;
  width: 100%;
  // Zapas w pionie na cień zdjęć (przewijany kontener przycina to, co wystaje).
  padding: 0.25rem var(--gallery-inset, 0px) 1.25rem;
  overflow-x: auto;
  list-style: none;
  scroll-padding-inline: var(--gallery-inset, 0px);
  scroll-snap-type: x mandatory;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.carousel__slide {
  // Węższy od widoku o brzeg następnego zdjęcia; na szerokich ekranach nie rośnie bez końca.
  flex: 0 0 min(calc(100% - 1rem), 45rem);
  aspect-ratio: 326 / 155;
  overflow: hidden;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  box-shadow: var(--shadow-photo);
  opacity: 0.7;
  scroll-snap-align: start;
  transition: opacity 0.3s;

  &--active {
    opacity: 1;
  }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
  }
}

.carousel__pagination {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.carousel__dots {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

.carousel__dot {
  position: relative;
  width: 0.5rem;
  height: 0.5rem;
  background: var(--color-surface);
  border-radius: 999px;
  cursor: pointer;
  transition: width 0.3s, background-color 0.3s;

  // Większy obszar dotyku niż sama kropka.
  &::after {
    position: absolute;
    inset: -0.75rem -0.1875rem;
    content: "";
  }

  &--active {
    width: 1.375rem;
    background: var(--color-primary);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 3px;
  }
}

.carousel__counter {
  color: var(--color-text-muted);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
}
</style>
