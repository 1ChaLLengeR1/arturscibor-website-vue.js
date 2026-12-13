<template>
  <section class="storage">
    <header class="storage__header">
      <h2 class="storage__title">{{ t("admin.dashboard.files.title") }}</h2>
      <AppChip variant="tint">{{ files.total }}</AppChip>
    </header>

    <ul class="storage__list">
      <li v-for="group in groups" :key="group.key" class="storage__item">
        <span class="storage__name">{{ group.key }}</span>
        <span class="storage__bar" aria-hidden="true">
          <span class="storage__fill" :style="{ width: `${group.share}%` }"></span>
        </span>
        <span class="storage__count">{{ group.count }}</span>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { DashboardFilesData } from "@/api/dashboard/types";
import AppChip from "@/components/ui/app-chip/AppChip.vue";

/** Najdłuższy pasek zajmuje tyle procent toru (w makiecie nie dochodzi do końca). */
const MAX_BAR_PERCENT = 90;

const props = defineProps<{ files: DashboardFilesData }>();

const { t } = useI18n();

/** Katalogi od największego; długość paska względem najliczniejszego katalogu. */
const groups = computed(() => {
  const sorted = [...props.files.by_directory].sort((a, b) => b.count - a.count);
  const max = Math.max(1, ...sorted.map((group) => group.count));
  return sorted.map((group) => ({ ...group, share: (group.count / max) * MAX_BAR_PERCENT }));
});
</script>

<style lang="scss" scoped>
.storage {
  min-width: 0;
  background: var(--color-page);
  border: 1px solid var(--color-border);
  border-radius: 16px;
}

.storage__header {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 1.375rem clamp(1.25rem, 2vw, 2rem);
}

.storage__title {
  font-size: 1.375rem;
  font-weight: 700;
  line-height: 1.2;
}

.storage__list {
  list-style: none;
}

.storage__item {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 0.75rem clamp(1.25rem, 2vw, 2rem);
  font-size: 0.9375rem;
  border-top: 1px solid var(--color-border);
}

.storage__name {
  flex: 0 0 5.625rem;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.storage__bar {
  flex: 1;
  height: 8px;
  overflow: hidden;
  background: var(--color-surface);
  border-radius: 999px;
}

.storage__fill {
  display: block;
  height: 100%;
  background: var(--color-primary);
}

.storage__count {
  flex: 0 0 1.75rem;
  color: var(--color-text-muted);
  text-align: right;
}
</style>
