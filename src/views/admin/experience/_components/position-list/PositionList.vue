<template>
  <AppCard :title="t('admin.experience.positions.title')">
    <template #badge>
      <AppChip variant="tint">{{ companyName }} · {{ positions.length }}</AppChip>
    </template>
    <template #aside>
      <AppButton size="sm" icon="plus" icon-start @click="emit('add')">
        {{ t("admin.experience.positions.add") }}
      </AppButton>
    </template>

    <DataTable
      :label="t('admin.experience.positions.title')"
      :columns="COLUMNS"
      :empty="positions.length ? undefined : t('admin.experience.positions.empty')"
    >
      <template #head>
        <span role="columnheader">{{ t("admin.experience.columns.position") }}</span>
        <span role="columnheader">{{ t("admin.experience.columns.type") }}</span>
        <span role="columnheader">{{ t("admin.experience.columns.location") }}</span>
        <span role="columnheader">{{ t("admin.experience.columns.period") }}</span>
        <span role="columnheader">{{ t("admin.experience.columns.skills") }}</span>
        <span role="columnheader" data-cell="actions">{{ t("admin.experience.columns.actions") }}</span>
      </template>

      <DataRow v-for="item in positions" :key="item.id" :selected="item.id === selectedId">
        <div role="cell" data-cell="main">
          <span class="positions__title">{{ item.title }}</span>
        </div>
        <span v-if="item.employment_type" role="cell">
          {{ t(`work.employmentType.${item.employment_type}`) }}
        </span>
        <span v-else role="cell" data-empty>—</span>
        <span v-if="item.location" role="cell">{{ item.location }}</span>
        <span v-else role="cell" data-empty>—</span>
        <span v-if="item.date_from" role="cell">{{ period(item) }}</span>
        <span v-else role="cell" data-empty>—</span>
        <span role="cell" :data-label="t('admin.experience.columns.skills')">
          {{ item.skills?.length ?? 0 }}
        </span>
        <div role="cell" data-cell="actions">
          <IconButton
            variant="square"
            size="sm"
            icon="pencil"
            :label="t('admin.experience.actions.editPosition', { name: item.title ?? '' })"
            @click="emit('edit', item)"
          />
          <IconButton
            variant="square"
            size="sm"
            :icon="locked ? 'lock' : 'trash'"
            :label="
              locked
                ? t('admin.experience.actions.deleteLocked')
                : t('admin.experience.actions.deletePosition', { name: item.title ?? '' })
            "
            :disabled="locked"
            @click="emit('delete', item)"
          />
        </div>
      </DataRow>
    </DataTable>
  </AppCard>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { WorkItemResponseData } from "@/api/work/types";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import DataRow from "@/components/ui/data-table/DataRow.vue";
import DataTable from "@/components/ui/data-table/DataTable.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import type { SupportedLocale } from "@/utils/i18n";
import { formatDateRange } from "@/utils/workDuration";

// Proporcje kolumn z makiety (reszta / 180 / 220 / 240 / 160 / 96 px przy pełnej szerokości).
const COLUMNS = "minmax(12rem, 2fr) 0.8fr 1fr 1.1fr 0.7fr 5.5rem";

/**
 * Figma: „Lista stanowisk" wybranej firmy, od najnowszego. `locked` (konto demo) blokuje
 * usuwanie.
 */
defineProps<{
  companyName: string;
  positions: WorkItemResponseData[];
  /** Stanowisko otwarte w formularzu — jego wiersz jest wyróżniony. */
  selectedId: string | null;
  locked: boolean;
}>();

const emit = defineEmits<{
  (e: "add"): void;
  (e: "edit", item: WorkItemResponseData): void;
  (e: "delete", item: WorkItemResponseData): void;
}>();

const { t, locale } = useI18n();

/** Np. „wrz 2025 – sie 2026"; bez daty końca — „obecnie". */
function period(item: WorkItemResponseData): string {
  return formatDateRange(
    item.date_from,
    item.date_to,
    locale.value as SupportedLocale,
    t("work.present")
  );
}
</script>

<style lang="scss" scoped>
.positions__title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
