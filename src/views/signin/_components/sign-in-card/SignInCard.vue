<template>
  <form class="card" novalidate @submit.prevent="signIn">
    <header class="card__header">
      <h2 class="card__title">{{ t("signin.cardTitle") }}</h2>
      <p class="card__subtitle">{{ t("signin.cardSubtitle") }}</p>
    </header>

    <FormField
      raw
      id="signin-login"
      v-model="login"
      icon="user"
      name="username"
      autocomplete="username"
      :label="t('signin.login')"
      :placeholder="t('signin.loginPlaceholder')"
      :disabled="pending"
    />
    <FormField
      raw
      id="signin-password"
      v-model="password"
      icon="lock"
      type="password"
      name="password"
      autocomplete="current-password"
      placeholder="••••••••"
      :label="t('signin.password')"
      :disabled="pending"
    />

    <AppButton block type="submit" :disabled="!canSubmit">
      {{ t("signin.submit") }}
    </AppButton>

    <div class="card__separator" role="separator">
      <span>{{ t("signin.or") }}</span>
    </div>

    <AppButton
      block
      variant="secondary"
      icon="eye"
      icon-start
      :disabled="pending"
      @click="signInAsGuest"
    >
      {{ t("signin.guest") }}
    </AppButton>

    <p class="card__note">{{ t("signin.demoNote") }}</p>
  </form>
</template>

<script setup lang="ts">
import AppButton from "@/components/ui/app-button/AppButton.vue";
import FormField from "@/components/ui/form-field/FormField.vue";
import { useI18n } from "vue-i18n";
import { useSignIn } from "../../_lib/use-sign-in";

const { t } = useI18n();
const { login, password, pending, canSubmit, signIn, signInAsGuest } = useSignIn();
</script>

<style lang="scss" scoped>
.card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.25rem;
  padding: clamp(1.5rem, 5vw, 2.5rem);
  color: var(--color-text);
  background: var(--color-raised);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  box-shadow: var(--shadow-card);
}

.card__header {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.card__title {
  font-size: 1.875rem;
  font-weight: 700;
  line-height: 1.2;
}

.card__subtitle {
  color: var(--color-text-muted);
  font-size: 1rem;
}


.card__separator {
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
  color: var(--color-text-muted);
  font-size: 0.875rem;

  &::before,
  &::after {
    content: "";
    flex: 1;
    height: 1px;
    background: var(--color-border);
  }
}


.card__note {
  width: 100%;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  text-align: center;
}
</style>
