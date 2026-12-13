<template>
  <AdminPage :title="t('admin.nav.files')" :subtitle="t('admin.files.subtitle')">
    <FileUpload :busy="uploading" :locked="isGuest" @upload="upload" />

    <FileList
      :files="items"
      :total="total"
      :loading="loading"
      :locked="isGuest"
      :page="page"
      :page-count="pageCount"
      :range-from="rangeFrom"
      :range-to="rangeTo"
      @filter="applyFilters"
      @preview="openPreview"
      @delete="remove"
      @page="goToPage"
    />

    <FilePreview
      v-if="preview"
      v-bind="preview"
      @close="closePreview"
      @prev="stepPreview(-1)"
      @next="stepPreview(1)"
    />
  </AdminPage>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import AdminPage from "@/components/shared/admin-page/AdminPage.vue";
import FilePreview from "@/components/ui/file-preview/FilePreview.vue";
import FileList from "./_components/file-list/FileList.vue";
import FileUpload from "./_components/file-upload/FileUpload.vue";
import { useFiles } from "./_lib/use-files";

const { t } = useI18n();
const {
  isGuest,
  items,
  total,
  loading,
  uploading,
  page,
  pageCount,
  rangeFrom,
  rangeTo,
  applyFilters,
  goToPage,
  upload,
  remove,
  preview,
  openPreview,
  closePreview,
  stepPreview,
} = useFiles();
</script>
