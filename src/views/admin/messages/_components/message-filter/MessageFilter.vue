<template>
  <div class="filter" role="group" :aria-label="t('admin.messages.filter.label')">
    <button
      v-for="option in MESSAGE_FILTERS"
      :key="option"
      type="button"
      class="filter__option"
      :class="{ 'filter__option--active': option === modelValue }"
      :aria-pressed="option === modelValue"
      @click="emit('update:modelValue', option)"
    >
      {{ t(`admin.messages.filter.${option}`) }}
      <span class="filter__count">{{ counts[option] }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { MESSAGE_FILTERS, type MessageCounts, type MessageFilter } from "../../_lib/message-filter";

/** Figma: „Filtr is_read". Przełącznik widoku listy z liczbą wiadomości w każdym widoku. */
defineProps<{ modelValue: MessageFilter; counts: MessageCounts }>();

const emit = defineEmits<{ (e: "update:modelValue", value: MessageFilter): void }>();

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.filter {
  display: flex;
  align-self: flex-start;
  gap: 0.25rem;
  max-width: 100%;
  padding: 0.25rem;
  overflow-x: auto;
  background: var(--color-section-alt);
  border-radius: 999px;
}

.filter__option {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5625rem 1rem;
  color: var(--color-text-muted);
  background: transparent;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.15s, color 0.15s;

  &:hover {
    color: var(--color-text);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 1px;
  }

  &--active {
    color: var(--color-text);
    background: var(--color-page);
  }
}

.filter__count {
  color: var(--color-text-muted);
  font-weight: 400;
}
</style>
