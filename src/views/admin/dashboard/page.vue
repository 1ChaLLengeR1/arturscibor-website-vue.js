<template>
  <AdminPage :title="t('admin.nav.dashboard')" :subtitle="t('admin.dashboard.subtitle')">
    <div class="dashboard__stats">
      <StatTile
        v-for="stat in stats"
        :key="stat.key"
        :label="stat.label"
        :icon="stat.icon"
        :value="stat.value"
        :caption="stat.caption"
      />
    </div>

    <div class="dashboard__cards">
      <RecentMessages :messages="messages" />
      <FileStorage v-if="data" :files="data.files" />
    </div>
  </AdminPage>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import AdminPage from "@/components/shared/admin-page/AdminPage.vue";
import FileStorage from "./_components/file-storage/FileStorage.vue";
import RecentMessages from "./_components/recent-messages/RecentMessages.vue";
import StatTile from "./_components/stat-tile/StatTile.vue";
import { useDashboard } from "./_lib/use-dashboard";

const { t } = useI18n();
const { data, stats, messages } = useDashboard();
</script>

<style lang="scss" scoped>
.dashboard__stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 1.5rem;
}

// Makieta: wiadomości zajmują resztę szerokości, magazyn plików ma 520 px.
.dashboard__cards {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 1.5rem;

  @media (min-width: 1500px) {
    grid-template-columns: minmax(0, 1fr) 32.5rem;
  }
}
</style>
