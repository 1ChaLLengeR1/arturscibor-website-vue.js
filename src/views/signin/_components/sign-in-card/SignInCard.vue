<template>
  <form class="card" novalidate @submit.prevent="signIn">
    <header class="card__header">
      <h2 class="card__title">{{ t("signin.cardTitle") }}</h2>
      <p class="card__subtitle">{{ t("signin.cardSubtitle") }}</p>
    </header>

    <SignInField
      id="signin-login"
      v-model="login"
      icon="user"
      name="username"
      autocomplete="username"
      :label="t('signin.login')"
      :placeholder="t('signin.loginPlaceholder')"
      :disabled="pending"
    />
    <SignInField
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

    <button type="submit" class="card__button card__button--primary" :disabled="!canSubmit">
      {{ t("signin.submit") }}
    </button>

    <div class="card__separator" role="separator">
      <span>{{ t("signin.or") }}</span>
    </div>

    <button
      type="button"
      class="card__button card__button--ghost"
      :disabled="pending"
      @click="signInAsGuest"
    >
      <span class="card__eye" aria-hidden="true"></span>
      {{ t("signin.guest") }}
    </button>

    <p class="card__note">{{ t("signin.demoNote") }}</p>
  </form>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useSignIn } from "../../_lib/use-sign-in";
import SignInField from "./SignInField.vue";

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

.card__button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.625rem;
  width: 100%;
  padding: 1.125rem 1rem;
  font: inherit;
  font-size: 1.0625rem;
  font-weight: 500;
  line-height: 1.2;
  border-radius: 12px;
  cursor: pointer;
  transition: filter 0.15s, background-color 0.15s, border-color 0.15s, opacity 0.15s;

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &--primary {
    color: var(--color-on-primary);
    background: var(--color-primary);

    &:hover:not(:disabled) {
      filter: brightness(1.08);
    }
  }

  &--ghost {
    color: var(--color-text);
    background: transparent;
    border: 1px solid var(--color-text-faint);

    &:hover:not(:disabled) {
      border-color: var(--color-text-muted);
      background: color-mix(in srgb, var(--color-text) 6%, transparent);
    }
  }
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

// Ikona z Figmy jako maska — kształt z pliku, kolor tekstu przycisku.
.card__eye {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  background: currentColor;
  mask: url("@/assets/icons/eye.svg") 0.833px 3.333px / 18.333px 13.333px no-repeat;
}

.card__note {
  width: 100%;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  text-align: center;
}
</style>
