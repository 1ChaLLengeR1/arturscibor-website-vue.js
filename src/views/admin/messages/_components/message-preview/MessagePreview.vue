<template>
  <article v-if="message" class="preview">
    <header class="preview__header">
      <div class="preview__subject">
        <AppChip :variant="message.is_read ? 'muted' : 'tint'" dot>
          {{ t(`admin.messages.status.${message.is_read ? "read" : "unread"}`) }}
        </AppChip>
        <h2 class="preview__title" :class="{ 'preview__title--missing': !message.subject }">
          {{ message.subject || t("admin.messages.noSubject") }}
        </h2>
      </div>
      <div class="preview__actions">
        <AppButton
          variant="secondary"
          size="sm"
          :icon="readOnly ? 'lock' : 'trash'"
          icon-start
          :disabled="readOnly"
          @click="emit('delete')"
        >
          {{ t("admin.messages.delete") }}
        </AppButton>
      </div>
    </header>

    <div class="preview__sender">
      <span class="preview__avatar" aria-hidden="true">{{ initials(message.name) }}</span>
      <div class="preview__data">
        <strong class="preview__name">{{ message.name || t("admin.messages.noSender") }}</strong>
        <ul class="preview__contact">
          <li v-if="message.email" class="preview__meta">
            <AppIcon name="mail" :size="16" />
            <a v-if="!readOnly" class="preview__link" :href="`mailto:${message.email}`">{{ message.email }}</a>
            <span v-else class="preview__link">{{ message.email }}</span>
          </li>
          <li v-if="message.phone" class="preview__meta">
            <AppIcon name="phone" />
            <a v-if="!readOnly" class="preview__plain-link" :href="`tel:${message.phone}`">{{ message.phone }}</a>
            <span v-else>{{ message.phone }}</span>
          </li>
          <li class="preview__meta">
            <AppIcon name="clock" />
            <time :datetime="message.created_at">{{ sentAt }}</time>
          </li>
        </ul>
      </div>
    </div>

    <p class="preview__body">{{ message.description }}</p>
  </article>

  <div v-else class="preview preview--empty">
    <span class="preview__placeholder-icon"><AppIcon name="mail" :size="24" /></span>
    <p>{{ t("admin.messages.placeholder") }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { ContactResponseData } from "@/api/contact/types";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import AppIcon from "@/components/ui/app-icon/AppIcon.vue";
import type { SupportedLocale } from "@/utils/i18n";
import { formatMessageDateLong, initials } from "@/utils/messages";

/**
 * Figma: „Podgląd wiadomości" (bez przycisku „Odpowiedz e-mailem" — poczta nie jest podłączona).
 * `readOnly` (konto demo) blokuje usuwanie; backend maskuje wtedy dane nadawcy, więc adres
 * i telefon nie są linkami.
 */
const props = defineProps<{ message: ContactResponseData | null; readOnly: boolean }>();

const emit = defineEmits<{ (e: "delete"): void }>();

const { t, locale } = useI18n();

const sentAt = computed(() =>
  props.message ? formatMessageDateLong(props.message.created_at, locale.value as SupportedLocale) : ""
);
</script>

<style lang="scss" scoped>
.preview {
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
  min-width: 0;
  padding: clamp(1.5rem, 2.5vw, 2.25rem) clamp(1.25rem, 2.6vw, 2.5rem);
  background: var(--color-page);
  border: 1px solid var(--color-border);
  border-radius: 16px;

  &--empty {
    align-items: center;
    justify-content: center;
    gap: 1rem;
    min-height: 20rem;
    color: var(--color-text-muted);
    text-align: center;
  }
}

.preview__placeholder-icon {
  display: grid;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;
  color: var(--color-accent-text);
  background: var(--color-primary-tint);
  border-radius: 50%;
}

.preview__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem 1.5rem;
}

.preview__subject {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.625rem;
  min-width: 0;
}

.preview__title {
  font-size: clamp(1.375rem, 1.1rem + 1vw, 1.875rem);
  font-weight: 700;
  line-height: 1.2;
  overflow-wrap: anywhere;

  &--missing {
    color: var(--color-text-muted);
  }
}

.preview__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.preview__sender {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem 0;
  border-block: 1px solid var(--color-border);
}

.preview__avatar {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 3.25rem;
  height: 3.25rem;
  color: var(--color-accent-text);
  background: var(--color-primary-tint);
  font-size: 1.125rem;
  font-weight: 700;
  border-radius: 50%;
}

.preview__data {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
}

.preview__name {
  font-size: 1.125rem;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.preview__contact {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  list-style: none;
}

.preview__meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  color: var(--color-text-muted);
  font-size: 0.9375rem;
}

.preview__link {
  color: var(--color-accent-text);
  overflow-wrap: anywhere;
}

a.preview__link,
.preview__plain-link {
  border-radius: 4px;

  &:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 3px;
  }
}

.preview__plain-link {
  color: inherit;
}

.preview__body {
  max-width: 47.5rem;
  font-size: 1.0625rem;
  line-height: 1.65;
  // Treść z formularza to zwykły tekst — zachowujemy akapity nadawcy.
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
