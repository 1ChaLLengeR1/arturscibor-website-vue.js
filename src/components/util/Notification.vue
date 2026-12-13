<template>
  <div
    class="notification"
    :class="`notification--${variant}`"
    :role="variant === 'error' ? 'alert' : 'status'"
    :aria-live="variant === 'error' ? 'assertive' : 'polite'"
    @mouseenter="pause"
    @mouseleave="resume"
    @focusin="pause"
    @focusout="resume"
  >
    <span class="notification__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <template v-if="variant === 'success'">
          <circle cx="12" cy="12" r="9" />
          <path d="m8.5 12.5 2.5 2.5 4.5-5.5" />
        </template>
        <template v-else-if="variant === 'error'">
          <circle cx="12" cy="12" r="9" />
          <path d="m9 9 6 6M15 9l-6 6" />
        </template>
        <template v-else-if="variant === 'guest'">
          <rect x="5" y="11" width="14" height="9" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </template>
        <template v-else>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 7.5v.5" />
        </template>
      </svg>
    </span>

    <div class="notification__body">
      <strong v-if="title" class="notification__title">{{ title }}</strong>
      <p class="notification__text">{{ text }}</p>
    </div>

    <button type="button" class="notification__close" :aria-label="t('notification.close')" @click="close">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <path d="m6 6 12 12M18 6 6 18" />
      </svg>
    </button>

    <span
      class="notification__progress"
      :class="{ 'notification__progress--paused': paused }"
      :style="{ animationDuration: `${duration}ms` }"
      aria-hidden="true"
    ></span>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type { NotificationType } from "../../storage/util/state";

/** Czas wyświetlania (ms). Dłuższe komunikaty potrzebują więcej czasu na przeczytanie. */
const DURATION: Record<NotificationType, number> = {
  success: 3000,
  info: 4500,
  error: 6000,
  guest: 8000,
};

const props = defineProps<{
  information: string | null;
  type?: NotificationType;
}>();

const { t } = useI18n();
const store = useStore();

const variant = computed<NotificationType>(() => props.type ?? "error");
const duration = computed(() => DURATION[variant.value]);

/** Komunikat konta demo ma stały tytuł i treść z tłumaczeń — nie tekst z warstwy API. */
const title = computed(() => (variant.value === "guest" ? t("notification.guestTitle") : null));
const text = computed(() =>
  variant.value === "guest" ? t("notification.guestText") : props.information
);

const paused = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
let remaining = duration.value;
let startedAt = 0;

function close(): void {
  clearTimeout(timer);
  store.commit("util/notificationBox", { information: null, class: null, offNotification: false });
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

onMounted(start);
onBeforeUnmount(() => clearTimeout(timer));
</script>

<style lang="scss" scoped>
.notification {
  --accent: var(--main-color);

  position: fixed;
  bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px));
  left: 0.75rem;
  right: 0.75rem;
  z-index: 120;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.9rem 0.9rem 1rem 1rem;
  overflow: hidden;
  color: var(--text-color);
  background: var(--secend-bg-color);
  border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent);
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);

  @media (min-width: 480px) {
    left: auto;
    right: 1rem;
    bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
    width: 24rem;
  }

  &--success {
    --accent: #2fbf71;
  }

  &--error {
    --accent: #ef5350;
  }

  &--guest {
    --accent: #f5b041;
  }
}

.notification__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 2.25rem;
  height: 2.25rem;
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 16%, transparent);
  border-radius: 10px;

  svg {
    width: 1.35rem;
    height: 1.35rem;
  }
}

.notification__body {
  flex: 1;
  min-width: 0;
  padding-top: 0.1rem;
}

.notification__title {
  display: block;
  margin-bottom: 0.2rem;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.3;
}

.notification__text {
  font-size: 0.9rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

/* Bez tytułu tekst jest jedyną linią — wyrównaj go do środka ikony. */
.notification__body > .notification__text:first-child {
  padding-top: 0.35rem;
  font-weight: 600;
}

.notification__close {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 1.75rem;
  height: 1.75rem;
  color: inherit;
  background: transparent;
  border-radius: 8px;
  opacity: 0.6;
  cursor: pointer;
  transition: opacity 0.15s, background-color 0.15s;

  &:hover,
  &:focus-visible {
    opacity: 1;
    background: var(--overlay-color);
  }

  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
}

.notification__progress {
  position: absolute;
  left: 0;
  bottom: 0;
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

@media (prefers-reduced-motion: reduce) {
  .notification__progress {
    animation: none;
  }
}
</style>
