<template>
  <section class="signin">
    <SignInIntro class="signin__intro" />
    <SignInCard class="signin__card" />
  </section>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { useStore } from "vuex";
import { ADMIN_HOME_ROUTE } from "@/components/shared/admin-shell/admin-nav";
import SignInCard from "./_components/sign-in-card/SignInCard.vue";
import SignInIntro from "./_components/sign-in-intro/SignInIntro.vue";

// Strażniczka routera przywraca sesję przed zamontowaniem widoku —
// zalogowany użytkownik od razu trafia do panelu.
const store = useStore();
const router = useRouter();
if (store.getters["auth/isLoggedIn"]) {
  router.replace({ name: ADMIN_HOME_ROUTE });
}
</script>

<style lang="scss" scoped>
.signin {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4rem;
  min-height: calc(100vh - var(--header-height));
  padding: 4rem var(--page-gutter);
  color: var(--color-text);
  background: var(--color-page);
  font-family: var(--font-sans);
}

.signin__intro {
  flex: 0 1 47.5rem;
  min-width: 0;
}

.signin__card {
  flex: 0 0 35rem;
  max-width: 100%;
}

@media (max-width: 1280px) {
  .signin {
    gap: 3rem;
  }

  .signin__card {
    flex-basis: 28rem;
  }
}

@media (max-width: 960px) {
  .signin {
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    gap: 2.5rem;
    padding-block: 2.5rem;
  }

  .signin__intro,
  .signin__card {
    flex: none;
    width: 100%;
    max-width: 35rem;
    margin-inline: auto;
  }
}
</style>
