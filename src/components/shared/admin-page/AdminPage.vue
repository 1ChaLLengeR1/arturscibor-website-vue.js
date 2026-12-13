<template>
  <header class="page__bar">
    <div class="page__heading">
      <h1 class="page__title">{{ title }}</h1>
      <p v-if="subtitle" class="page__subtitle">{{ subtitle }}</p>
    </div>
    <div class="page__actions">
      <AppChip v-if="isGuest" variant="tint" size="md" icon="eye">{{ t("admin.shell.demo") }}</AppChip>
      <slot name="actions" />
    </div>
  </header>

  <div class="page__workspace">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import AppChip from "@/components/ui/app-chip/AppChip.vue";

/**
 * Figma: „Górny pasek" + „Obszar roboczy". Rama widoku panelu: tytuł, podtytuł,
 * akcje po prawej (slot `actions`) i treść. Konto demo dostaje znacznik trybu podglądu.
 */
defineProps<{ title: string; subtitle?: string }>();

const { t } = useI18n();
const store = useStore();
const isGuest = computed<boolean>(() => store.getters["auth/isGuest"]);
</script>

<style lang="scss" scoped>
.page__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 2rem;
  padding: 1.75rem clamp(1.25rem, 3vw, 3rem);
  border-bottom: 1px solid var(--color-border);
}

.page__heading {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  min-width: 0;
}

.page__title {
  font-size: clamp(1.5rem, 1.2rem + 1vw, 2rem);
  font-weight: 700;
  line-height: 1.2;
}

.page__subtitle {
  color: var(--color-text-muted);
  font-size: 1rem;
}

.page__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.page__workspace {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1.75rem;
  padding: 2.5rem clamp(1.25rem, 3vw, 3rem);
}
</style>
