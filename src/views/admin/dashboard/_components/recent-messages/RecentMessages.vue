<template>
  <section class="messages">
    <header class="messages__header">
      <h2 class="messages__title">{{ t("admin.dashboard.messages.title") }}</h2>
      <TextButton class="messages__all" :to="{ name: 'admincontact' }">
        {{ t("admin.dashboard.messages.all") }}
      </TextButton>
    </header>

    <ul v-if="messages.length" class="messages__list">
      <li v-for="message in messages" :key="message.id" class="messages__item">
        <span class="messages__avatar" aria-hidden="true">{{ initials(message.name) }}</span>
        <span class="messages__text">
          <strong>{{ message.name }}</strong>
          <span>{{ message.subject || t("admin.dashboard.messages.noSubject") }}</span>
        </span>
        <span
          v-if="!message.is_read"
          class="messages__unread"
          role="img"
          :aria-label="t('admin.dashboard.messages.unread')"
        ></span>
        <time class="messages__date" :datetime="message.created_at">{{ dateOf(message.created_at) }}</time>
      </li>
    </ul>
    <p v-else class="messages__empty">{{ t("admin.dashboard.messages.empty") }}</p>
  </section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { ContactResponseData } from "@/api/contact/types";
import TextButton from "@/components/ui/text-button/TextButton.vue";
import type { SupportedLocale } from "@/utils/i18n";
import { formatMessageDate, initials } from "../../_lib/format-message-date";

/** Figma: „Ostatnie wiadomości". Dla konta demo backend maskuje nadawcę i temat. */
defineProps<{ messages: ContactResponseData[] }>();

const { t, locale } = useI18n();

function dateOf(iso: string): string {
  return formatMessageDate(iso, locale.value as SupportedLocale, {
    today: t("admin.dashboard.messages.today"),
    yesterday: t("admin.dashboard.messages.yesterday"),
  });
}
</script>

<style lang="scss" scoped>
.messages {
  min-width: 0;
  background: var(--color-page);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  box-shadow: var(--shadow-card-sm);
}

.messages__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.375rem clamp(1.25rem, 2vw, 2rem);
}

.messages__title {
  font-size: 1.375rem;
  font-weight: 700;
  line-height: 1.2;
}

.messages__all {
  font-size: 0.875rem;
}

.messages__list {
  list-style: none;
}

.messages__item {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 1rem clamp(1.25rem, 2vw, 2rem);
  border-top: 1px solid var(--color-border);
}

.messages__avatar {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  color: var(--color-accent-text);
  background: var(--color-primary-tint);
  font-size: 0.875rem;
  font-weight: 700;
  border-radius: 50%;
}

.messages__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;

  strong,
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    font-size: 1rem;
    font-weight: 700;
  }

  span {
    color: var(--color-text-muted);
    font-size: 0.875rem;
  }
}

.messages__unread {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  background: var(--color-primary);
  border-radius: 50%;
}

.messages__date {
  flex-shrink: 0;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  white-space: nowrap;
}

.messages__empty {
  padding: 1.25rem clamp(1.25rem, 2vw, 2rem);
  color: var(--color-text-muted);
  border-top: 1px solid var(--color-border);
}
</style>
