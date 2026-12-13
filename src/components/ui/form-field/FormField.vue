<template>
  <div class="field">
    <label class="field__label" :for="id">{{ label }}</label>
    <div class="field__control" :class="{ 'field__control--multiline': multiline }">
      <AppIcon v-if="icon" class="field__icon" :name="icon" />
      <component
        :is="multiline ? 'textarea' : 'input'"
        :id="id"
        class="field__input"
        v-bind="multiline ? { rows } : { type }"
        :name="name"
        :value="modelValue"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :autocapitalize="raw ? 'none' : undefined"
        :spellcheck="raw ? false : undefined"
        :required="required"
        :maxlength="maxlength"
        :disabled="disabled"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import AppIcon from "../app-icon/AppIcon.vue";
import type { IconName } from "../app-icon/icons";

/** Pole formularza z etykietą: jednowierszowe albo (`multiline`) wielowierszowe. */
withDefaults(
  defineProps<{
    id: string;
    label: string;
    modelValue: string;
    /** Ikona przed tekstem (tylko pole jednowierszowe). */
    icon?: IconName;
    name?: string;
    type?: "text" | "password" | "email" | "tel";
    multiline?: boolean;
    rows?: number;
    placeholder?: string;
    autocomplete?: string;
    /** Wartość techniczna (login, hasło): bez autokorekty i wielkiej litery na telefonie. */
    raw?: boolean;
    required?: boolean;
    maxlength?: number;
    disabled?: boolean;
  }>(),
  { type: "text", multiline: false, rows: 6, raw: false, required: false, disabled: false }
);

const emit = defineEmits<{ "update:modelValue": [value: string] }>();
</script>

<style lang="scss" scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
  min-width: 0;
}

.field__label {
  font-size: 0.875rem;
  font-weight: 500;
}

.field__control {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1rem;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  transition: border-color 0.15s, box-shadow 0.15s;

  &:focus-within {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 25%, transparent);
  }
}

.field__icon {
  color: var(--color-text-muted);
}

.field__input {
  flex: 1;
  min-width: 0;
  padding: 1rem 0;
  color: var(--color-text);
  background: transparent;
  font: inherit;
  font-size: 1rem;
  line-height: 1.2;

  &::placeholder {
    color: var(--color-text-faint);
    opacity: 1;
  }

  // Autouzupełnianie przeglądarki nie może zamalować tła pola.
  &:-webkit-autofill {
    -webkit-text-fill-color: var(--color-text);
    box-shadow: 0 0 0 100px var(--color-bg) inset;
    caret-color: var(--color-text);
  }
}

textarea.field__input {
  min-height: 10.5rem;
  line-height: 1.5;
  resize: vertical;
}
</style>
