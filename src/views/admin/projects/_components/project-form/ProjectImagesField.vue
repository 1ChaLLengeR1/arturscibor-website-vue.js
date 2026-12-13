<template>
  <div class="images">
    <FileDropzone
      id="project-images"
      multiple
      :label="t('admin.projects.form.images')"
      :title="t('admin.projects.form.dropTitle')"
      :hint="hint"
      :accept="acceptFor('photo')"
      :disabled="locked || busy"
      @files="addFiles"
    />

    <ul v-if="current.length || pending.length" class="images__list">
      <li v-for="(image, index) in current" :key="image.file_id">
        <FileRow
          :name="image.url ? fileNameFromUrl(image.url) : t('admin.projects.form.imageFallback')"
          :meta="orderLabel(index)"
        >
          <template #thumb>
            <ProjectThumb :src="resolveFileUrl(image.url)" />
          </template>
          <template #actions>
            <IconButton
              variant="square"
              size="sm"
              :icon="locked ? 'lock' : 'trash'"
              :label="t('admin.projects.form.removeImage')"
              :disabled="locked || busy"
              @click="emit('remove', image.file_id)"
            />
          </template>
        </FileRow>
      </li>
      <li v-for="(item, index) in previews" :key="item.url">
        <FileRow
          :name="item.file.name"
          :meta="`${orderLabel(current.length + index)} · ${t('admin.projects.form.imagePending')}`"
        >
          <template #thumb>
            <ProjectThumb :src="item.url" />
          </template>
          <template #actions>
            <IconButton
              variant="square"
              size="sm"
              icon="trash"
              :label="t('admin.projects.form.clearImage')"
              :disabled="busy"
              @click="removePending(index)"
            />
          </template>
        </FileRow>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import type { ProjectImageData } from "@/api/projects/types";
import FileDropzone from "@/components/ui/file-dropzone/FileDropzone.vue";
import FileRow from "@/components/ui/file-row/FileRow.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import { acceptFor, fileNameFromUrl, formatsLabel, MAX_FILE_SIZE_MB } from "@/utils/files";
import { resolveFileUrl } from "@/utils/url";
import ProjectThumb from "../project-thumb/ProjectThumb.vue";

/**
 * Figma: „Zdjęcia" — uploader i wiersze „Wgrany plik". `current` to zdjęcia już podpięte
 * (kosz prosi o usunięcie — `remove`), `pending` — wybrane pliki czekające na zapis formularza
 * (kosz tylko cofa wybór). Pierwsze zdjęcie jest okładką.
 */
const props = defineProps<{
  current: ProjectImageData[];
  pending: File[];
  busy: boolean;
  locked: boolean;
}>();

const emit = defineEmits<{
  (e: "update:pending", files: File[]): void;
  (e: "remove", fileId: string): void;
}>();

const { t } = useI18n();

// Podglądy wybranych plików z pamięci przeglądarki; adresy trzeba zwalniać.
const previews = ref<{ file: File; url: string }[]>([]);

function releasePreviews(): void {
  for (const item of previews.value) URL.revokeObjectURL(item.url);
}

watch(
  () => props.pending,
  (files) => {
    const kept = previews.value.filter((item) => files.includes(item.file));
    for (const item of previews.value) {
      if (!kept.includes(item)) URL.revokeObjectURL(item.url);
    }
    previews.value = files.map(
      (file) =>
        kept.find((item) => item.file === file) ?? { file, url: URL.createObjectURL(file) }
    );
  },
  { immediate: true }
);
onBeforeUnmount(releasePreviews);

function addFiles(files: File[]): void {
  emit("update:pending", [...props.pending, ...files]);
}

function removePending(index: number): void {
  emit(
    "update:pending",
    props.pending.filter((_, position) => position !== index)
  );
}

function orderLabel(index: number): string {
  const order = t("admin.projects.form.imageOrder", { order: index + 1 });
  return index === 0 ? `${order} · ${t("admin.projects.form.imageCover")}` : order;
}

const hint = computed(() => {
  if (props.locked) return t("admin.projects.form.locked");
  return t("admin.projects.form.hint", { formats: formatsLabel("photo"), size: MAX_FILE_SIZE_MB });
});
</script>

<style lang="scss" scoped>
.images {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.images__list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  list-style: none;
}
</style>
