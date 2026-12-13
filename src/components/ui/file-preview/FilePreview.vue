<template>
  <AppDialog size="lg" :label="name" @close="emit('close')" @keydown="onKeydown">
    <header class="preview__header">
      <div class="preview__heading">
        <h2 class="preview__name">{{ name }}</h2>
        <p v-if="meta" class="preview__meta">{{ meta }}</p>
      </div>
      <div class="preview__actions">
        <IconButton
          v-if="url"
          variant="square"
          size="md"
          icon="open-new"
          :href="url"
          :label="t('filePreview.openNew')"
        />
        <IconButton
          variant="square"
          size="md"
          icon="close"
          :label="t('filePreview.close')"
          @click="emit('close')"
        />
      </div>
    </header>

    <div class="preview__stage">
      <template v-if="url">
        <img v-if="kind === 'photo'" :key="url" class="preview__media" :src="url" :alt="name" />
        <video v-else-if="kind === 'video'" :key="url" class="preview__media" :src="url" controls></video>
        <div v-else class="preview__document">
          <span class="preview__document-icon"><AppIcon name="file" :size="28" /></span>
          <AppButton size="sm" icon="open-new" :href="url">{{ t("filePreview.openDocument") }}</AppButton>
        </div>
      </template>
      <p v-else class="preview__missing">{{ t("filePreview.unavailable") }}</p>

      <IconButton
        v-if="hasPrev"
        class="preview__nav preview__nav--prev"
        variant="square"
        size="md"
        icon="chevron-left"
        :label="t('filePreview.previous')"
        @click="emit('prev')"
      />
      <IconButton
        v-if="hasNext"
        class="preview__nav preview__nav--next"
        variant="square"
        size="md"
        icon="chevron-right"
        :label="t('filePreview.next')"
        @click="emit('next')"
      />
    </div>

    <footer v-if="position" class="preview__footer">{{ position }}</footer>
  </AppDialog>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import AppButton from "../app-button/AppButton.vue";
import AppDialog from "../app-dialog/AppDialog.vue";
import AppIcon from "../app-icon/AppIcon.vue";
import IconButton from "../icon-button/IconButton.vue";

/**
 * Figma: „Podgląd zdjęcia". Okno z nazwą pliku, informacjami, otwarciem w nowej karcie
 * i przejściem do poprzedniego / następnego pliku (także strzałkami klawiatury).
 * Zdjęcie jest dopasowane do pola bez przycinania; wideo dostaje odtwarzacz,
 * a dokument — przycisk otwarcia, bo przeglądarka nie pokaże go w `<img>`.
 */
const props = withDefaults(
  defineProps<{
    name: string;
    /** Jedna linia informacji pod nazwą (katalog, typ, rozmiar, data). */
    meta?: string;
    url: string | null;
    kind: "photo" | "video" | "document";
    /** Licznik w stopce, np. „2 / 37". */
    position?: string;
    hasPrev?: boolean;
    hasNext?: boolean;
  }>(),
  { hasPrev: false, hasNext: false }
);

const emit = defineEmits<{
  (e: "close"): void;
  (e: "prev"): void;
  (e: "next"): void;
}>();

const { t } = useI18n();

function onKeydown(event: KeyboardEvent): void {
  // Strzałki w odtwarzaczu wideo przewijają film — nie zmieniamy wtedy pliku.
  if ((event.target as HTMLElement).tagName === "VIDEO") return;
  if (event.key === "ArrowLeft" && props.hasPrev) emit("prev");
  if (event.key === "ArrowRight" && props.hasNext) emit("next");
}
</script>

<style lang="scss" scoped>
.preview__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.125rem 1.5rem 1.125rem clamp(1.25rem, 2.5vw, 2rem);
  border-bottom: 1px solid var(--color-border);
}

.preview__heading {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.preview__name {
  overflow: hidden;
  font-size: clamp(1.125rem, 1rem + 0.6vw, 1.375rem);
  font-weight: 700;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.preview__meta {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.preview__actions {
  display: flex;
  flex-shrink: 0;
  gap: 0.5rem;
}

.preview__stage {
  --stage-padding: clamp(1rem, 2.5vw, 2rem);

  position: relative;
  display: grid;
  // Makieta: 700 px; na niższych ekranach pole kurczy się razem z oknem.
  flex: 0 1 43.75rem;
  place-items: center;
  min-height: 12rem;
  padding: var(--stage-padding);
  overflow: hidden;
  background: var(--color-bg);
}

// Jak w makiecie: plik wypełnia pole (z marginesem) i jest w nim dopasowany bez przycinania.
.preview__media {
  position: absolute;
  inset: var(--stage-padding);
  width: calc(100% - 2 * var(--stage-padding));
  height: calc(100% - 2 * var(--stage-padding));
  object-fit: contain;
}

.preview__document {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
}

.preview__document-icon {
  display: grid;
  place-items: center;
  width: 4.5rem;
  height: 4.5rem;
  color: var(--color-accent-text);
  background: var(--color-primary-tint);
  border-radius: 50%;
}

.preview__missing {
  color: var(--color-text-muted);
}

.preview__nav {
  position: absolute;
  top: 50%;
  translate: 0 -50%;

  &--prev {
    left: clamp(0.5rem, 2vw, 1.5rem);
  }

  &--next {
    right: clamp(0.5rem, 2vw, 1.5rem);
  }
}

.preview__footer {
  padding: 0.875rem 1rem;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  font-weight: 500;
  text-align: center;
  border-top: 1px solid var(--color-border);
}
</style>
