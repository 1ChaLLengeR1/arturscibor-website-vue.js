<template>
  <div
    class="arc"
    role="group"
    aria-roledescription="carousel"
    :aria-label="label"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerEnd"
    @pointercancel="onPointerEnd"
  >
    <div class="arc__track" aria-hidden="true"></div>

    <!-- Ramię obraca się wokół środka okręgu; zdjęcie na jego końcu obraca się odwrotnie,
         więc jedzie po łuku, ale stoi prosto. -->
    <div
      v-for="slot in slots"
      :key="slot.position"
      class="arc__arm"
      :style="{ '--theta': `${slot.theta}deg`, '--width': slot.width, '--opacity': slot.opacity }"
    >
      <div
        class="arc__photo"
        :class="{
          'arc__photo--active': slot.offset === 0,
          'arc__photo--hidden': slot.opacity === 0,
        }"
        :aria-hidden="slot.offset !== 0"
        @click="onPhotoClick(slot.position)"
      >
        <img :src="slot.image.url" :alt="slot.offset === 0 ? slot.image.alt : ''" draggable="false" />
      </div>
    </div>

    <div v-if="images.length > 1" class="arc__controls">
      <IconButton icon="chevron-left" :label="t('gallery.previous')" @click="step(-1)" />
      <IconButton icon="chevron-right" :label="t('gallery.next')" @click="step(1)" />
      <div class="arc__status">
        <p class="arc__counter" aria-live="polite">{{ counter }}</p>
        <p class="arc__hint">{{ t("gallery.hint") }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import IconButton from "../icon-button/IconButton.vue";
import type { GalleryImage } from "./types";

/**
 * Figma: „Galeria projektu / Łuk (web)". Zdjęcia leżą na ćwiartce okręgu: aktywne jest duże,
 * kolejne maleją i bledną wzdłuż łuku. Strzałki, przeciąganie i kliknięcie w boczne zdjęcie
 * obracają całość o jedno miejsce. Kółko myszy celowo nie obraca galerii — przewija stronę.
 *
 * Wszystkie wymiary są w jednostkach szerokości komponentu (`cqw`), więc galeria
 * skaluje się razem z kontenerem — wystarczy nadać jej szerokość.
 */
const props = defineProps<{
  images: GalleryImage[];
  /** Nazwa galerii dla czytników ekranu. */
  label: string;
}>();

const { t } = useI18n();

/** Miejsca na łuku wg odległości od aktywnego zdjęcia: kąt (°), szerokość (px makiety), krycie. */
const SLOTS: Record<number, { theta: number; width: number; opacity: number }> = {
  [-3]: { theta: -8, width: 200, opacity: 0 },
  [-2]: { theta: 6, width: 200, opacity: 0 },
  [-1]: { theta: 22, width: 280, opacity: 0.8 },
  0: { theta: 45, width: 600, opacity: 1 },
  1: { theta: 70, width: 280, opacity: 0.8 },
  2: { theta: 84, width: 200, opacity: 0.4 },
  3: { theta: 96, width: 200, opacity: 0 },
};
/** Kolejność zapełniania widocznych miejsc — przy 2–3 zdjęciach żadne nie pokazuje się dwa razy. */
const VISIBLE_ORDER = [0, 1, -1, 2];
const DRAG_STEP_PX = 70;

// Pozycja aktywnego zdjęcia rośnie bez końca (nie jest zawijana): każde miejsce ma stały
// klucz, więc przy obrocie elementy płynnie przechodzą do sąsiedniego miejsca, a nowe
// wchodzą niewidoczne z końca łuku.
const active = ref(0);

watch(
  () => props.images,
  () => (active.value = 0)
);

function wrap(position: number): number {
  const count = props.images.length;
  return ((position % count) + count) % count;
}

const slots = computed(() => {
  const count = props.images.length;
  if (count === 0) return [];
  const visible = new Set(VISIBLE_ORDER.slice(0, count));
  const offsets = count === 1 ? [0] : [-3, -2, -1, 0, 1, 2, 3];
  return offsets.map((offset) => {
    const position = active.value + offset;
    const slot = SLOTS[offset];
    return {
      offset,
      position,
      image: props.images[wrap(position)],
      theta: slot.theta,
      width: slot.width,
      opacity: visible.has(offset) ? slot.opacity : 0,
    };
  });
});

const counter = computed(() => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(wrap(active.value) + 1)} / ${pad(props.images.length)}`;
});

function step(direction: 1 | -1): void {
  if (props.images.length > 1) active.value += direction;
}

// --- przeciąganie -------------------------------------------------------------------
let dragOrigin: { x: number; y: number } | null = null;
let dragged = false;

function onPointerDown(event: PointerEvent): void {
  if (event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
  dragOrigin = { x: event.clientX, y: event.clientY };
  dragged = false;
}

function onPointerMove(event: PointerEvent): void {
  if (!dragOrigin) return;
  // Łuk biegnie z lewego dołu w prawą górę: ciągnięcie w lewo / w dół przysuwa następne zdjęcie.
  const along = dragOrigin.x - event.clientX + (event.clientY - dragOrigin.y);
  if (Math.abs(along) < DRAG_STEP_PX) return;
  step(along > 0 ? 1 : -1);
  dragOrigin = { x: event.clientX, y: event.clientY };
  dragged = true;
}

function onPointerEnd(): void {
  dragOrigin = null;
}

function onPhotoClick(position: number): void {
  // Kliknięcie kończące przeciąganie nie wybiera zdjęcia.
  if (dragged) {
    dragged = false;
    return;
  }
  active.value = position;
}
</script>

<style lang="scss" scoped>
@use "sass:math";

// Makieta: scena 1160 × 800 px, okrąg o promieniu 900 px ze środkiem w (1160, 1040).
$stage: 1160;

@function u($px) {
  @return calc(#{math.div($px, $stage)} * 100cqw);
}

.arc {
  position: relative;
  aspect-ratio: 1160 / 800;
  overflow: hidden;
  container-type: inline-size;
  font-family: var(--font-sans);
  touch-action: pan-y;
  user-select: none;
}

// Kropkowany okrąg z Figmy jako maska — kolor z tokenu, więc działa w obu motywach.
.arc__track {
  position: absolute;
  top: u(140);
  left: u(260);
  width: u(1800);
  height: u(1800);
  background: var(--color-text);
  mask: url("@/assets/gallery/arc.png") center / 100% 100% no-repeat;
}

.arc__arm {
  position: absolute;
  top: u(1040);
  left: u(1160);
  width: 0;
  height: 0;
  transform: rotate(var(--theta));
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.arc__photo {
  position: absolute;
  top: 0;
  left: 0;
  width: calc(var(--width) / #{$stage} * 100cqw);
  aspect-ratio: 600 / 285;
  overflow: hidden;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  box-shadow: var(--shadow-photo);
  opacity: var(--opacity);
  cursor: pointer;
  transform-origin: 0 0;
  transform: translateX(#{u(-900)}) rotate(calc(-1 * var(--theta))) translate(-50%, -50%);
  transition:
    transform 0.6s cubic-bezier(0.4, 0, 0.2, 1),
    width 0.6s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1);

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
    pointer-events: none;
  }

  &--active {
    z-index: 1;
    border-radius: 16px;
    box-shadow: var(--shadow-photo-lg);
    cursor: grab;
  }

  &--hidden {
    pointer-events: none;
  }
}

.arc__controls {
  position: absolute;
  top: u(690);
  left: u(560);
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.arc__status {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  white-space: nowrap;
}

.arc__counter {
  color: var(--color-text);
  font-size: 1.125rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.arc__hint {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

@media (prefers-reduced-motion: reduce) {
  .arc__arm,
  .arc__photo {
    transition-duration: 0.01s;
  }
}
</style>
