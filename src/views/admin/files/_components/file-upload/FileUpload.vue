<template>
  <AppCard :title="t('admin.files.upload.title')">
    <div class="upload">
      <div class="upload__row">
        <FormField
          id="file-upload-directory"
          class="upload__select"
          dense
          :label="t('admin.files.upload.directory')"
          :options="directoryOptions"
          :disabled="locked"
          :model-value="directory"
          @update:model-value="directory = $event as FileDirectory"
        />
        <FormField
          id="file-upload-type"
          class="upload__select"
          dense
          :label="t('admin.files.upload.type')"
          :options="typeOptions"
          :disabled="locked"
          :model-value="fileType"
          @update:model-value="fileType = $event as FileType"
        />
      </div>

      <FileDropzone
        id="file-upload-files"
        :label="t('admin.files.upload.label')"
        :title="t('admin.files.upload.dropTitle')"
        :hint="hint"
        :accept="acceptFor(fileType)"
        :disabled="locked || busy"
        @files="emit('upload', $event, directory, fileType)"
      />
    </div>
  </AppCard>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { FileDirectory, FileType } from "@/api/common/file/types";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import FileDropzone from "@/components/ui/file-dropzone/FileDropzone.vue";
import FormField from "@/components/ui/form-field/FormField.vue";
import type { FieldOption } from "@/components/ui/form-field/types";
import { MAX_FILE_SIZE_MB } from "@/utils/files";
import {
  acceptFor,
  FILE_DIRECTORIES,
  FILE_TYPES,
  formatsLabel,
} from "../../_lib/file-options";

/**
 * Figma: „Formularz — dodawanie plików". Katalog i typ dotyczą wszystkich plików z jednego
 * upuszczenia. `locked` (konto demo) wyłącza formularz, `busy` — na czas wysyłania.
 */
const props = defineProps<{ busy: boolean; locked: boolean }>();

const emit = defineEmits<{
  (e: "upload", files: File[], directory: FileDirectory, fileType: FileType): void;
}>();

const { t } = useI18n();

const directory = ref<FileDirectory>("projects");
const fileType = ref<FileType>("photo");

const directoryOptions: FieldOption[] = FILE_DIRECTORIES.map((value) => ({ value, label: value }));
const typeOptions = computed<FieldOption[]>(() =>
  FILE_TYPES.map((value) => ({ value, label: t(`admin.files.types.${value}`) }))
);

const hint = computed(() => {
  if (props.locked) return t("admin.files.upload.locked");
  if (props.busy) return t("admin.files.upload.busy");
  return t("admin.files.upload.hint", {
    formats: formatsLabel(fileType.value),
    size: MAX_FILE_SIZE_MB,
  });
});
</script>

<style lang="scss" scoped>
.upload {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.75rem var(--card-gutter);
}

.upload__row {
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
}

// Makieta: pola po 320 px; na wąskim ekranie każde zajmuje cały wiersz.
.upload__select {
  flex: 1 1 14rem;
  max-width: 20rem;

  @media (max-width: 560px) {
    max-width: none;
  }
}
</style>
