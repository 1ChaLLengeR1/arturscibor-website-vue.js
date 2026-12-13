<template>
  <AppCard :title="t('admin.about.hero.title')" :subtitle="t('admin.about.hero.subtitle')">
    <template #aside>
      <ContentLanguageSwitch
        :model-value="language"
        @update:model-value="emit('update:language', $event)"
      />
    </template>

    <form :id="FORM_ID" class="form" :aria-busy="loading" @submit.prevent="emit('submit')">
      <div class="form__data">
        <div class="form__row">
          <FormField
            id="about-name"
            class="form__grow"
            dense
            autocomplete="off"
            :maxlength="128"
            :label="t('admin.about.hero.name')"
            :disabled="loading"
            :model-value="draft.name"
            @update:model-value="draft.name = $event"
          />
          <FormField
            :id="`about-job-${language}`"
            class="form__grow"
            dense
            :maxlength="200"
            :label="t('admin.about.hero.jobTitle')"
            :disabled="loading"
            :model-value="draft.jobTitles[language]"
            @update:model-value="draft.jobTitles[language] = $event"
          />
        </div>
        <FormField
          :id="`about-headline-${language}`"
          class="form__headline"
          dense
          multiline
          :rows="3"
          :maxlength="200"
          :label="t('admin.about.hero.headline')"
          :disabled="loading"
          :model-value="draft.headlines[language]"
          @update:model-value="draft.headlines[language] = $event"
        />
        <FormField
          :id="`about-short-${language}`"
          class="form__short"
          dense
          multiline
          :rows="2"
          :maxlength="500"
          :label="t('admin.about.hero.shortDescription')"
          :disabled="loading"
          :model-value="draft.shortDescriptions[language]"
          @update:model-value="draft.shortDescriptions[language] = $event"
        />
      </div>

      <ImagesUploadField
        id="about-images"
        class="form__images"
        thumb="portrait"
        :label="t('admin.about.hero.images')"
        :first-note="t('admin.about.hero.imageHero')"
        :current="images"
        :pending="pendingImages"
        :busy="busy"
        :locked="locked"
        @update:pending="emit('update:pendingImages', $event)"
        @remove="emit('removeImage', $event)"
      />
    </form>

    <template #footer>
      <AppButton variant="secondary" size="sm" :disabled="busy || loading" @click="emit('cancel')">
        {{ t("common.cancel") }}
      </AppButton>
      <AppButton size="sm" type="submit" :form="FORM_ID" :disabled="!canSave">
        {{ t(busy ? "admin.about.saving" : "admin.about.save") }}
      </AppButton>
    </template>
  </AppCard>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { AboutMeImageData } from "@/api/aboutme/types";
import ContentLanguageSwitch from "@/components/shared/content-language-switch/ContentLanguageSwitch.vue";
import ImagesUploadField from "@/components/shared/images-upload-field/ImagesUploadField.vue";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import FormField from "@/components/ui/form-field/FormField.vue";
import type { ContentLanguage } from "@/utils/content-language";
import type { ProfileDraft } from "../../_lib/about-options";

const FORM_ID = "about-hero-form";

/**
 * Figma: „Formularz — hero". Stanowisko, nagłówek i krótki opis dotyczą języka wybranego
 * przełącznikiem, imię i nazwisko oraz zdjęcia są wspólne. „Anuluj" cofa niezapisane zmiany.
 * `draft` jest edytowany w miejscu — należy do composable widoku.
 */
defineProps<{
  draft: ProfileDraft;
  language: ContentLanguage;
  images: AboutMeImageData[];
  /** Zdjęcia wybrane do wgrania przy zapisie. */
  pendingImages: File[];
  /** Trwa zapis. */
  busy: boolean;
  /** Trwa pobieranie treści. */
  loading: boolean;
  /** Konto demo: formularz do obejrzenia, bez zapisu. */
  locked: boolean;
  canSave: boolean;
}>();

const emit = defineEmits<{
  (e: "update:language", language: ContentLanguage): void;
  (e: "update:pendingImages", files: File[]): void;
  (e: "removeImage", fileId: string): void;
  (e: "cancel"): void;
  (e: "submit"): void;
}>();

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 1.75rem 2.5rem;
  padding: 1.75rem var(--card-gutter);
  transition: opacity 0.15s;

  &[aria-busy="true"] {
    opacity: 0.6;
  }
}

.form__data {
  display: flex;
  flex: 1.7 1 30rem;
  flex-direction: column;
  gap: 1.25rem;
  min-width: 0;
}

.form__row {
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
}

.form__grow {
  flex: 1 1 14rem;
}

// Wysokości pól wielowierszowych z makiety (104 i 80 px) zamiast domyślnej.
.form__headline :deep(textarea) {
  min-height: 6.5rem;
}

.form__short :deep(textarea) {
  min-height: 5rem;
}

// Makieta: kolumna zdjęć ma 520 px; na węższej karcie spada pod pola.
.form__images {
  flex: 1 1 18rem;
  max-width: 32.5rem;
}

@media (max-width: 720px) {
  .form__images {
    max-width: none;
  }
}
</style>
