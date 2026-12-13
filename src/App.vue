<template>
  <div class="app__container">
    <Transition name="bounce">
      <Notification
        v-if="notificationBox.offNotification"
        :key="notificationBox.id"
        :information="notificationBox.information"
        :type="notificationBox.type"
      ></Notification>
    </Transition>
    <LoadingSpinner v-if="loadingSpinner"></LoadingSpinner>
    <ConfirmDialog></ConfirmDialog>
    <!-- Trasy panelu (meta.auth) mają własny szkielet z boczną nawigacją; reszta to strona publiczna. -->
    <AdminShell v-if="adminRoute">
      <router-view></router-view>
    </AdminShell>
    <div v-else class="main__container__app">
      <Header></Header>
      <main>
        <router-view></router-view>
      </main>
      <Footer></Footer>
    </div>
  </div>
</template>

<script>
import { ref, computed } from "vue";
import { useStore } from "vuex";
import { useRoute } from "vue-router";
import Header from "./components/shared/site-header/SiteHeader.vue";
import Footer from "./components/shared/site-footer/SiteFooter.vue";
import AdminShell from "./components/shared/admin-shell/AdminShell.vue";
import LoadingSpinner from "./components/util/LoadingSpinner.vue";
import Notification from "./components/util/Notification.vue";
import ConfirmDialog from "./components/shared/confirm-dialog/ConfirmDialog.vue";
export default {
  components: {
    Header,
    AdminShell,
    LoadingSpinner,
    Notification,
    ConfirmDialog,
    Footer,
  },
  setup() {
    const store = useStore();

    const notificationBox = computed(() => {
      return store.getters["util/notificationBox"];
    });
    const loadingSpinner = computed(() => {
      return store.getters["util/loadingSpinner"];
    });
    const route = useRoute();
    const adminRoute = computed(() => route.meta.auth === true);

    return { loadingSpinner, adminRoute, notificationBox };
  },
};
</script>

<style lang="scss">
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  text-decoration: none;
  border: none;
  outline: none;
}

html {
  scrollbar-color: var(--main-color) transparent;
}

::-webkit-scrollbar {
  width: 10px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background-color: var(--main-color);
  border-radius: 10px;
}

:root {
  --bg-color: #1f242d;
  --secend-bg-color: #323946;
  --text-color: #fff;
  --main-color: #3eaff7;
  --card-bg-color: #fff;
  --card-text-color: #000;
  --overlay-color: rgba(255, 255, 255, 0.08);
}

@media (prefers-color-scheme: light) {
  :root:not([data-theme="dark"]) {
    --bg-color: #f4f5f7;
    --secend-bg-color: #e6e8ec;
    --text-color: #1f242d;
    --overlay-color: rgba(0, 0, 0, 0.06);
  }
}

:root[data-theme="light"] {
  --bg-color: #f4f5f7;
  --secend-bg-color: #e6e8ec;
  --text-color: #1f242d;
  --overlay-color: rgba(0, 0, 0, 0.06);
}

:root[data-theme="dark"] {
  --bg-color: #1f242d;
  --secend-bg-color: #323946;
  --text-color: #fff;
  --overlay-color: rgba(255, 255, 255, 0.08);
}

.app__container {
  width: 100%;
  min-height: 100vh;
  position: relative;
  display: flex;
  flex-direction: column;

  .main__container__app {
    width: 100%;
    min-height: 100%;
    background: var(--bg-color);
  }
}

.bounce-enter-active {
  animation: bounce-in 0.5s;
}
.bounce-leave-active {
  animation: bounce-in 0.5s reverse;
}
@keyframes bounce-in {
  0% {
    transform: translateX(100%);
  }
  40% {
    transform: translateX(-10%);
  }
  80% {
    transform: translateX(0%);
  }
  100% {
    transform: translateX(-5%);
  }
}
</style>
