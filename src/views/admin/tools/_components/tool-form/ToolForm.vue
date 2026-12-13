<template>
  <AppCard :title="t(mode === 'edit' ? 'admin.tools.form.editTitle' : 'admin.tools.form.createTitle')">
    <template v-if="chipName" #badge>
      <AppChip variant="tint" size="md">{{ chipName }}</AppChip>
    </template>
    <template #aside>
      <ContentLanguageSwitch
        :model-value="language"
        @update:model-value="emit('update:language', $event)"
      />
    </template>

    <form :id="FORM_ID" class="form" :aria-busy="loading" @submit.prevent="emit('submit')">
      <div class="form__data">
        <FormField
          :id="`tool-name-${language}`"
          dense
          :required="!chipName"
          :maxlength="128"
          :label="t('admin.tools.form.name')"
          :disabled="loading"
          :model-value="draft.names[language]"
          @update:model-value="draft.names[language] = $event"
        />
        <FormField
          :id="`tool-description-${language}`"
          dense
          multiline
          :rows="4"
          :maxlength="2000"
          :label="t('admin.tools.form.description')"
          :disabled="loading"
          :model-value="draft.descriptions[language]"
          @update:model-value="draft.descriptions[language] = $event"
        />

        <div class="form__row">
          <FormField
            id="tool-category"
            class="form__wide"
            dense
            :label="t('admin.tools.form.category')"
            :options="categoryOptions"
            :model-value="draft.category"
            @update:model-value="onCategory"
          />
          <FormField
            id="tool-order"
            class="form__narrow"
            dense
            type="number"
            :min="0"
            :label="t('admin.tools.form.order')"
            :model-value="draft.order"
            @update:model-value="draft.order = $event"
          />
          <FormField
            id="tool-link"
            class="form__wide"
            dense
            raw
            type="url"
            placeholder="https://"
            :maxlength="500"
            :label="t('admin.tools.form.link')"
            :model-value="draft.link"
            @update:model-value="draft.link = $event"
          />
        </div>

        <SkillLevelField
          id="tool-progress"
          :label="t('admin.tools.form.level')"
          :model-value="draft.progress"
          @update:model-value="draft.progress = $event"
        />
      </div>

      <LogoUploadField
        id="tool-logo"
        class="form__logo"
        :label="t('admin.tools.form.logo')"
        :file="logo"
        :current-url="currentLogoUrl"
        :busy="busy"
        :locked="locked"
        @update:file="emit('update:logo', $event)"
        @remove="emit('removeLogo')"
      />
    </form>

    <template #footer>
      <AppButton variant="secondary" size="sm" :disabled="busy" @click="emit('cancel')">
        {{ t("common.cancel") }}
      </AppButton>
      <AppButton size="sm" type="submit" :form="FORM_ID" :disabled="!canSave">
        {{ t(submitLabel) }}
      </AppButton>
    </template>
  </AppCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import FormField from "@/components/ui/form-field/FormField.vue";
import type { FieldOption } from "@/components/ui/form-field/types";
import LogoUploadField from "@/components/shared/logo-upload-field/LogoUploadField.vue";
import ContentLanguageSwitch from "@/components/shared/content-language-switch/ContentLanguageSwitch.vue";
import { translatedOrOther, type ContentLanguage } from "@/utils/content-language";
import { isToolCategory, TOOL_CATEGORIES, type ToolDraft } from "../../_lib/tool-options";
import SkillLevelField from "./SkillLevelField.vue";

const FORM_ID = "tool-form";

/**
 * Figma: „Formularz — dodawanie / edycja". Nazwa i opis dotyczą języka wybranego
 * przełącznikiem (oba są w `draft`, więc przełączenie nie gubi wpisanego tekstu), pozostałe
 * pola są wspólne. `draft` jest edytowany w miejscu — należy do composable widoku.
 */
const props = defineProps<{
  mode: "create" | "edit";
  draft: ToolDraft;
  language: ContentLanguage;
  /** Plik logo wybrany do wgrania przy zapisie. */
  logo: File | null;
  currentLogoUrl: string | null;
  /** Trwa zapis. */
  busy: boolean;
  /** Trwa pobieranie treści edytowanego narzędzia. */
  loading: boolean;
  /** Konto demo: formularz do obejrzenia, bez zapisu. */
  locked: boolean;
  canSave: boolean;
}>();

const emit = defineEmits<{
  (e: "update:language", language: ContentLanguage): void;
  (e: "update:logo", file: File | null): void;
  (e: "removeLogo"): void;
  (e: "cancel"): void;
  (e: "submit"): void;
}>();

const { t } = useI18n();

/** Nazwa przy tytule: w języku formularza, a gdy jej brak — w drugim. */
const chipName = computed(() => translatedOrOther(props.draft.names, props.language));

const categoryOptions = computed<FieldOption[]>(() => [
  { value: "", label: t("admin.tools.form.noCategory") },
  ...TOOL_CATEGORIES.map((value) => ({ value, label: t(`home.tools.category.${value}`) })),
]);

const submitLabel = computed(() => {
  if (props.busy) return "admin.tools.form.saving";
  return props.mode === "edit" ? "admin.tools.form.save" : "admin.tools.form.create";
});

function onCategory(value: string): void {
  props.draft.category = isToolCategory(value) ? value : "";
}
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
  flex: 1.6 1 26rem;
  flex-direction: column;
  gap: 1.25rem;
  min-width: 0;

  // Opis jest krótki — niższe pole niż domyślne pole wielowierszowe.
  :deep(textarea) {
    min-height: 7.75rem;
  }
}

.form__row {
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
}

.form__wide {
  flex: 1 1 9rem;
}

// Makieta: 220 px; na węższej karcie oddaje miejsce, żeby trzy pola zostały w jednym wierszu.
.form__narrow {
  flex: 0 1 13.75rem;
  min-width: 8rem;
}

// Makieta: kolumna logo ma 520 px; na węższej karcie spada pod pola.
.form__logo {
  flex: 1 1 18rem;
  max-width: 32.5rem;
}

@media (max-width: 720px) {
  .form__logo {
    max-width: none;
  }

  .form__narrow {
    flex: 1 1 12rem;
  }
}
</style>
