<template>
  <AppCard :title="t('admin.about.body.title')" :subtitle="t('admin.about.body.subtitle')">
    <template #aside>
      <ContentLanguageSwitch
        :model-value="language"
        @update:model-value="emit('update:language', $event)"
      />
    </template>

    <form :id="FORM_ID" class="form" :aria-busy="loading" @submit.prevent="emit('submit')">
      <FormField
        :id="`about-body-${language}`"
        class="form__body"
        dense
        multiline
        :rows="6"
        :maxlength="20000"
        :label="t('admin.about.body.content')"
        :disabled="loading"
        :model-value="draft.bodies[language]"
        @update:model-value="draft.bodies[language] = $event"
      />
    </form>

    <template #footer>
      <AppButton size="sm" type="submit" :form="FORM_ID" :disabled="!canSave">
        {{ t(busy ? "admin.about.saving" : "admin.about.save") }}
      </AppButton>
    </template>
  </AppCard>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import ContentLanguageSwitch from "@/components/shared/content-language-switch/ContentLanguageSwitch.vue";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import FormField from "@/components/ui/form-field/FormField.vue";
import type { ContentLanguage } from "@/utils/content-language";
import type { ProfileDraft } from "../../_lib/about-options";

const FORM_ID = "about-body-form";

/**
 * Figma: „Formularz — body_markdown". Długi opis w języku wybranym przełącznikiem, zapisywany
 * osobno od „Hero". `draft` jest edytowany w miejscu — należy do composable widoku.
 */
defineProps<{
  draft: ProfileDraft;
  language: ContentLanguage;
  /** Trwa zapis. */
  busy: boolean;
  /** Trwa pobieranie treści. */
  loading: boolean;
  canSave: boolean;
}>();

const emit = defineEmits<{
  (e: "update:language", language: ContentLanguage): void;
  (e: "submit"): void;
}>();

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.form {
  padding: 1.75rem var(--card-gutter);
  transition: opacity 0.15s;

  &[aria-busy="true"] {
    opacity: 0.6;
  }
}

// Makieta: pole treści 150 px.
.form__body :deep(textarea) {
  min-height: 9.375rem;
}
</style>
