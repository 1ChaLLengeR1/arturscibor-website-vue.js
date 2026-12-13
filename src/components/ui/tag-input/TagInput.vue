<template>
  <div class="tags">
    <label class="tags__label" :for="id">{{ label }}</label>
    <div class="tags__control" @click="input?.focus()">
      <AppChip v-for="(tag, index) in modelValue" :key="tag" variant="bordered">
        {{ tag }}
        <button
          type="button"
          class="tags__remove"
          :aria-label="removeLabel(tag)"
          :title="removeLabel(tag)"
          :disabled="disabled"
          @click.stop="removeAt(index)"
        >
          <AppIcon name="close" :size="12" />
        </button>
      </AppChip>
      <input
        :id="id"
        ref="input"
        v-model="text"
        class="tags__input"
        type="text"
        autocapitalize="none"
        :placeholder="placeholder"
        :disabled="disabled"
        @keydown="onKeydown"
        @paste="onPaste"
        @blur="commit"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import AppChip from "../app-chip/AppChip.vue";
import AppIcon from "../app-icon/AppIcon.vue";

/**
 * Figma: „Input (tagi)". Lista krótkich etykiet wpisywanych z klawiatury: Enter albo przecinek
 * dodaje etykietę, Backspace w pustym polu usuwa ostatnią, wklejony tekst z przecinkami
 * dodaje kilka naraz. Powtórzenia (bez względu na wielkość liter) są pomijane.
 */
const props = withDefaults(
  defineProps<{
    id: string;
    label: string;
    modelValue: string[];
    placeholder?: string;
    /** Nazwa przycisku usuwania dla czytników ekranu, np. „Usuń: Docker". */
    removeLabel: (tag: string) => string;
    disabled?: boolean;
  }>(),
  { disabled: false }
);

const emit = defineEmits<{ (e: "update:modelValue", tags: string[]): void }>();

const input = ref<HTMLInputElement | null>(null);
const text = ref("");

function add(raw: string): void {
  const next = [...props.modelValue];
  for (const part of raw.split(",")) {
    const tag = part.trim();
    if (tag && !next.some((existing) => existing.toLowerCase() === tag.toLowerCase())) {
      next.push(tag);
    }
  }
  if (next.length !== props.modelValue.length) emit("update:modelValue", next);
}

function commit(): void {
  add(text.value);
  text.value = "";
}

function removeAt(index: number): void {
  emit(
    "update:modelValue",
    props.modelValue.filter((_, position) => position !== index)
  );
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === "Enter" || event.key === ",") {
    // Enter w pustym polu zostawiamy formularzowi (zapis).
    if (event.key === "Enter" && !text.value.trim()) return;
    event.preventDefault();
    commit();
  } else if (event.key === "Backspace" && !text.value && props.modelValue.length) {
    removeAt(props.modelValue.length - 1);
  }
}

function onPaste(event: ClipboardEvent): void {
  const pasted = event.clipboardData?.getData("text") ?? "";
  if (!pasted.includes(",")) return;
  event.preventDefault();
  add(text.value + pasted);
  text.value = "";
}
</script>

<style lang="scss" scoped>
.tags {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
}

.tags__label {
  align-self: flex-start;
  font-size: 0.875rem;
  font-weight: 500;
}

.tags__control {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 0.75rem;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  cursor: text;
  transition: border-color 0.15s, box-shadow 0.15s;

  &:focus-within {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 25%, transparent);
  }
}

.tags__remove {
  display: grid;
  place-items: center;
  margin: -0.25rem -0.375rem -0.25rem 0.375rem;
  padding: 0.25rem;
  color: var(--color-text-muted);
  background: transparent;
  border-radius: 50%;
  cursor: pointer;

  &:hover:not(:disabled) {
    color: var(--color-text);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
  }

  &:disabled {
    cursor: not-allowed;
  }
}

.tags__input {
  flex: 1;
  min-width: 6rem;
  padding: 0.3125rem 0.25rem;
  color: var(--color-text);
  background: transparent;
  font: inherit;
  font-size: 0.875rem;

  &::placeholder {
    color: var(--color-text-faint);
    opacity: 1;
  }
}
</style>
