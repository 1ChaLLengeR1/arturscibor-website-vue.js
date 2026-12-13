<template>
  <AdminPage :title="t('admin.nav.cv')" :subtitle="t('admin.cv.subtitle')">
    <CvCurrent
      :versions="versions"
      :loading="loading"
      :locked="isGuest"
      @download="download"
      @delete="remove"
    />

    <CvUpload
      v-model:lang="uploadLang"
      v-model:file="selectedFile"
      :busy="uploading"
      :locked="isGuest"
      :replaces="replaces"
      @submit="upload"
    />
  </AdminPage>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import AdminPage from "@/components/shared/admin-page/AdminPage.vue";
import CvCurrent from "./_components/cv-current/CvCurrent.vue";
import CvUpload from "./_components/cv-upload/CvUpload.vue";
import { useCv } from "./_lib/use-cv";

const { t } = useI18n();
const {
  isGuest,
  loading,
  uploading,
  versions,
  uploadLang,
  selectedFile,
  replaces,
  upload,
  download,
  remove,
} = useCv();
</script>
