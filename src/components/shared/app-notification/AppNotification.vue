<template>
  <Transition name="notification">
    <div
      v-if="notification"
      :key="notification.id"
      class="notification"
      :class="`notification--${notification.type}`"
      :role="notification.type === 'error' ? 'alert' : 'status'"
      :aria-live="notification.type === 'error' ? 'assertive' : 'polite'"
      @mouseenter="pause"
      @mouseleave="resume"
      @focusin="pause"
      @focusout="resume"
    >
      <span class="notification__icon" aria-hidden="true">
        <AppIcon :name="ICONS[notification.type]" :size="20" />
      </span>

      <div class="notification__body">
        <strong v-if="title" class="notification__title">{{ title }}</strong>
        <p class="notification__text">{{ text }}</p>
      </div>

      <IconButton size="sm" icon="close" :label="t('notification.close')" @click="close" />

      <span
        class="notification__progress"
        :class="{ 'notification__progress--paused': paused }"
        :style="{ animationDuration: `${DURATION[notification.type]}ms` }"
        aria-hidden="true"
      ></span>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import AppIcon from "@/components/ui/app-icon/AppIcon.vue";
import type { IconName } from "@/components/ui/app-icon/icons";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import type { NotificationState, NotificationType } from "@/storage/util/state";

/** Czas wyświetlania (ms). Dłuższe komunikaty potrzebują więcej czasu na przeczytanie. */
const DURATION: Record<NotificationType, number> = {
  success: 3000,
  error: 6000,
  guest: 8000,
};

const ICONS: Record<NotificationType, IconName> = {
  success: "check-small",
  error: "close",
  guest: "lock",
};

/**
 * Powiadomienie w rogu ekranu (wynik zapisu, błąd z API, tryb podglądu konta demo).
 * Pokazuje je `storage/common/notify.ts`; znika samo, a najechanie albo fokus wstrzymuje
 * odliczanie.
 */
const { t } = useI18n();
const store = useStore();

const notification = computed<NotificationState | null>(() => store.getters["util/notification"]);

/** Komunikat konta demo ma stały tytuł i treść z tłumaczeń — nie tekst z warstwy API. */
const title = computed(() =>
  notification.value?.type === "guest" ? t("notification.guestTitle") : null
);
const text = computed(() =>
  notification.value?.type === "guest" ? t("notification.guestText") : notification.value?.message
);

const paused = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
let remaining = 0;
let startedAt = 0;

function close(): void {
  clearTimeout(timer);
  store.commit("util/hideNotification");
}

function start(): void {
  startedAt = Date.now();
  timer = setTimeout(close, remaining);
}

/** Najechanie myszą albo fokus zatrzymuje odliczanie, żeby dało się doczytać. */
function pause(): void {
  if (paused.value) return;
  paused.value = true;
  clearTimeout(timer);
  remaining = Math.max(remaining - (Date.now() - startedAt), 0);
}

function resume(): void {
  if (!paused.value) return;
  paused.value = false;
  start();
}

// Każde nowe powiadomienie (nowe `id`) zaczyna odliczanie od początku.
watch(
  () => notification.value?.id,
  () => {
    clearTimeout(timer);
    paused.value = false;
    if (!notification.value) return;
    remaining = DURATION[notification.value.type];
    start();
  },
  { immediate: true }
);
onBeforeUnmount(() => clearTimeout(timer));
</script>

<style lang="scss" scoped>
.notification {
  --accent: var(--color-primary);

  position: fixed;
  right: 0.75rem;
  bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px));
  left: 0.75rem;
  z-index: 120;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.875rem 0.875rem 1rem 1rem;
  overflow: hidden;
  color: var(--color-text);
  background: var(--color-raised);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  box-shadow: var(--shadow-dialog);

  @media (min-width: 480px) {
    right: 1rem;
    bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
    left: auto;
    width: 24rem;
  }

  &--success {
    --accent: var(--color-success);
  }

  &--error {
    --accent: var(--color-danger);
  }

  &--guest {
    --accent: var(--color-warning);
  }
}

.notification__icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 16%, transparent);
  border-radius: 10px;
}

.notification__body {
  flex: 1;
  min-width: 0;
  padding-top: 0.125rem;
}

.notification__title {
  display: block;
  margin-bottom: 0.25rem;
  font-size: 0.9375rem;
  font-weight: 700;
  line-height: 1.3;
}

.notification__text {
  font-size: 0.875rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

// Bez tytułu tekst jest jedyną linią — wyrównany do środka ikony.
.notification__body > .notification__text:first-child {
  padding-top: 0.375rem;
  font-weight: 500;
}

.notification__progress {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 3px;
  background: var(--accent);
  transform-origin: left;
  animation: notification-progress linear forwards;

  &--paused {
    animation-play-state: paused;
  }
}

@keyframes notification-progress {
  to {
    transform: scaleX(0);
  }
}

.notification-enter-active,
.notification-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}

.notification-enter-from,
.notification-leave-to {
  opacity: 0;
  transform: translateY(0.75rem);
}

@media (prefers-reduced-motion: reduce) {
  .notification__progress {
    animation: none;
  }

  .notification-enter-active,
  .notification-leave-active {
    transition: none;
  }
}
</style>
