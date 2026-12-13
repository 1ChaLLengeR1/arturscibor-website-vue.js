<template>
  <AppCard :title="t('admin.projects.list.title')">
    <template #badge>
      <AppChip variant="tint">{{ projects.length }}</AppChip>
    </template>

    <div class="table" role="table" :aria-label="t('admin.projects.list.title')">
      <div class="table__head" role="row">
        <span role="columnheader">{{ t("admin.projects.columns.project") }}</span>
        <span role="columnheader">{{ t("admin.projects.columns.type") }}</span>
        <span role="columnheader">{{ t("admin.projects.columns.level") }}</span>
        <span role="columnheader">{{ t("admin.projects.columns.period") }}</span>
        <span role="columnheader">{{ t("admin.projects.columns.support") }}</span>
        <span role="columnheader">{{ t("admin.projects.columns.order") }}</span>
        <span class="table__actions-head" role="columnheader">{{ t("admin.projects.columns.actions") }}</span>
      </div>

      <div
        v-for="project in projects"
        :key="project.id"
        class="table__row"
        :class="{ 'table__row--selected': project.id === selectedId }"
        role="row"
        :aria-selected="project.id === selectedId"
      >
        <div class="table__project" role="cell">
          <ProjectThumb :src="resolveFileUrl(project.images[0]?.url)" />
          <span class="table__name">{{ project.name }}</span>
        </div>
        <span class="table__cell" role="cell">
          <template v-if="project.project_type">
            {{ t(`admin.projects.types.${project.project_type}`) }}
          </template>
          <span v-else class="table__none">—</span>
        </span>
        <span class="table__cell" role="cell">
          <AppChip v-if="project.level" variant="tint">
            {{ t(`projects.level.${project.level}`) }}
          </AppChip>
          <span v-else class="table__none">—</span>
        </span>
        <span class="table__cell" role="cell">
          <template v-if="periodLabel(project, present)">{{ periodLabel(project, present) }}</template>
          <span v-else class="table__none">—</span>
        </span>
        <span class="table__cell" role="cell" :data-label="t('admin.projects.columns.support')">
          {{ t(project.is_support ? "admin.projects.yes" : "admin.projects.no") }}
        </span>
        <span class="table__cell" role="cell" :data-label="t('admin.projects.columns.order')">
          {{ project.numeric ?? "—" }}
        </span>
        <div class="table__actions" role="cell">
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
      </div>

      <p v-if="!projects.length" class="table__empty">{{ t("admin.projects.list.empty") }}</p>
    </div>
  </AppCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { ProjectResponseData } from "@/api/projects/types";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import { resolveFileUrl } from "@/utils/url";
import { periodLabel } from "../../_lib/project-options";
import ProjectThumb from "../project-thumb/ProjectThumb.vue";

/**
 * Figma: „Lista projektów" — tabela z miniaturą okładki. Na wąskiej karcie wiersze zamieniają
 * się w kafelki (bez nagłówków kolumn). `locked` (konto demo) blokuje usuwanie.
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
.table {
  container-type: inline-size;
}

// Proporcje kolumn z makiety (reszta / 200 / 180 / 240 / 140 / 130 / 96 px przy pełnej szerokości).
.table__head,
.table__row {
  display: grid;
  grid-template-columns: minmax(11rem, 1.9fr) 1fr 1.1fr 1.2fr 0.7fr 0.65fr 5.5rem;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem var(--card-gutter);
}

.table__head {
  color: var(--color-text-muted);
  background: var(--color-section-alt);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.table__actions-head {
  text-align: right;
}

.table__row {
  padding-block: 0.875rem;
  border-top: 1px solid var(--color-border);
  transition: background-color 0.15s;

  &--selected {
    background: var(--color-primary-tint);
  }
}

.table__project {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  min-width: 0;
}

.table__name {
  overflow: hidden;
  font-size: 1rem;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.table__cell {
  min-width: 0;
  font-size: 0.9375rem;
}

.table__none {
  color: var(--color-text-faint);
}

.table__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.table__empty {
  padding: 1.5rem var(--card-gutter);
  color: var(--color-text-muted);
  border-top: 1px solid var(--color-border);
}

// Wąska karta: każdy projekt to kafelek — nazwa w pierwszym wierszu, pod nią dane i akcje.
@container (max-width: 60rem) {
  .table__head {
    display: none;
  }

  .table__row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.625rem 1rem;
    padding-block: 1rem;
  }

  .table__project {
    flex: 1 1 100%;
  }

  // Pusta komórka („—”) bez nagłówka kolumny tylko zaśmieca kafelek.
  .table__cell:has(> .table__none) {
    display: none;
  }

  // „Tak" albo sama liczba nic nie mówią bez nagłówka kolumny.
  .table__cell[data-label]::before {
    color: var(--color-text-muted);
    content: attr(data-label) ": ";
  }

  .table__actions {
    margin-left: auto;
  }
}
</style>
