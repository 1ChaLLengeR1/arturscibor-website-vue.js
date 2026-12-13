<template>
  <div class="field">
    <label class="field__label" :for="id">{{ label }}</label>
    <div class="field__control">
      <span class="field__icon" :class="`field__icon--${icon}`" aria-hidden="true"></span>
      <input
        :id="id"
        class="field__input"
        :type="type"
        :name="name"
        :value="modelValue"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :disabled="disabled"
        autocapitalize="none"
        spellcheck="false"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    id: string;
    label: string;
    modelValue: string;
    icon: "user" | "lock";
    name?: string;
    type?: "text" | "password";
    placeholder?: string;
    autocomplete?: string;
    disabled?: boolean;
  }>(),
  { type: "text", disabled: false }
);

const emit = defineEmits<{ "update:modelValue": [value: string] }>();
</script>

<style lang="scss" scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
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

// Ikony z Figmy jako maski — kształt z pliku, kolor z tokenu motywu.
.field__icon {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  background: var(--color-text-muted);

  &--user {
    mask: url("@/assets/icons/user.svg") 3px 1.5px / 12px 15px no-repeat;
  }

  &--lock {
    mask: url("@/assets/icons/lock.svg") 1.5px 0.75px / 15px 16.5px no-repeat;
  }
}

.field__input {
  flex: 1;
  min-width: 0;
  padding: 1rem 0;
  color: var(--color-text);
  background: transparent;
  font: inherit;
  font-size: 1rem;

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
</style>
