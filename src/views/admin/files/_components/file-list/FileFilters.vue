<template>
  <form class="filters" @submit.prevent="emit('submit', { ...filters })">
    <FormField
      id="file-filter-name"
      v-model="filters.name"
      class="filters__name"
      dense
      type="search"
      icon="search"
      :label="t('admin.files.filters.name')"
      :placeholder="t('admin.files.filters.namePlaceholder')"
    />
    <FormField
      id="file-filter-directory"
      class="filters__select"
      dense
      :label="t('admin.files.filters.directory')"
      :options="directoryOptions"
      :model-value="filters.directory"
      @update:model-value="filters.directory = $event as FileFilters['directory']"
    />
    <FormField
      id="file-filter-type"
      class="filters__select"
      dense
      :label="t('admin.files.filters.type')"
      :options="typeOptions"
      :model-value="filters.type"
      @update:model-value="filters.type = $event as FileFilters['type']"
    />
    <FormField
      id="file-filter-status"
      class="filters__select"
      dense
      :label="t('admin.files.filters.status')"
      :options="connectionOptions"
      :model-value="filters.connection"
      @update:model-value="filters.connection = $event as FileFilters['connection']"
    />
    <AppButton class="filters__submit" size="sm" type="submit">
      {{ t("admin.files.filters.submit") }}
    </AppButton>
  </form>
</template>

<script setup lang="ts">
import { computed, reactive } from "vue";
import { useI18n } from "vue-i18n";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import FormField from "@/components/ui/form-field/FormField.vue";
import type { FieldOption } from "@/components/ui/form-field/types";
import {
  emptyFilters,
  FILE_DIRECTORIES,
  FILE_CONNECTIONS,
  FILE_TYPES,
  type FileFilters,
} from "../../_lib/file-options";

/** Figma: „Filtry". Lista odświeża się po zatwierdzeniu („Filtruj" albo Enter), nie przy każdej zmianie. */
const emit = defineEmits<{ (e: "submit", filters: FileFilters): void }>();

const { t } = useI18n();

const filters = reactive<FileFilters>(emptyFilters());

function withAll(options: FieldOption[]): FieldOption[] {
  return [{ value: "", label: t("admin.files.filters.all") }, ...options];
}

const directoryOptions = computed(() =>
  withAll(FILE_DIRECTORIES.map((value) => ({ value, label: value })))
);
const typeOptions = computed(() =>
  withAll(FILE_TYPES.map((value) => ({ value, label: t(`admin.files.types.${value}`) })))
);
const connectionOptions = computed(() =>
  withAll(FILE_CONNECTIONS.map((value) => ({ value, label: t(`admin.files.connections.${value}`) })))
);
</script>

<style lang="scss" scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 1.25rem;
  padding: 1.5rem var(--card-gutter);
}

// Makieta: nazwa zajmuje resztę wiersza, listy po 240 px.
.filters__name {
  flex: 1 1 14rem;
}

.filters__select {
  flex: 1 1 10rem;
  max-width: 15rem;
}

// Przycisk tej samej wysokości co pola obok.
.filters__submit {
  min-height: 3.0625rem;
  padding-inline: 1.375rem;
}

@media (max-width: 560px) {
  .filters__select {
    max-width: none;
  }

  .filters__submit {
    flex: 1 1 100%;
  }
}
</style>
