<template>
  <AppCard :title="t('admin.tools.list.title')">
    <template #badge>
      <span class="list__count">{{ total }}</span>
    </template>
    <template #aside>
      <div class="list__filters">
        <SegmentedControl
          :label="t('admin.tools.list.filterLabel')"
          :options="categoryOptions"
          :model-value="category"
          @update:model-value="onCategory"
        />
        <FormField
          id="tool-search"
          class="list__search"
          dense
          hide-label
          type="search"
          icon="search"
          :label="t('admin.tools.list.search')"
          :placeholder="t('admin.tools.list.search')"
          :model-value="search"
          @update:model-value="emit('update:search', $event)"
        />
      </div>
    </template>

    <ToolTable
      :tools="tools"
      :selected-id="selectedId"
      :locked="locked"
      :empty-text="t(total ? 'admin.tools.list.emptyFiltered' : 'admin.tools.list.empty')"
      @edit="emit('edit', $event)"
      @delete="emit('delete', $event)"
    />

    <footer v-if="matching > 0" class="list__footer">
      <p>{{ t("admin.tools.list.shown", { shown: tools.length, total: matching }) }}</p>
      <TextButton v-if="matching > LIST_PREVIEW_SIZE" @click="emit('update:showAll', !showAll)">
        {{ t(showAll ? "admin.tools.list.showLess" : "admin.tools.list.showAll") }}
      </TextButton>
    </footer>
  </AppCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { ToolCategory, ToolResponseData } from "@/api/tools/types";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import FormField from "@/components/ui/form-field/FormField.vue";
import SegmentedControl from "@/components/ui/segmented-control/SegmentedControl.vue";
import type { SegmentOption } from "@/components/ui/segmented-control/types";
import TextButton from "@/components/ui/text-button/TextButton.vue";
import { isToolCategory, LIST_PREVIEW_SIZE, TOOL_CATEGORIES } from "../../_lib/tool-options";
import ToolTable from "./ToolTable.vue";

/**
 * Figma: „Lista narzędzi" — filtr kategorii, wyszukiwarka, tabela i stopka z rozwinięciem.
 * `tools` to wiersze do pokazania, `matching` — ile pasuje do filtrów, `total` — ile jest w ogóle.
 */
defineProps<{
  tools: ToolResponseData[];
  total: number;
  matching: number;
  category: ToolCategory | "";
  search: string;
  showAll: boolean;
  /** Narzędzie otwarte w formularzu — jego wiersz jest wyróżniony. */
  selectedId: string | null;
  locked: boolean;
}>();

const emit = defineEmits<{
  (e: "update:category", category: ToolCategory | ""): void;
  (e: "update:search", search: string): void;
  (e: "update:showAll", showAll: boolean): void;
  (e: "edit", tool: ToolResponseData): void;
  (e: "delete", tool: ToolResponseData): void;
}>();

const { t } = useI18n();

const categoryOptions = computed<SegmentOption[]>(() => [
  { value: "", label: t("admin.tools.list.all") },
  ...TOOL_CATEGORIES.map((value) => ({ value, label: t(`admin.tools.filter.${value}`) })),
]);

function onCategory(value: string): void {
  emit("update:category", isToolCategory(value) ? value : "");
}
</script>

<style lang="scss" scoped>
.list__count {
  color: var(--color-text-muted);
  font-size: 1rem;
}

.list__filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  min-width: 0;
  max-width: 100%;
}

// Makieta: wyszukiwarka 260 px, niższa niż pola formularza.
.list__search {
  --field-padding-block: 0.625rem;

  flex: 1 1 12rem;
  width: auto;
  max-width: 16.25rem;

  :deep(.field__input) {
    font-size: 0.875rem;
  }
}

.list__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  padding: 1rem var(--card-gutter);
  color: var(--color-text-muted);
  font-size: 0.875rem;
  border-top: 1px solid var(--color-border);
}

@media (max-width: 560px) {
  .list__search {
    max-width: none;
  }
}
</style>
