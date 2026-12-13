<template>
  <AdminPage :title="t('admin.nav.work')" :subtitle="t('admin.experience.subtitle')">
    <template #actions>
      <AppButton size="sm" icon="plus" icon-start @click="startCompanyCreate">
        {{ t("admin.experience.addCompany") }}
      </AppButton>
    </template>

    <div v-if="companyMode" ref="companyAnchor" class="experience__anchor">
      <CompanyForm
        v-model:logo="pendingLogo"
        :mode="companyMode"
        :draft="companyDraft"
        :current-logo-url="selected?.logo_url ?? null"
        :busy="companySaving"
        :locked="isGuest"
        :can-save="canSaveCompany"
        @remove-logo="removeLogo"
        @cancel="closeCompany"
        @submit="saveCompany"
      />
    </div>

    <CompanyList
      :companies="companies"
      :selected-id="selectedId"
      :locked="isGuest"
      @edit="startCompanyEdit"
      @delete="removeCompany"
    />

    <template v-if="selected">
      <div v-if="positionMode" ref="positionAnchor" class="experience__anchor">
        <PositionForm
          v-model:language="contentLang"
          :mode="positionMode"
          :company-name="selected.company_name"
          :draft="positionDraft"
          :busy="positionSaving"
          :loading="loadingContent"
          :can-save="canSavePosition"
          @cancel="closePosition"
          @submit="savePosition"
        />
      </div>

      <PositionList
        :company-name="selected.company_name"
        :positions="positions"
        :selected-id="editingPositionId"
        :locked="isGuest"
        @add="startPositionCreate"
        @edit="startPositionEdit"
        @delete="removePosition"
      />
    </template>
  </AdminPage>
</template>

<script setup lang="ts">
import { nextTick, ref, type Ref } from "vue";
import { useI18n } from "vue-i18n";
import type { WorkItemResponseData, WorkResponseData } from "@/api/work/types";
import AdminPage from "@/components/shared/admin-page/AdminPage.vue";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import CompanyForm from "./_components/company-form/CompanyForm.vue";
import CompanyList from "./_components/company-list/CompanyList.vue";
import PositionForm from "./_components/position-form/PositionForm.vue";
import PositionList from "./_components/position-list/PositionList.vue";
import { useCompanies } from "./_lib/use-companies";
import { usePositions } from "./_lib/use-positions";

const { t } = useI18n();

const {
  isGuest,
  companies,
  selectedId,
  selected,
  mode: companyMode,
  draft: companyDraft,
  pendingLogo,
  saving: companySaving,
  canSave: canSaveCompany,
  openCreate: openCompanyCreate,
  openEdit: openCompanyEdit,
  close: closeCompany,
  save: saveCompany,
  removeLogo,
  remove: removeCompany,
} = useCompanies();

const {
  positions,
  mode: positionMode,
  editingId: editingPositionId,
  draft: positionDraft,
  contentLang,
  saving: positionSaving,
  loadingContent,
  canSave: canSavePosition,
  openCreate: openPositionCreate,
  openEdit: openPositionEdit,
  close: closePosition,
  save: savePosition,
  remove: removePosition,
} = usePositions(selected);

// Formularze są nad swoimi listami — po otwarciu z dalekiego wiersza przewijamy do nich.
const companyAnchor = ref<HTMLElement | null>(null);
const positionAnchor = ref<HTMLElement | null>(null);

async function reveal(anchor: Ref<HTMLElement | null>): Promise<void> {
  await nextTick();
  anchor.value?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function startCompanyCreate(): void {
  openCompanyCreate();
  reveal(companyAnchor);
}

function startCompanyEdit(company: WorkResponseData): void {
  openCompanyEdit(company);
  reveal(companyAnchor);
}

function startPositionCreate(): void {
  openPositionCreate();
  reveal(positionAnchor);
}

function startPositionEdit(item: WorkItemResponseData): void {
  openPositionEdit(item);
  reveal(positionAnchor);
}
</script>

<style lang="scss" scoped>
.experience__anchor {
  // Zapas przy przewijaniu do formularza.
  scroll-margin-top: 1.5rem;
}
</style>
