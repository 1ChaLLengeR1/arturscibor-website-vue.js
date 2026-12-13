<template>
  <!-- Sekcja czeka na przepisanie według makiety — na razie sama rama widoku. -->
  <AdminPage :title="t('admin.nav.files')">
    <p class="placeholder">{{ t("admin.shell.comingSoon") }}</p>
  </AdminPage>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import AdminPage from "@/components/shared/admin-page/AdminPage.vue";

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.placeholder {
  color: var(--color-text-muted);
}
</style>
