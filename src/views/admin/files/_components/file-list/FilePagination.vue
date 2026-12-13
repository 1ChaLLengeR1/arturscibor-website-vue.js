<template>
  <footer class="pagination">
    <p class="pagination__range">
      {{ t("admin.files.pagination.range", { from: rangeFrom, to: rangeTo, total }) }}
    </p>
    <nav class="pagination__pages" :aria-label="t('admin.files.pagination.label')">
      <IconButton
        variant="square"
        size="sm"
        icon="chevron-left"
        :label="t('admin.files.pagination.previous')"
        :disabled="page <= 1"
        @click="emit('change', page - 1)"
      />
      <span class="pagination__current" aria-live="polite">
        {{ t("admin.files.pagination.page", { page, pages: pageCount }) }}
      </span>
      <IconButton
        variant="square"
        size="sm"
        icon="chevron-right"
        :label="t('admin.files.pagination.next')"
        :disabled="page >= pageCount"
        @click="emit('change', page + 1)"
      />
    </nav>
  </footer>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import IconButton from "@/components/ui/icon-button/IconButton.vue";

/** Figma: „Paginacja". Zakres widocznych wierszy i przejście między stronami. */
defineProps<{
  page: number;
  pageCount: number;
  rangeFrom: number;
  rangeTo: number;
  total: number;
}>();

const emit = defineEmits<{ (e: "change", page: number): void }>();

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  padding: 1rem var(--card-gutter);
  border-top: 1px solid var(--color-border);
}

.pagination__range {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.pagination__pages {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.pagination__current {
  padding-inline: 0.25rem;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
}
</style>
