<template>
  <div class="toggle">
    <span :id="`${id}-label`" class="toggle__label">{{ label }}</span>
    <label class="toggle__control">
      <input
        :id="id"
        class="toggle__input"
        type="checkbox"
        role="switch"
        :checked="modelValue"
        :disabled="disabled"
        :aria-labelledby="`${id}-label`"
        @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
      />
      <span class="toggle__track" aria-hidden="true"></span>
      <span class="toggle__state">{{ modelValue ? onText : offText }}</span>
    </label>
  </div>
</template>

<script setup lang="ts">
/**
 * Figma: „Przełącznik". Pole tak/nie z etykietą nad przełącznikiem i stanem słownie obok
 * (`onText` / `offText`). Wysokość wiersza odpowiada polu `FormField` w wersji `dense`.
 */
withDefaults(
  defineProps<{
    id: string;
    label: string;
    modelValue: boolean;
    onText: string;
    offText: string;
    disabled?: boolean;
  }>(),
  { disabled: false }
);

const emit = defineEmits<{ (e: "update:modelValue", value: boolean): void }>();
</script>

<style lang="scss" scoped>
.toggle {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
}

.toggle__label {
  font-size: 0.875rem;
  font-weight: 500;
}

.toggle__control {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0;
  cursor: pointer;
}

// Pole wyboru zostaje w dokumencie (klawiatura, czytniki ekranu), ale rysuje je tor obok.
.toggle__input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.toggle__track {
  position: relative;
  flex-shrink: 0;
  width: 44px;
  height: 24px;
  background: var(--color-surface);
  border-radius: 999px;
  transition: background-color 0.15s;

  &::after {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    background: var(--color-on-cover);
    border-radius: 50%;
    content: "";
    transition: transform 0.15s;
  }
}

.toggle__input:checked + .toggle__track {
  background: var(--color-primary);

  &::after {
    transform: translateX(20px);
  }
}

.toggle__input:focus-visible + .toggle__track {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.toggle__input:disabled ~ * {
  cursor: not-allowed;
  opacity: 0.6;
}

.toggle__state {
  font-size: 0.9375rem;
}
</style>
