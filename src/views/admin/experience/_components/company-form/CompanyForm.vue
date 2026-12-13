<template>
  <AppCard :title="t(mode === 'edit' ? 'admin.experience.company.editTitle' : 'admin.experience.company.createTitle')">
    <template v-if="draft.name.trim()" #badge>
      <AppChip variant="tint">{{ draft.name.trim() }}</AppChip>
    </template>

    <form :id="FORM_ID" class="form" @submit.prevent="emit('submit')">
      <div class="form__data">
        <FormField
          id="company-name"
          class="form__name"
          dense
          required
          :maxlength="200"
          :label="t('admin.experience.company.name')"
          :model-value="draft.name"
          @update:model-value="draft.name = $event"
        />
        <FormField
          id="company-order"
          class="form__order"
          dense
          type="number"
          :min="0"
          :label="t('admin.experience.company.order')"
          :model-value="draft.order"
          @update:model-value="draft.order = $event"
        />
      </div>

      <LogoUploadField
        id="company-logo"
        class="form__logo"
        :label="t('admin.experience.company.logo')"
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
        {{ t(busy ? "admin.experience.saving" : "admin.experience.company.save") }}
      </AppButton>
    </template>
  </AppCard>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import LogoUploadField from "@/components/shared/logo-upload-field/LogoUploadField.vue";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import FormField from "@/components/ui/form-field/FormField.vue";
import type { CompanyDraft } from "../../_lib/experience-options";

const FORM_ID = "company-form";

/**
 * Figma: „Formularz — firma". Nazwa, kolejność i logo wgrywane przy zapisie.
 * `draft` jest edytowany w miejscu — należy do composable widoku.
 */
defineProps<{
  mode: "create" | "edit";
  draft: CompanyDraft;
  /** Plik logo wybrany do wgrania przy zapisie. */
  logo: File | null;
  currentLogoUrl: string | null;
  /** Trwa zapis. */
  busy: boolean;
  /** Konto demo: formularz do obejrzenia, bez zapisu. */
  locked: boolean;
  canSave: boolean;
}>();

const emit = defineEmits<{
  (e: "update:logo", file: File | null): void;
  (e: "removeLogo"): void;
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
}

.form__data {
  display: flex;
  flex: 1.7 1 24rem;
  flex-wrap: wrap;
  gap: 1.25rem;
  min-width: 0;
}

.form__name {
  flex: 1 1 14rem;
}

// Makieta: kolejność 220 px.
.form__order {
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
}
</style>
