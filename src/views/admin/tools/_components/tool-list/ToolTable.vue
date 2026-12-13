<template>
  <DataTable
    :label="t('admin.tools.list.title')"
    :columns="COLUMNS"
    :empty="tools.length ? undefined : emptyText"
  >
    <template #head>
      <span role="columnheader">{{ t("admin.tools.columns.tool") }}</span>
      <span role="columnheader">{{ t("admin.tools.columns.category") }}</span>
      <span role="columnheader">{{ t("admin.tools.columns.level") }}</span>
      <span role="columnheader">{{ t("admin.tools.columns.order") }}</span>
      <span role="columnheader">{{ t("admin.tools.columns.link") }}</span>
      <span role="columnheader" data-cell="actions">{{ t("admin.tools.columns.actions") }}</span>
    </template>

    <DataRow v-for="tool in tools" :key="tool.id" :selected="tool.id === selectedId">
      <div role="cell" data-cell="main">
        <LogoTile :src="resolveFileUrl(tool.images[0]?.url)" />
        <span class="tools-table__name">{{ tool.name }}</span>
      </div>
      <span v-if="tool.category" role="cell">
        <AppChip variant="outline">{{ t(`home.tools.category.${tool.category}`) }}</AppChip>
      </span>
      <span v-else role="cell" data-empty>—</span>
      <span v-if="skillLevel(tool.progress) !== null" class="tools-table__level" role="cell">
        <LevelDots
          :level="skillLevel(tool.progress)!"
          :label="t('home.tools.levelOf', { level: skillLevel(tool.progress) })"
        />
        <span class="tools-table__progress">{{ tool.progress }}</span>
      </span>
      <span v-else role="cell" data-empty>—</span>
      <span role="cell" :data-label="t('admin.tools.columns.order')">{{ tool.numeric ?? "—" }}</span>
      <span v-if="tool.link" class="tools-table__link" role="cell">
        <TextButton :href="tool.link">{{ linkLabel(tool.link) }}</TextButton>
      </span>
      <span v-else role="cell" data-empty>—</span>
      <div role="cell" data-cell="actions">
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
    </DataRow>
  </DataTable>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { ToolResponseData } from "@/api/tools/types";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import DataRow from "@/components/ui/data-table/DataRow.vue";
import DataTable from "@/components/ui/data-table/DataTable.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import LevelDots from "@/components/ui/level-dots/LevelDots.vue";
import LogoTile from "@/components/ui/logo-tile/LogoTile.vue";
import TextButton from "@/components/ui/text-button/TextButton.vue";
import { skillLevel } from "@/utils/skillLevel";
import { resolveFileUrl } from "@/utils/url";
import { linkLabel } from "../../_lib/tool-options";

// Proporcje kolumn z makiety (reszta / 260 / 220 / 120 / 260 / 96 px przy pełnej szerokości).
const COLUMNS = "minmax(10rem, 1.75fr) 1.3fr 1.1fr 0.6fr 1.3fr 5.5rem";

/** Figma: „Nagłówki kolumn" + wiersze listy narzędzi. `locked` (konto demo) blokuje usuwanie. */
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
.tools-table__name,
.tools-table__link {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tools-table__link {
  font-size: 0.875rem;
}

.tools-table__level {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.tools-table__progress {
  color: var(--color-text-muted);
  font-size: 0.875rem;
  font-weight: 500;
}
</style>
