<template>
  <div class="table" role="table" :aria-label="t('admin.files.list.title')" :aria-busy="loading">
    <div class="table__head" role="row">
      <span role="columnheader">{{ t("admin.files.columns.file") }}</span>
      <span role="columnheader">{{ t("admin.files.columns.directory") }}</span>
      <span role="columnheader">{{ t("admin.files.columns.type") }}</span>
      <span role="columnheader">{{ t("admin.files.columns.size") }}</span>
      <span role="columnheader">{{ t("admin.files.columns.added") }}</span>
      <span role="columnheader">{{ t("admin.files.columns.status") }}</span>
      <span class="table__actions-head" role="columnheader">{{ t("admin.files.columns.actions") }}</span>
    </div>

    <div v-for="file in files" :key="file.id" class="table__row" role="row">
      <div class="table__file" role="cell">
        <span class="table__tile">
          <AppIcon :name="file.file_type === 'document' ? 'file' : 'eye'" :size="18" />
        </span>
        <span class="table__names">
          <span class="table__name">{{ file.original_name }}</span>
          <span class="table__stored">{{ storedLine(file) }}</span>
        </span>
      </div>
      <span class="table__cell" role="cell">{{ file.directory }}</span>
      <span class="table__cell" role="cell">{{ typeLabel(file.file_type) }}</span>
      <span class="table__cell" role="cell">{{ formatFileSize(file.size, language) }}</span>
      <time class="table__cell table__cell--muted" role="cell" :datetime="file.created_at">
        {{ formatFileDate(file.created_at, language) }}
      </time>
      <span class="table__cell" role="cell">
        <AppChip :variant="isAttached(file) ? 'tint' : 'muted'" :title="statusHint(file)">
          {{ statusLabel(file) }}
        </AppChip>
      </span>
      <div class="table__actions" role="cell">
        <IconButton
          variant="square"
          size="sm"
          icon="eye"
          :label="t('admin.files.actions.preview', { name: file.original_name })"
          :disabled="!file.url"
          @click="emit('preview', file)"
        />
        <IconButton
          variant="square"
          size="sm"
          :icon="locked || isAttached(file) ? 'lock' : 'trash'"
          :label="deleteLabel(file)"
          :disabled="locked || isAttached(file)"
          @click="emit('delete', file)"
        />
      </div>
    </div>

    <p v-if="!files.length" class="table__empty">
      {{ t(loading ? "admin.files.list.loading" : "admin.files.list.empty") }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FileItemData } from "@/api/common/file/types";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import AppIcon from "@/components/ui/app-icon/AppIcon.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import { formatFileSize } from "@/utils/files";
import type { SupportedLocale } from "@/utils/i18n";
import { isAttached, isKnownStatus, isKnownType, isUploadComplete } from "../../_lib/file-options";
import { formatFileDate, shortStoredName } from "../../_lib/format-file";

/**
 * Figma: „Nagłówki kolumn" + wiersze listy plików. Na wąskiej karcie tabela zamienia się
 * w listę kafelków (bez nagłówków kolumn). „Status" mówi, czy plik jest podpięty do treści;
 * podpiętego nie da się usunąć (trzeba go odłączyć w jego sekcji). `locked` (konto demo)
 * blokuje usuwanie w ogóle.
 */
const props = defineProps<{ files: FileItemData[]; loading: boolean; locked: boolean }>();

const emit = defineEmits<{
  (e: "preview", file: FileItemData): void;
  (e: "delete", file: FileItemData): void;
}>();

const { t, te, locale } = useI18n();
const language = computed(() => locale.value as SupportedLocale);

function storedLine(file: FileItemData): string {
  return [shortStoredName(file.name), file.mime_type].filter(Boolean).join(" · ");
}

// Nieznana wartość z backendu (nowy typ / status) pokazuje się surowo, zamiast jako brakujący klucz.
function typeLabel(fileType: string): string {
  return isKnownType(fileType) ? t(`admin.files.types.${fileType}`) : fileType;
}

/** Nazwa sekcji panelu, do której plik jest podpięty (nieznaną pokazujemy surowo). */
function sectionLabel(file: FileItemData): string {
  const section = file.attached_to ?? "";
  const key = `admin.files.sections.${section}`;
  return te(key) ? t(key) : section;
}

/** Podpięty / brak połączenia; plik z niedokończonym wgrywaniem pokazuje status wgrywania. */
function statusLabel(file: FileItemData): string {
  if (isAttached(file)) return t("admin.files.connections.attached");
  if (isUploadComplete(file)) return t("admin.files.connections.unattached");
  return isKnownStatus(file.status) ? t(`admin.files.statuses.${file.status}`) : file.status;
}

function statusHint(file: FileItemData): string | undefined {
  return isAttached(file) ? t("admin.files.attachedTo", { section: sectionLabel(file) }) : undefined;
}

function deleteLabel(file: FileItemData): string {
  if (props.locked) return t("admin.files.actions.deleteLocked");
  if (isAttached(file)) return t("admin.files.actions.deleteAttached", { section: sectionLabel(file) });
  return t("admin.files.actions.delete", { name: file.original_name });
}
</script>

<style lang="scss" scoped>
.table {
  container-type: inline-size;
}

// Proporcje kolumn z makiety (508 / 150 / 140 / 120 / 190 / 160 / 96 px przy pełnej szerokości).
.table__head,
.table__row {
  display: grid;
  grid-template-columns: minmax(11rem, 3.4fr) 1fr 0.93fr 0.8fr 1.27fr 1.07fr 5.5rem;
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
  border-top: 1px solid var(--color-border);
  transition: opacity 0.15s;
}

.table[aria-busy="true"] .table__row {
  opacity: 0.55;
}

.table__file {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  min-width: 0;
}

.table__tile {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  color: var(--color-accent-text);
  background: var(--color-primary-tint);
  border-radius: 10px;
}

.table__names {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.table__name,
.table__stored {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.table__name {
  font-size: 0.9375rem;
  font-weight: 500;
}

.table__stored {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}

.table__cell {
  min-width: 0;
  overflow: hidden;
  font-size: 0.9375rem;
  text-overflow: ellipsis;
  white-space: nowrap;

  &--muted {
    color: var(--color-text-muted);
  }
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

// Wąska karta: każdy plik to kafelek — nazwa w pierwszym wierszu, pod nią dane i akcje.
@container (max-width: 50rem) {
  .table__head {
    display: none;
  }

  .table__row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    padding-block: 1rem;
  }

  .table__file {
    flex: 1 1 100%;
  }

  .table__cell {
    color: var(--color-text-muted);
    font-size: 0.875rem;
  }

  .table__actions {
    margin-left: auto;
  }
}
</style>
