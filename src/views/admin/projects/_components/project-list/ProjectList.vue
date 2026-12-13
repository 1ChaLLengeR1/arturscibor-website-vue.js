<template>
  <AppCard :title="t('admin.projects.list.title')">
    <template #badge>
      <AppChip variant="tint">{{ projects.length }}</AppChip>
    </template>

    <DataTable
      :label="t('admin.projects.list.title')"
      :columns="COLUMNS"
      :empty="projects.length ? undefined : t('admin.projects.list.empty')"
    >
      <template #head>
        <span role="columnheader">{{ t("admin.projects.columns.project") }}</span>
        <span role="columnheader">{{ t("admin.projects.columns.type") }}</span>
        <span role="columnheader">{{ t("admin.projects.columns.level") }}</span>
        <span role="columnheader">{{ t("admin.projects.columns.period") }}</span>
        <span role="columnheader">{{ t("admin.projects.columns.support") }}</span>
        <span role="columnheader">{{ t("admin.projects.columns.order") }}</span>
        <span role="columnheader" data-cell="actions">{{ t("admin.projects.columns.actions") }}</span>
      </template>

      <DataRow v-for="project in projects" :key="project.id" :selected="project.id === selectedId">
        <div role="cell" data-cell="main">
          <ImageThumb :src="resolveFileUrl(project.images[0]?.url)" />
          <span class="projects-table__name">{{ project.name }}</span>
        </div>
        <span v-if="project.project_type" role="cell">
          {{ t(`admin.projects.types.${project.project_type}`) }}
        </span>
        <span v-else role="cell" data-empty>—</span>
        <span v-if="project.level" role="cell">
          <AppChip variant="tint">{{ t(`projects.level.${project.level}`) }}</AppChip>
        </span>
        <span v-else role="cell" data-empty>—</span>
        <span v-if="project.started_at" role="cell">{{ periodLabel(project, present) }}</span>
        <span v-else role="cell" data-empty>—</span>
        <span role="cell" :data-label="t('admin.projects.columns.support')">
          {{ t(project.is_support ? "admin.projects.yes" : "admin.projects.no") }}
        </span>
        <span role="cell" :data-label="t('admin.projects.columns.order')">
          {{ project.numeric ?? "—" }}
        </span>
        <div role="cell" data-cell="actions">
          <IconButton
            variant="square"
            size="sm"
            icon="pencil"
            :label="t('admin.projects.actions.edit', { name: project.name })"
            @click="emit('edit', project)"
          />
          <IconButton
            variant="square"
            size="sm"
            :icon="locked ? 'lock' : 'trash'"
            :label="
              locked
                ? t('admin.projects.actions.deleteLocked')
                : t('admin.projects.actions.delete', { name: project.name })
            "
            :disabled="locked"
            @click="emit('delete', project)"
          />
        </div>
      </DataRow>
    </DataTable>
  </AppCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { ProjectResponseData } from "@/api/projects/types";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import DataRow from "@/components/ui/data-table/DataRow.vue";
import DataTable from "@/components/ui/data-table/DataTable.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import ImageThumb from "@/components/ui/image-thumb/ImageThumb.vue";
import { resolveFileUrl } from "@/utils/url";
import { periodLabel } from "../../_lib/project-options";

// Proporcje kolumn z makiety (reszta / 200 / 180 / 240 / 140 / 130 / 96 px przy pełnej szerokości).
const COLUMNS = "minmax(11rem, 1.9fr) 1fr 1.1fr 1.2fr 0.7fr 0.65fr 5.5rem";

/**
 * Figma: „Lista projektów" — tabela z miniaturą okładki. `locked` (konto demo) blokuje usuwanie.
 */
defineProps<{
  projects: ProjectResponseData[];
  /** Projekt otwarty w formularzu — jego wiersz jest wyróżniony. */
  selectedId: string | null;
  locked: boolean;
}>();

const emit = defineEmits<{
  (e: "edit", project: ProjectResponseData): void;
  (e: "delete", project: ProjectResponseData): void;
}>();

const { t } = useI18n();

const present = computed(() => t("admin.projects.list.present"));
</script>

<style lang="scss" scoped>
.projects-table__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
