<template>
  <AppCard :title="t('admin.files.list.title')">
    <template #aside>
      <AppChip variant="tint">{{ t("admin.files.list.total", { count: total }) }}</AppChip>
    </template>

    <FileFilters @submit="emit('filter', $event)" />
    <FileTable
      :files="files"
      :loading="loading"
      :locked="locked"
      @preview="emit('preview', $event)"
      @delete="emit('delete', $event)"
    />
    <FilePagination
      :page="page"
      :page-count="pageCount"
      :range-from="rangeFrom"
      :range-to="rangeTo"
      :total="total"
      @change="emit('page', $event)"
    />
  </AppCard>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { FileItemData } from "@/api/common/file/types";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import type { FileFilters as FileFiltersValue } from "../../_lib/file-options";
import FileFilters from "./FileFilters.vue";
import FilePagination from "./FilePagination.vue";
import FileTable from "./FileTable.vue";

/** Figma: „Lista plików" — filtry, tabela i paginacja w jednej karcie. */
defineProps<{
  files: FileItemData[];
  total: number;
  loading: boolean;
  locked: boolean;
  page: number;
  pageCount: number;
  rangeFrom: number;
  rangeTo: number;
}>();

const emit = defineEmits<{
  (e: "filter", filters: FileFiltersValue): void;
  (e: "preview", file: FileItemData): void;
  (e: "delete", file: FileItemData): void;
  (e: "page", page: number): void;
}>();

const { t } = useI18n();
</script>
