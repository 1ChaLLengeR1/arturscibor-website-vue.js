<template>
  <AdminPage :title="t('admin.nav.projects')" :subtitle="t('admin.projects.subtitle')">
    <template #actions>
      <AppButton size="sm" icon="plus" icon-start @click="startCreate">
        {{ t("admin.projects.add") }}
      </AppButton>
    </template>

    <div v-if="mode" ref="formAnchor" class="projects__form">
      <ProjectForm
        v-model:language="contentLang"
        v-model:pending-images="pendingImages"
        :mode="mode"
        :draft="draft"
        :current-images="currentImages"
        :busy="saving"
        :loading="loadingContent"
        :locked="isGuest"
        :can-save="canSave"
        @remove-image="removeImage"
        @cancel="close"
        @submit="save"
      />
    </div>

    <ProjectList
      :projects="projects"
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
import type { ProjectResponseData } from "@/api/projects/types";
import AdminPage from "@/components/shared/admin-page/AdminPage.vue";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import ProjectForm from "./_components/project-form/ProjectForm.vue";
import ProjectList from "./_components/project-list/ProjectList.vue";
import { useProjects } from "./_lib/use-projects";

const { t } = useI18n();
const {
  isGuest,
  projects,
  mode,
  editingId,
  draft,
  contentLang,
  pendingImages,
  currentImages,
  saving,
  loadingContent,
  canSave,
  openCreate,
  openEdit,
  close,
  save,
  removeImage,
  remove,
} = useProjects();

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

function startEdit(project: ProjectResponseData): void {
  openEdit(project);
  revealForm();
}
</script>

<style lang="scss" scoped>
.projects__form {
  // Zapas przy przewijaniu do formularza.
  scroll-margin-top: 1.5rem;
}
</style>
