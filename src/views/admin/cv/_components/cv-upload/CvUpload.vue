<template>
  <AppCard :title="t('admin.cv.upload.title')">
    <div class="upload">
      <FormField
        id="cv-upload-language"
        class="upload__select"
        dense
        :label="t('admin.cv.upload.language')"
        :options="languageOptions"
        :disabled="locked || busy"
        :model-value="lang"
        @update:model-value="onLanguage"
      />

      <FileDropzone
        id="cv-upload-file"
        :label="t('admin.cv.upload.label')"
        :title="file ? file.name : t('admin.cv.upload.dropTitle')"
        :hint="hint"
        :accept="CV_ACCEPT"
        :multiple="false"
        :disabled="locked || busy"
        @files="emit('update:file', $event[0] ?? null)"
      />
    </div>

    <template #footer>
      <AppButton v-if="file && !busy" variant="secondary" size="sm" @click="emit('update:file', null)">
        {{ t("admin.cv.upload.clear") }}
      </AppButton>
      <AppButton size="sm" :disabled="locked || busy || !file" @click="emit('submit')">
        {{ t(replaces ? "admin.cv.upload.replace" : "admin.cv.upload.submit") }}
      </AppButton>
    </template>
  </AppCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { CvLanguage } from "@/api/cv/types";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import FileDropzone from "@/components/ui/file-dropzone/FileDropzone.vue";
import FormField from "@/components/ui/form-field/FormField.vue";
import type { FieldOption } from "@/components/ui/form-field/types";
import { formatFileSize, MAX_FILE_SIZE_MB } from "@/utils/files";
import type { SupportedLocale } from "@/utils/i18n";
import { CV_ACCEPT, CV_LANGUAGES, isCvLanguage } from "../../_lib/cv-options";

/**
 * Figma: „Formularz — nowe CV". Strefa tylko wybiera plik — wysyła go dopiero przycisk,
 * bo podmiana kasuje poprzednie CV. `replaces` mówi, czy w wybranym języku plik już jest.
 */
const props = defineProps<{
  lang: CvLanguage;
  file: File | null;
  busy: boolean;
  locked: boolean;
  replaces: boolean;
}>();

const emit = defineEmits<{
  (e: "update:lang", lang: CvLanguage): void;
  (e: "update:file", file: File | null): void;
  (e: "submit"): void;
}>();

const { t, locale } = useI18n();

const languageOptions = computed<FieldOption[]>(() =>
  CV_LANGUAGES.map((value) => ({ value, label: t(`admin.cv.languages.${value}`) }))
);

function onLanguage(value: string): void {
  if (isCvLanguage(value)) emit("update:lang", value);
}

const hint = computed(() => {
  if (props.locked) return t("admin.cv.upload.locked");
  if (props.busy) return t("admin.cv.upload.busy");
  if (props.file) {
    return t("admin.cv.upload.selected", {
      size: formatFileSize(props.file.size, locale.value as SupportedLocale),
    });
  }
  return t("admin.cv.upload.hint", { size: MAX_FILE_SIZE_MB });
});
</script>

<style lang="scss" scoped>
.upload {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.75rem var(--card-gutter);
}

// Jak w formularzu plików: pole 320 px, na wąskim ekranie cały wiersz.
.upload__select {
  max-width: 20rem;

  @media (max-width: 560px) {
    max-width: none;
  }
}
</style>
