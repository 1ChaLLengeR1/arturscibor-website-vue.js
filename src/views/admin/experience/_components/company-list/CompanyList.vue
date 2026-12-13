<template>
  <AppCard :title="t('admin.experience.companies.title')">
    <template #badge>
      <AppChip variant="tint">{{ companies.length }}</AppChip>
    </template>

    <DataTable
      :label="t('admin.experience.companies.title')"
      :columns="COLUMNS"
      :empty="companies.length ? undefined : t('admin.experience.companies.empty')"
    >
      <template #head>
        <span role="columnheader">{{ t("admin.experience.columns.company") }}</span>
        <span role="columnheader">{{ t("admin.experience.columns.positions") }}</span>
        <span role="columnheader">{{ t("admin.experience.columns.order") }}</span>
        <span role="columnheader" data-cell="actions">{{ t("admin.experience.columns.actions") }}</span>
      </template>

      <DataRow v-for="company in companies" :key="company.id" :selected="company.id === selectedId">
        <div role="cell" data-cell="main">
          <LogoTile
            :src="resolveFileUrl(company.logo_url)"
            :letter="company.company_name.trim().charAt(0)"
          />
          <span class="companies__name">{{ company.company_name }}</span>
        </div>
        <span role="cell" :data-label="t('admin.experience.columns.positions')">
          {{ company.items.length }}
        </span>
        <span role="cell" :data-label="t('admin.experience.columns.order')">
          {{ company.numeric ?? "—" }}
        </span>
        <div role="cell" data-cell="actions">
          <IconButton
            variant="square"
            size="sm"
            icon="pencil"
            :label="t('admin.experience.actions.editCompany', { name: company.company_name })"
            @click="emit('edit', company)"
          />
          <IconButton
            variant="square"
            size="sm"
            :icon="locked ? 'lock' : 'trash'"
            :label="
              locked
                ? t('admin.experience.actions.deleteLocked')
                : t('admin.experience.actions.deleteCompany', { name: company.company_name })
            "
            :disabled="locked"
            @click="emit('delete', company)"
          />
        </div>
      </DataRow>
    </DataTable>
  </AppCard>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { WorkResponseData } from "@/api/work/types";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import DataRow from "@/components/ui/data-table/DataRow.vue";
import DataTable from "@/components/ui/data-table/DataTable.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import LogoTile from "@/components/ui/logo-tile/LogoTile.vue";
import { resolveFileUrl } from "@/utils/url";

// Proporcje kolumn z makiety (reszta / 200 / 160 / 96 px przy pełnej szerokości).
const COLUMNS = "minmax(12rem, 1fr) 12.5rem 10rem 5.5rem";

/**
 * Figma: „Lista firm". Ołówek wybiera firmę: otwiera jej formularz i pokazuje jej stanowiska.
 * `locked` (konto demo) blokuje usuwanie.
 */
defineProps<{
  companies: WorkResponseData[];
  /** Wybrana firma — jej wiersz jest wyróżniony. */
  selectedId: string | null;
  locked: boolean;
}>();

const emit = defineEmits<{
  (e: "edit", company: WorkResponseData): void;
  (e: "delete", company: WorkResponseData): void;
}>();

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.companies__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
