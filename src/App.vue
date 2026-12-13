<template>
  <AppNotification />
  <ConfirmDialog />
  <!-- Trasy panelu (meta.auth) mają własny szkielet z boczną nawigacją; reszta to strona publiczna. -->
  <AdminShell v-if="adminRoute">
    <router-view />
  </AdminShell>
  <div v-else class="site">
    <SiteHeader />
    <main class="site__main">
      <router-view />
    </main>
    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import AdminShell from "@/components/shared/admin-shell/AdminShell.vue";
import AppNotification from "@/components/shared/app-notification/AppNotification.vue";
import ConfirmDialog from "@/components/shared/confirm-dialog/ConfirmDialog.vue";
import SiteFooter from "@/components/shared/site-footer/SiteFooter.vue";
import SiteHeader from "@/components/shared/site-header/SiteHeader.vue";

const route = useRoute();
const adminRoute = computed(() => route.meta.auth === true);
</script>

<style lang="scss">
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  text-decoration: none;
  border: none;
  outline: none;
}

html {
  scrollbar-color: var(--color-primary) transparent;
}

::-webkit-scrollbar {
  width: 10px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background-color: var(--color-primary);
  border-radius: 10px;
}

.site {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--color-page);
}

.site__main {
  flex: 1;
}
</style>
