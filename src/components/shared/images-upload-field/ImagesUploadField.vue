<template>
  <div class="images">
    <FileDropzone
      :id="id"
      multiple
      :label="label"
      :title="t('admin.common.imagesField.dropTitle')"
      :hint="hint"
      :accept="acceptFor('photo')"
      :disabled="locked || busy"
      @files="addFiles"
    />

    <ul v-if="current.length || pending.length" class="images__list">
      <li v-for="(image, index) in current" :key="image.file_id">
        <FileRow
          :name="image.url ? fileNameFromUrl(image.url) : t('admin.common.imagesField.fallback')"
          :meta="orderLabel(index)"
        >
          <template #thumb>
            <ImageThumb :src="resolveFileUrl(image.url)" :shape="thumb" />
          </template>
          <template #actions>
            <IconButton
              variant="square"
              size="sm"
              :icon="locked ? 'lock' : 'trash'"
              :label="t('admin.common.imagesField.remove')"
              :disabled="locked || busy"
              @click="emit('remove', image.file_id)"
            />
          </template>
        </FileRow>
      </li>
      <li v-for="(item, index) in previews" :key="item.url">
        <FileRow
          :name="item.file.name"
          :meta="`${orderLabel(current.length + index)} · ${t('admin.common.imagesField.pending')}`"
        >
          <template #thumb>
            <ImageThumb :src="item.url" :shape="thumb" />
          </template>
          <template #actions>
            <IconButton
              variant="square"
              size="sm"
              icon="trash"
              :label="t('admin.common.imagesField.clear')"
              :disabled="busy"
              @click="removePending(index)"
            />
          </template>
        </FileRow>
      </li>
    </ul>
  </div>
</template>

<script lang="ts">
/** Zdjęcie już podpięte do rekordu (projekt, „O mnie"). */
export interface AttachedImage {
  file_id: string;
  url: string | null;
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import FileDropzone from "@/components/ui/file-dropzone/FileDropzone.vue";
import FileRow from "@/components/ui/file-row/FileRow.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import ImageThumb from "@/components/ui/image-thumb/ImageThumb.vue";
import { acceptFor, fileNameFromUrl, formatsLabel, MAX_FILE_SIZE_MB } from "@/utils/files";
import { resolveFileUrl } from "@/utils/url";

/**
 * Figma: „Zdjęcia" — uploader i wiersze „Wgrany plik" w formularzach panelu. `current` to
 * zdjęcia już podpięte (kosz prosi o usunięcie — `remove`), `pending` — wybrane pliki
 * czekające na zapis formularza (kosz tylko cofa wybór).
 */
const props = withDefaults(
  defineProps<{
  id: string;
  label: string;
  /** Dopisek przy pierwszym zdjęciu, np. „okładka". */
  firstNote?: string;
  /** Kadr miniatury. */
  thumb?: "wide" | "portrait";
  current: AttachedImage[];
  pending: File[];
  busy: boolean;
  locked: boolean;
}>(),
  { thumb: "wide" }
);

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
  const order = t("admin.common.imagesField.order", { order: index + 1 });
  return index === 0 && props.firstNote ? `${order} · ${props.firstNote}` : order;
}

const hint = computed(() => {
  if (props.locked) return t("admin.common.imagesField.locked");
  return t("admin.common.imagesField.hint", { formats: formatsLabel("photo"), size: MAX_FILE_SIZE_MB });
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
