<template>
  <AppCard
    :title="t(mode === 'edit' ? 'admin.about.card.editTitle' : 'admin.about.card.createTitle')"
    :subtitle="t('admin.about.card.subtitleHint')"
  >
    <template #aside>
      <ContentLanguageSwitch
        :model-value="language"
        @update:model-value="emit('update:language', $event)"
      />
    </template>

    <form :id="FORM_ID" class="form" :aria-busy="loading" @submit.prevent="emit('submit')">
      <div class="form__row">
        <FormField
          id="card-icon"
          class="form__icon"
          dense
          :label="t('admin.about.card.icon')"
          :options="iconOptions"
          :model-value="draft.icon"
          @update:model-value="draft.icon = $event"
        />
        <FormField
          :id="`card-title-${language}`"
          class="form__grow"
          dense
          :required="!hasTitle"
          :maxlength="200"
          :label="t('admin.about.card.title')"
          :disabled="loading"
          :model-value="draft.titles[language]"
          @update:model-value="draft.titles[language] = $event"
        />
        <FormField
          :id="`card-subtitle-${language}`"
          class="form__grow"
          dense
          :maxlength="200"
          :label="t('admin.about.card.subtitle')"
          :disabled="loading"
          :model-value="draft.subtitles[language]"
          @update:model-value="draft.subtitles[language] = $event"
        />
        <FormField
          id="card-order"
          class="form__order"
          dense
          type="number"
          :min="0"
          :label="t('admin.about.card.order')"
          :model-value="draft.order"
          @update:model-value="draft.order = $event"
        />
      </div>
      <FormField
        :id="`card-description-${language}`"
        dense
        :maxlength="500"
        :label="t('admin.about.card.description')"
        :disabled="loading"
        :model-value="draft.descriptions[language]"
        @update:model-value="draft.descriptions[language] = $event"
      />
    </form>

    <template #footer>
      <AppButton variant="secondary" size="sm" :disabled="busy" @click="emit('cancel')">
        {{ t("common.cancel") }}
      </AppButton>
      <AppButton size="sm" type="submit" :form="FORM_ID" :disabled="!canSave">
        {{ t(busy ? "admin.about.saving" : "admin.about.card.save") }}
      </AppButton>
    </template>
  </AppCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import ContentLanguageSwitch from "@/components/shared/content-language-switch/ContentLanguageSwitch.vue";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import FormField from "@/components/ui/form-field/FormField.vue";
import type { FieldOption } from "@/components/ui/form-field/types";
import { CARD_ICON_KEYS } from "@/utils/about-cards";
import { hasTranslation, type ContentLanguage } from "@/utils/content-language";
import type { CardDraft } from "../../_lib/about-options";

const FORM_ID = "about-card-form";

/**
 * Figma: „Formularz — karta sekcji O mnie". Tytuł, podtytuł i opis dotyczą języka wybranego
 * przełącznikiem, ikona i kolejność są wspólne. `draft` jest edytowany w miejscu — należy
 * do composable widoku.
 */
const props = defineProps<{
  mode: "create" | "edit";
  draft: CardDraft;
  language: ContentLanguage;
  /** Trwa zapis. */
  busy: boolean;
  /** Trwa pobieranie treści edytowanej karty. */
  loading: boolean;
  canSave: boolean;
}>();

const emit = defineEmits<{
  (e: "update:language", language: ContentLanguage): void;
  (e: "cancel"): void;
  (e: "submit"): void;
}>();

const { t } = useI18n();

/** Tytuł wystarczy w jednym języku — drugi jest nim uzupełniany przy zapisie. */
const hasTitle = computed(() => hasTranslation(props.draft.titles));

/** Klucze ikon znane stronie; klucz zapisany w karcie, a nieznany, zostaje na liście. */
const iconOptions = computed<FieldOption[]>(() => {
  const keys = CARD_ICON_KEYS.includes(props.draft.icon) || !props.draft.icon
    ? CARD_ICON_KEYS
    : [props.draft.icon, ...CARD_ICON_KEYS];
  return keys.map((key) => ({ value: key, label: key }));
});
</script>

<style lang="scss" scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.75rem var(--card-gutter);
  transition: opacity 0.15s;

  &[aria-busy="true"] {
    opacity: 0.6;
  }
}

.form__row {
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
}

// Makieta: ikona 240 px, kolejność 160 px.
.form__icon {
  flex: 0 1 15rem;
  min-width: 9rem;
}

.form__grow {
  flex: 1 1 14rem;
}

.form__order {
  flex: 0 1 10rem;
  min-width: 7rem;
}
</style>
