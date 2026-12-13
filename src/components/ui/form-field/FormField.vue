<template>
  <div class="field" :class="{ 'field--dense': dense }">
    <label class="field__label" :class="{ 'field__label--hidden': hideLabel }" :for="id">{{ label }}</label>
    <div
      class="field__control"
      :class="{ 'field__control--multiline': multiline, 'field__control--select': options }"
    >
      <AppIcon v-if="icon" class="field__icon" :name="icon" />
      <template v-if="options">
        <select
          :id="id"
          class="field__input"
          :name="name"
          :value="modelValue"
          :required="required"
          :disabled="disabled"
          @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
        >
          <option v-for="option in options" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
        <AppIcon class="field__chevron" name="chevron-down" />
      </template>
      <component
        :is="multiline ? 'textarea' : 'input'"
        v-else
        :id="id"
        class="field__input"
        v-bind="multiline ? { rows } : { type, min, max }"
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
import type { FieldOption } from "./types";

/**
 * Pole formularza z etykietą: jednowierszowe, wielowierszowe (`multiline`)
 * albo lista wyboru (`options`).
 */
withDefaults(
  defineProps<{
    id: string;
    label: string;
    modelValue: string;
    /** Ikona przed tekstem (tylko pole jednowierszowe). */
    icon?: IconName;
    name?: string;
    type?: "text" | "password" | "email" | "tel" | "search" | "number" | "url" | "date";
    /** Zakres pola liczbowego. */
    min?: number;
    max?: number;
    /** Etykieta tylko dla czytników ekranu (np. wyszukiwarka w nagłówku karty). */
    hideLabel?: boolean;
    multiline?: boolean;
    rows?: number;
    /** Podanie opcji zamienia pole w listę wyboru. */
    options?: FieldOption[];
    /** Niższe pole z promieniem 10 px — formularze i filtry panelu. */
    dense?: boolean;
    placeholder?: string;
    autocomplete?: string;
    /** Wartość techniczna (login, hasło): bez autokorekty i wielkiej litery na telefonie. */
    raw?: boolean;
    required?: boolean;
    maxlength?: number;
    disabled?: boolean;
  }>(),
  {
    type: "text",
    multiline: false,
    rows: 6,
    dense: false,
    hideLabel: false,
    raw: false,
    required: false,
    disabled: false,
  }
);

const emit = defineEmits<{ (e: "update:modelValue", value: string): void }>();
</script>

<style lang="scss" scoped>
.field {
  --field-padding-block: 1rem;
  --field-radius: 12px;

  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
  min-width: 0;

  &--dense {
    --field-padding-block: 0.875rem;
    --field-radius: 10px;
  }
}

.field__label {
  font-size: 0.875rem;
  font-weight: 500;

  &--hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

.field__control {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1rem;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--field-radius);
  transition: border-color 0.15s, box-shadow 0.15s;

  &:focus-within {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 25%, transparent);
  }

  // Lista wyboru zajmuje całe pole, żeby kliknięcie w dowolne miejsce (także strzałkę) ją otwierało.
  &--select {
    padding: 0;
  }
}

.field__icon {
  color: var(--color-text-muted);
}

.field__input {
  flex: 1;
  min-width: 0;
  padding: var(--field-padding-block) 0;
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

  // Własny przycisk czyszczenia przeglądarki nie pasuje do pola — tekst kasuje się klawiaturą.
  &::-webkit-search-cancel-button {
    display: none;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  // Pole daty: ikona kalendarza z Figmy zamiast systemowej (Chrome, Safari); okno wyboru
  // i przycisk w Firefoksie dostają motyw strony przez `color-scheme`.
  &[type="date"] {
    color-scheme: light;

    [data-theme="dark"] & {
      color-scheme: dark;
    }

    &::-webkit-calendar-picker-indicator {
      width: 18px;
      height: 18px;
      margin-left: 0.625rem;
      padding: 0;
      background: var(--color-text-muted);
      cursor: pointer;
      mask: url("../../../assets/icons/calendar.svg") center / 15px 16.5px no-repeat;
    }
  }

  // Strzałki pola liczbowego nie pasują do pola — liczbę wpisuje się z klawiatury.
  &[type="number"] {
    appearance: textfield;

    &::-webkit-inner-spin-button,
    &::-webkit-outer-spin-button {
      appearance: none;
    }
  }
}

textarea.field__input {
  min-height: 10.5rem;
  line-height: 1.5;
  resize: vertical;
}

select.field__input {
  padding-inline: 1rem 2.75rem;
  border-radius: var(--field-radius);
  cursor: pointer;
  appearance: none;

  // Rozwinięta lista jest rysowana przez system — bez tego w ciemnym motywie byłaby biała.
  option {
    color: var(--color-text);
    background: var(--color-page);
  }
}

.field__chevron {
  position: absolute;
  right: 1rem;
  pointer-events: none;
}
</style>
