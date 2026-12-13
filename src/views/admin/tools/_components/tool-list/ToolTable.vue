<template>
  <div class="table" role="table" :aria-label="t('admin.tools.list.title')">
    <div class="table__head" role="row">
      <span role="columnheader">{{ t("admin.tools.columns.tool") }}</span>
      <span role="columnheader">{{ t("admin.tools.columns.category") }}</span>
      <span role="columnheader">{{ t("admin.tools.columns.level") }}</span>
      <span role="columnheader">{{ t("admin.tools.columns.order") }}</span>
      <span role="columnheader">{{ t("admin.tools.columns.link") }}</span>
      <span class="table__actions-head" role="columnheader">{{ t("admin.tools.columns.actions") }}</span>
    </div>

    <div
      v-for="tool in tools"
      :key="tool.id"
      class="table__row"
      :class="{ 'table__row--selected': tool.id === selectedId }"
      role="row"
      :aria-selected="tool.id === selectedId"
    >
      <div class="table__tool" role="cell">
        <LogoTile :src="resolveFileUrl(tool.images[0]?.url)" />
        <span class="table__name">{{ tool.name }}</span>
      </div>
      <span class="table__cell" role="cell">
        <AppChip v-if="tool.category" variant="outline">
          {{ t(`home.tools.category.${tool.category}`) }}
        </AppChip>
        <span v-else class="table__none">—</span>
      </span>
      <span class="table__cell table__level" role="cell">
        <template v-if="skillLevel(tool.progress) !== null">
          <LevelDots
            :level="skillLevel(tool.progress)!"
            :label="t('home.tools.levelOf', { level: skillLevel(tool.progress) })"
          />
          <span class="table__progress">{{ tool.progress }}</span>
        </template>
        <span v-else class="table__none">—</span>
      </span>
      <span class="table__cell" role="cell" :data-label="t('admin.tools.columns.order')">
        {{ tool.numeric ?? "—" }}
      </span>
      <span class="table__cell table__link" role="cell">
        <TextButton v-if="tool.link" :href="tool.link">{{ linkLabel(tool.link) }}</TextButton>
        <span v-else class="table__none">—</span>
      </span>
      <div class="table__actions" role="cell">
        <IconButton
          variant="square"
          size="sm"
          icon="pencil"
          :label="t('admin.tools.actions.edit', { name: tool.name ?? '' })"
          @click="emit('edit', tool)"
        />
        <IconButton
          variant="square"
          size="sm"
          :icon="locked ? 'lock' : 'trash'"
          :label="
            locked
              ? t('admin.tools.actions.deleteLocked')
              : t('admin.tools.actions.delete', { name: tool.name ?? '' })
          "
          :disabled="locked"
          @click="emit('delete', tool)"
        />
      </div>
    </div>

    <p v-if="!tools.length" class="table__empty">{{ emptyText }}</p>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { ToolResponseData } from "@/api/tools/types";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import LevelDots from "@/components/ui/level-dots/LevelDots.vue";
import LogoTile from "@/components/ui/logo-tile/LogoTile.vue";
import TextButton from "@/components/ui/text-button/TextButton.vue";
import { skillLevel } from "@/utils/skillLevel";
import { resolveFileUrl } from "@/utils/url";
import { linkLabel } from "../../_lib/tool-options";

/**
 * Figma: „Nagłówki kolumn" + wiersze listy narzędzi. Na wąskiej karcie tabela zamienia się
 * w listę kafelków (bez nagłówków kolumn). `locked` (konto demo) blokuje usuwanie.
 */
defineProps<{
  tools: ToolResponseData[];
  selectedId: string | null;
  locked: boolean;
  emptyText: string;
}>();

const emit = defineEmits<{
  (e: "edit", tool: ToolResponseData): void;
  (e: "delete", tool: ToolResponseData): void;
}>();

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.table {
  container-type: inline-size;
}

// Proporcje kolumn z makiety (reszta / 260 / 220 / 120 / 260 / 96 px przy pełnej szerokości).
.table__head,
.table__row {
  display: grid;
  grid-template-columns: minmax(10rem, 1.75fr) 1.3fr 1.1fr 0.6fr 1.3fr 5.5rem;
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

.table__tool {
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

.table__level {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.table__progress {
  color: var(--color-text-muted);
  font-size: 0.875rem;
  font-weight: 500;
}

.table__link {
  overflow: hidden;
  font-size: 0.875rem;
  text-overflow: ellipsis;
  white-space: nowrap;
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

// Wąska karta: każde narzędzie to kafelek — nazwa w pierwszym wierszu, pod nią dane i akcje.
@container (max-width: 56rem) {
  .table__head {
    display: none;
  }

  .table__row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.625rem 1rem;
    padding-block: 1rem;
  }

  .table__tool {
    flex: 1 1 100%;
  }

  // Pusta komórka („—”) bez nagłówka kolumny tylko zaśmieca kafelek.
  .table__cell:has(> .table__none) {
    display: none;
  }

  // Sama liczba kolejności nic nie mówi bez nagłówka kolumny.
  .table__cell[data-label]::before {
    color: var(--color-text-muted);
    content: attr(data-label) ": ";
  }

  .table__actions {
    margin-left: auto;
  }
}
</style>
