<template>
  <DataTable
    :label="t('admin.files.list.title')"
    :columns="COLUMNS"
    :busy="loading"
    :empty="files.length ? undefined : t(loading ? 'admin.files.list.loading' : 'admin.files.list.empty')"
  >
    <template #head>
      <span role="columnheader">{{ t("admin.files.columns.file") }}</span>
      <span role="columnheader">{{ t("admin.files.columns.directory") }}</span>
      <span role="columnheader">{{ t("admin.files.columns.type") }}</span>
      <span role="columnheader">{{ t("admin.files.columns.size") }}</span>
      <span role="columnheader">{{ t("admin.files.columns.added") }}</span>
      <span role="columnheader">{{ t("admin.files.columns.status") }}</span>
      <span role="columnheader" data-cell="actions">{{ t("admin.files.columns.actions") }}</span>
    </template>

    <DataRow v-for="file in files" :key="file.id">
      <div role="cell" data-cell="main">
        <span class="files-table__tile">
          <AppIcon :name="file.file_type === 'document' ? 'file' : 'eye'" :size="18" />
        </span>
        <span class="files-table__names">
          <span class="files-table__name">{{ file.original_name }}</span>
          <span class="files-table__stored">{{ storedLine(file) }}</span>
        </span>
      </div>
      <span class="files-table__cell" role="cell">{{ file.directory }}</span>
      <span class="files-table__cell" role="cell">{{ typeLabel(file.file_type) }}</span>
      <span class="files-table__cell" role="cell">{{ formatFileSize(file.size, language) }}</span>
      <time
        class="files-table__cell files-table__cell--muted"
        role="cell"
        :datetime="file.created_at"
      >
        {{ formatFileDate(file.created_at, language) }}
      </time>
      <span role="cell">
        <AppChip :variant="isAttached(file) ? 'tint' : 'muted'" :title="statusHint(file)">
          {{ statusLabel(file) }}
        </AppChip>
      </span>
      <div role="cell" data-cell="actions">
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
    </DataRow>
  </DataTable>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FileItemData } from "@/api/common/file/types";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import AppIcon from "@/components/ui/app-icon/AppIcon.vue";
import DataRow from "@/components/ui/data-table/DataRow.vue";
import DataTable from "@/components/ui/data-table/DataTable.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import { formatFileSize } from "@/utils/files";
import type { SupportedLocale } from "@/utils/i18n";
import { isAttached, isKnownStatus, isKnownType, isUploadComplete } from "../../_lib/file-options";
import { formatFileDate, shortStoredName } from "../../_lib/format-file";

// Proporcje kolumn z makiety (508 / 150 / 140 / 120 / 190 / 160 / 96 px przy pełnej szerokości).
const COLUMNS = "minmax(11rem, 3.4fr) 1fr 0.93fr 0.8fr 1.27fr 1.07fr 5.5rem";

/**
 * Figma: „Nagłówki kolumn" + wiersze listy plików. „Status" mówi, czy plik jest podpięty do treści;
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
.files-table__tile {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  color: var(--color-accent-text);
  background: var(--color-primary-tint);
  border-radius: 10px;
}

.files-table__names {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.files-table__name,
.files-table__stored,
.files-table__cell {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.files-table__name {
  font-size: 0.9375rem;
}

.files-table__stored {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 400;
}

.files-table__cell--muted {
  color: var(--color-text-muted);
}
</style>
