<template>
  <div class="logo-field">
    <FileDropzone
      :id="id"
      :label="label"
      :title="t('admin.common.logoField.dropTitle')"
      :hint="hint"
      :accept="acceptFor('photo')"
      :multiple="false"
      :disabled="locked || busy"
      @files="emit('update:file', $event[0] ?? null)"
    />

    <FileRow v-if="shown" :name="shown.name" :meta="shown.meta">
      <template #thumb>
        <LogoTile size="md" :src="shown.url" />
      </template>
      <template #actions>
        <IconButton
          variant="square"
          size="sm"
          :icon="locked && !file ? 'lock' : 'trash'"
          :label="t(file ? 'admin.common.logoField.clear' : 'admin.common.logoField.remove')"
          :disabled="busy || (locked && !file)"
          @click="file ? emit('update:file', null) : emit('remove')"
        />
      </template>
    </FileRow>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import FileDropzone from "@/components/ui/file-dropzone/FileDropzone.vue";
import FileRow from "@/components/ui/file-row/FileRow.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import LogoTile from "@/components/ui/logo-tile/LogoTile.vue";
import {
  acceptFor,
  fileNameFromUrl,
  formatFileSize,
  formatsLabel,
  MAX_FILE_SIZE_MB,
} from "@/utils/files";
import type { SupportedLocale } from "@/utils/i18n";
import { resolveFileUrl } from "@/utils/url";

/**
 * Figma: „Obrazek" / „Logo" — uploader logo i wiersz „Wgrany plik" w formularzach panelu
 * (narzędzie, firma). Wybrany plik (`file`) czeka na zapis formularza i zasłania obecne logo;
 * kosz przy nim tylko cofa wybór, a przy obecnym logo prosi o jego usunięcie (`remove`).
 */
const props = defineProps<{
  id: string;
  label: string;
  file: File | null;
  /** Adres obecnego logo (ścieżka z backendu) albo `null`. */
  currentUrl: string | null;
  busy: boolean;
  locked: boolean;
}>();

const emit = defineEmits<{
  (e: "update:file", file: File | null): void;
  (e: "remove"): void;
}>();

const { t, locale } = useI18n();

// Podgląd wybranego pliku z pamięci przeglądarki; adres trzeba zwolnić przy zmianie i na końcu.
const previewUrl = ref<string | null>(null);

function releasePreview(): void {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
  previewUrl.value = null;
}

watch(
  () => props.file,
  (file) => {
    releasePreview();
    if (file) previewUrl.value = URL.createObjectURL(file);
  },
  { immediate: true }
);
onBeforeUnmount(releasePreview);

const shown = computed(() => {
  if (props.file) {
    const size = formatFileSize(props.file.size, locale.value as SupportedLocale);
    return {
      url: previewUrl.value,
      name: props.file.name,
      meta: t("admin.common.logoField.pending", { size }),
    };
  }
  if (props.currentUrl) {
    return {
      url: resolveFileUrl(props.currentUrl),
      name: fileNameFromUrl(props.currentUrl),
      meta: t("admin.common.logoField.current"),
    };
  }
  return null;
});

const hint = computed(() => {
  if (props.locked) return t("admin.common.logoField.locked");
  return t("admin.common.logoField.hint", { formats: formatsLabel("photo"), size: MAX_FILE_SIZE_MB });
});
</script>

<style lang="scss" scoped>
.logo-field {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}
</style>
