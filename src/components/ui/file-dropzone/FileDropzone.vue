<template>
  <div class="dropzone">
    <label class="dropzone__label" :for="id">{{ label }}</label>
    <label
      class="dropzone__area"
      :class="{ 'dropzone__area--over': dragOver, 'dropzone__area--disabled': disabled }"
      :for="id"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent
      @dragleave="onDragLeave"
      @drop.prevent="onDrop"
    >
      <input
        :id="id"
        ref="input"
        class="dropzone__input"
        type="file"
        :accept="accept"
        :multiple="multiple"
        :disabled="disabled"
        @change="onChange"
      />
      <span class="dropzone__icon">
        <AppIcon :name="disabled ? 'lock' : 'upload'" :size="22" />
      </span>
      <span class="dropzone__title">{{ title }}</span>
      <span v-if="hint" class="dropzone__hint">{{ hint }}</span>
    </label>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import AppIcon from "../app-icon/AppIcon.vue";

/**
 * Figma: „Uploader plików". Etykieta + strefa „przeciągnij i upuść"; kliknięcie otwiera
 * systemowy wybór plików. Nie wysyła niczego sam — oddaje wybrane pliki zdarzeniem `files`.
 */
const props = withDefaults(
  defineProps<{
    id: string;
    label: string;
    /** Główny tekst strefy („Przeciągnij pliki tutaj…"). */
    title: string;
    /** Podpowiedź pod spodem: formaty i limit. */
    hint?: string;
    /** Wartość atrybutu `accept` pola pliku. */
    accept?: string;
    multiple?: boolean;
    disabled?: boolean;
  }>(),
  { multiple: true, disabled: false }
);

const emit = defineEmits<{ (e: "files", files: File[]): void }>();

const input = ref<HTMLInputElement | null>(null);
const dragOver = ref(false);
// `dragenter` / `dragleave` odpalają się też na dzieciach strefy — liczymy zagnieżdżenie.
let dragDepth = 0;

function emitFiles(list: FileList | null | undefined): void {
  const files = Array.from(list ?? []);
  if (files.length) emit("files", props.multiple ? files : files.slice(0, 1));
}

function onChange(): void {
  emitFiles(input.value?.files);
  // Ten sam plik wybrany drugi raz też ma wywołać zdarzenie.
  if (input.value) input.value.value = "";
}

function onDragEnter(): void {
  if (props.disabled) return;
  dragDepth += 1;
  dragOver.value = true;
}

function onDragLeave(): void {
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) dragOver.value = false;
}

function onDrop(event: DragEvent): void {
  dragDepth = 0;
  dragOver.value = false;
  if (!props.disabled) emitFiles(event.dataTransfer?.files);
}
</script>

<style lang="scss" scoped>
.dropzone {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  width: 100%;
  min-width: 0;
}

.dropzone__label {
  align-self: flex-start;
  font-size: 0.875rem;
  font-weight: 500;
}

.dropzone__area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 2rem 1.5rem;
  text-align: center;
  background: var(--color-bg);
  border: 1.5px dashed var(--color-text-faint);
  border-radius: 14px;
  cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s;

  &:hover,
  &--over {
    border-color: var(--color-primary);
  }

  &--over {
    background: var(--color-primary-tint);
  }

  &:focus-within {
    outline: 2px solid var(--color-primary);
    outline-offset: 3px;
  }

  &--disabled {
    cursor: not-allowed;

    &:hover {
      border-color: var(--color-text-faint);
    }
  }
}

// Pole pliku jest niewidoczne, ale zostaje w kolejności tabulacji (fokus pokazuje ramka strefy).
.dropzone__input {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.dropzone__icon {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  color: var(--color-accent-text);
  background: var(--color-primary-tint);
  border-radius: 50%;
}

.dropzone__title {
  font-size: 1rem;
  font-weight: 500;
}

.dropzone__hint {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}
</style>
