<template>
  <AppCard :title="t(mode === 'edit' ? 'admin.projects.form.editTitle' : 'admin.projects.form.createTitle')">
    <template v-if="draft.name.trim()" #badge>
      <AppChip variant="tint">{{ draft.name.trim() }}</AppChip>
    </template>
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
            id="project-name"
            class="form__grow"
            dense
            required
            :maxlength="200"
            :label="t('admin.projects.form.name')"
            :model-value="draft.name"
            @update:model-value="draft.name = $event"
          />
          <FormField
            id="project-type"
            class="form__select"
            dense
            :label="t('admin.projects.form.type')"
            :options="typeOptions"
            :model-value="draft.type"
            @update:model-value="onType"
          />
          <FormField
            id="project-level"
            class="form__select"
            dense
            :label="t('admin.projects.form.level')"
            :options="levelOptions"
            :model-value="draft.level"
            @update:model-value="onLevel"
          />
        </div>

        <FormField
          :id="`project-short-${language}`"
          class="form__short"
          dense
          multiline
          :rows="2"
          :maxlength="280"
          :label="t('admin.projects.form.shortDescription')"
          :disabled="loading"
          :model-value="draft.shortDescriptions[language]"
          @update:model-value="draft.shortDescriptions[language] = $event"
        />
        <FormField
          :id="`project-description-${language}`"
          class="form__long"
          dense
          multiline
          :rows="7"
          :maxlength="10000"
          :label="t('admin.projects.form.description')"
          :disabled="loading"
          :model-value="draft.descriptions[language]"
          @update:model-value="draft.descriptions[language] = $event"
        />
        <FormField
          :id="`project-role-${language}`"
          dense
          :maxlength="500"
          :label="t('admin.projects.form.role')"
          :disabled="loading"
          :model-value="draft.roles[language]"
          @update:model-value="draft.roles[language] = $event"
        />

        <div class="form__row">
          <FormField
            id="project-started"
            class="form__grow"
            dense
            type="date"
            :label="t('admin.projects.form.startedAt')"
            :model-value="draft.startedAt"
            @update:model-value="draft.startedAt = $event"
          />
          <FormField
            id="project-completed"
            class="form__grow"
            dense
            type="date"
            :label="t('admin.projects.form.completedAt')"
            :model-value="draft.completedAt"
            @update:model-value="draft.completedAt = $event"
          />
          <FormField
            id="project-order"
            class="form__order"
            dense
            type="number"
            :min="0"
            :label="t('admin.projects.form.order')"
            :model-value="draft.order"
            @update:model-value="draft.order = $event"
          />
          <ToggleSwitch
            id="project-support"
            class="form__support"
            :label="t('admin.projects.form.support')"
            :on-text="t('admin.projects.yes')"
            :off-text="t('admin.projects.no')"
            :model-value="draft.support"
            @update:model-value="draft.support = $event"
          />
        </div>

        <div class="form__row">
          <FormField
            id="project-live"
            class="form__grow"
            dense
            raw
            type="url"
            placeholder="https://"
            :maxlength="500"
            :label="t('admin.projects.form.liveUrl')"
            :model-value="draft.liveUrl"
            @update:model-value="draft.liveUrl = $event"
          />
          <FormField
            id="project-github"
            class="form__grow"
            dense
            raw
            type="url"
            placeholder="https://github.com/…"
            :maxlength="500"
            :label="t('admin.projects.form.githubUrl')"
            :model-value="draft.githubUrl"
            @update:model-value="draft.githubUrl = $event"
          />
        </div>

        <TagInput
          id="project-technologies"
          :label="t('admin.projects.form.technologies')"
          :placeholder="t('admin.projects.form.addTechnology')"
          :remove-label="(tag) => t('admin.projects.form.removeTechnology', { name: tag })"
          :model-value="draft.technologies"
          @update:model-value="draft.technologies = $event"
        />
      </div>

      <ImagesUploadField
        id="project-images"
        class="form__images"
        :label="t('admin.projects.form.images')"
        :first-note="t('admin.projects.form.imageCover')"
        :current="currentImages"
        :pending="pendingImages"
        :busy="busy"
        :locked="locked"
        @update:pending="emit('update:pendingImages', $event)"
        @remove="emit('removeImage', $event)"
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
import type { ProjectImageData } from "@/api/projects/types";
import ImagesUploadField from "@/components/shared/images-upload-field/ImagesUploadField.vue";
import ContentLanguageSwitch from "@/components/shared/content-language-switch/ContentLanguageSwitch.vue";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import FormField from "@/components/ui/form-field/FormField.vue";
import type { FieldOption } from "@/components/ui/form-field/types";
import TagInput from "@/components/ui/tag-input/TagInput.vue";
import ToggleSwitch from "@/components/ui/toggle-switch/ToggleSwitch.vue";
import type { ContentLanguage } from "@/utils/content-language";
import {
  isProjectLevel,
  isProjectType,
  PROJECT_LEVELS,
  PROJECT_TYPES,
  type ProjectDraft,
} from "../../_lib/project-options";

const FORM_ID = "project-form";

/**
 * Figma: „Formularz — projekt". Krótki opis, opis i rola dotyczą języka wybranego
 * przełącznikiem (oba języki są w `draft`, więc przełączenie nie gubi wpisanego tekstu),
 * pozostałe pola są wspólne. `draft` jest edytowany w miejscu — należy do composable widoku.
 */
const props = defineProps<{
  mode: "create" | "edit";
  draft: ProjectDraft;
  language: ContentLanguage;
  currentImages: ProjectImageData[];
  /** Zdjęcia wybrane do wgrania przy zapisie. */
  pendingImages: File[];
  /** Trwa zapis. */
  busy: boolean;
  /** Trwa pobieranie treści edytowanego projektu. */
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

const typeOptions = computed<FieldOption[]>(() => [
  { value: "", label: t("admin.projects.form.none") },
  ...PROJECT_TYPES.map((value) => ({ value, label: t(`admin.projects.types.${value}`) })),
]);

const levelOptions = computed<FieldOption[]>(() => [
  { value: "", label: t("admin.projects.form.none") },
  ...PROJECT_LEVELS.map((value) => ({ value, label: t(`projects.level.${value}`) })),
]);

const submitLabel = computed(() => {
  if (props.busy) return "admin.projects.form.saving";
  return props.mode === "edit" ? "admin.projects.form.save" : "admin.projects.form.create";
});

function onType(value: string): void {
  props.draft.type = isProjectType(value) ? value : "";
}

function onLevel(value: string): void {
  props.draft.level = isProjectLevel(value) ? value : "";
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
  flex: 1 1 11rem;
}

// Makieta: typ 240 px, poziom 220 px.
.form__select {
  flex: 0 1 14.5rem;
  min-width: 10rem;
}

// Makieta: kolejność 140 px, przełącznik 180 px.
.form__order {
  flex: 0 1 8.75rem;
  min-width: 6rem;
}

.form__support {
  flex: 0 0 auto;
}

// Wysokości pól wielowierszowych z makiety (76 i 190 px) zamiast domyślnej.
.form__short :deep(textarea) {
  min-height: 4.75rem;
}

.form__long :deep(textarea) {
  min-height: 11.875rem;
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

  .form__select,
  .form__order {
    flex: 1 1 10rem;
  }
}
</style>
