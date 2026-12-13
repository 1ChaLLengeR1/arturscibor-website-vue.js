<template>
  <AppCard :title="t(mode === 'edit' ? 'admin.experience.position.editTitle' : 'admin.experience.position.createTitle')">
    <template #badge>
      <AppChip variant="tint">{{ companyName }}</AppChip>
    </template>
    <template #aside>
      <ContentLanguageSwitch
        :model-value="language"
        @update:model-value="emit('update:language', $event)"
      />
    </template>

    <form :id="FORM_ID" class="form" :aria-busy="loading" @submit.prevent="emit('submit')">
      <div class="form__row">
        <FormField
          :id="`position-title-${language}`"
          class="form__grow"
          dense
          :required="!hasTitle"
          :label="t('admin.experience.position.title')"
          :disabled="loading"
          :model-value="draft.titles[language]"
          @update:model-value="draft.titles[language] = $event"
        />
        <FormField
          id="position-type"
          class="form__fixed"
          dense
          :label="t('admin.experience.position.type')"
          :options="typeOptions"
          :model-value="draft.type"
          @update:model-value="onType"
        />
        <FormField
          :id="`position-location-${language}`"
          class="form__grow"
          dense
          :label="t('admin.experience.position.location')"
          :disabled="loading"
          :model-value="draft.locations[language]"
          @update:model-value="draft.locations[language] = $event"
        />
      </div>

      <div class="form__row">
        <FormField
          id="position-from"
          class="form__fixed"
          dense
          type="date"
          :label="t('admin.experience.position.dateFrom')"
          :model-value="draft.dateFrom"
          @update:model-value="draft.dateFrom = $event"
        />
        <FormField
          id="position-to"
          class="form__fixed"
          dense
          type="date"
          :label="t('admin.experience.position.dateTo')"
          :model-value="draft.dateTo"
          @update:model-value="draft.dateTo = $event"
        />
        <TagInput
          id="position-skills"
          class="form__skills"
          :label="t('admin.experience.position.skills')"
          :placeholder="t('admin.experience.position.addSkill')"
          :remove-label="(tag) => t('admin.experience.position.removeSkill', { name: tag })"
          :model-value="draft.skills"
          @update:model-value="draft.skills = $event"
        />
      </div>

      <FormField
        :id="`position-body-${language}`"
        class="form__body"
        dense
        multiline
        :rows="8"
        :label="t('admin.experience.position.body')"
        :disabled="loading"
        :model-value="draft.bodies[language]"
        @update:model-value="draft.bodies[language] = $event"
      />
    </form>

    <template #footer>
      <AppButton variant="secondary" size="sm" :disabled="busy" @click="emit('cancel')">
        {{ t("common.cancel") }}
      </AppButton>
      <AppButton size="sm" type="submit" :form="FORM_ID" :disabled="!canSave">
        {{ t(busy ? "admin.experience.saving" : "admin.experience.position.save") }}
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
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import FormField from "@/components/ui/form-field/FormField.vue";
import type { FieldOption } from "@/components/ui/form-field/types";
import TagInput from "@/components/ui/tag-input/TagInput.vue";
import { hasTranslation, type ContentLanguage } from "@/utils/content-language";
import {
  EMPLOYMENT_TYPES,
  isEmploymentType,
  type PositionDraft,
} from "../../_lib/experience-options";

const FORM_ID = "position-form";

/**
 * Figma: „Formularz — stanowisko". Tytuł, lokalizacja i opis dotyczą języka wybranego
 * przełącznikiem (oba języki są w `draft`, więc przełączenie nie gubi wpisanego tekstu),
 * pozostałe pola są wspólne. `draft` jest edytowany w miejscu — należy do composable widoku.
 */
const props = defineProps<{
  mode: "create" | "edit";
  /** Firma, do której należy stanowisko. */
  companyName: string;
  draft: PositionDraft;
  language: ContentLanguage;
  /** Trwa zapis. */
  busy: boolean;
  /** Trwa pobieranie treści edytowanego stanowiska. */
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

const typeOptions = computed<FieldOption[]>(() => [
  { value: "", label: t("admin.experience.position.noType") },
  ...EMPLOYMENT_TYPES.map((value) => ({ value, label: t(`work.employmentType.${value}`) })),
]);

function onType(value: string): void {
  props.draft.type = isEmploymentType(value) ? value : "";
}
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
  align-items: flex-start;
  gap: 1.25rem;
}

.form__grow {
  flex: 1 1 14rem;
}

// Makieta: forma zatrudnienia i daty po 260 px.
.form__fixed {
  flex: 0 1 16.25rem;
  min-width: 10rem;
}

.form__skills {
  flex: 1 1 20rem;
}

// Makieta: pole opisu 222 px.
.form__body :deep(textarea) {
  min-height: 13.875rem;
}

@media (max-width: 720px) {
  .form__fixed {
    flex: 1 1 10rem;
  }
}
</style>
