<template>
  <AdminPage :title="t('admin.nav.tools')" :subtitle="t('admin.tools.subtitle')">
    <template #actions>
      <AppButton size="sm" icon="plus" icon-start @click="startCreate">
        {{ t("admin.tools.add") }}
      </AppButton>
    </template>

    <div v-if="mode" ref="formAnchor" class="tools__form">
      <ToolForm
        v-model:language="contentLang"
        v-model:logo="pendingLogo"
        :mode="mode"
        :draft="draft"
        :current-logo-url="currentLogo?.url ?? null"
        :busy="saving"
        :loading="loadingContent"
        :locked="isGuest"
        :can-save="canSave"
        @remove-logo="removeLogo"
        @cancel="close"
        @submit="save"
      />
    </div>

    <ToolList
      v-model:category="category"
      v-model:search="search"
      v-model:show-all="showAll"
      :tools="visible"
      :total="total"
      :matching="filtered.length"
      :selected-id="editingId"
      :locked="isGuest"
      @edit="startEdit"
      @delete="remove"
    />
  </AdminPage>
</template>

<script setup lang="ts">
import { nextTick, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { ToolResponseData } from "@/api/tools/types";
import AdminPage from "@/components/shared/admin-page/AdminPage.vue";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import ToolForm from "./_components/tool-form/ToolForm.vue";
import ToolList from "./_components/tool-list/ToolList.vue";
import { useTools } from "./_lib/use-tools";

const { t } = useI18n();
const {
  isGuest,
  total,
  filtered,
  visible,
  category,
  search,
  showAll,
  mode,
  editingId,
  draft,
  contentLang,
  pendingLogo,
  currentLogo,
  saving,
  loadingContent,
  canSave,
  openCreate,
  openEdit,
  close,
  save,
  removeLogo,
  remove,
} = useTools();

// Formularz jest nad listą — po otwarciu z dalekiego wiersza przewijamy do niego.
const formAnchor = ref<HTMLElement | null>(null);

async function revealForm(): Promise<void> {
  await nextTick();
  formAnchor.value?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function startCreate(): void {
  openCreate();
  revealForm();
}

function startEdit(tool: ToolResponseData): void {
  openEdit(tool);
  revealForm();
}
</script>

<style lang="scss" scoped>
.tools__form {
  // Zapas na przyklejony pasek nawigacji przy przewijaniu do formularza.
  scroll-margin-top: 1.5rem;
}
</style>
