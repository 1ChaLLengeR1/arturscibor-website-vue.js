<template>
  <ul v-if="messages.length" class="list" :aria-label="t('admin.messages.listLabel')">
    <li v-for="message in messages" :key="message.id" class="list__row">
      <button
        type="button"
        class="list__item"
        :class="{ 'list__item--active': message.id === selectedId }"
        :aria-current="message.id === selectedId ? 'true' : undefined"
        @click="emit('select', message)"
      >
        <span class="list__avatar" aria-hidden="true">{{ initials(message.name) }}</span>
        <span class="list__body">
          <span class="list__head">
            <span class="list__sender">
              <strong class="list__name">{{ message.name || t("admin.messages.noSender") }}</strong>
              <span
                v-if="!message.is_read"
                class="list__unread"
                role="img"
                :aria-label="t('admin.messages.status.unread')"
              ></span>
            </span>
            <time class="list__date" :datetime="message.created_at">{{ dateOf(message.created_at) }}</time>
          </span>
          <span class="list__subject" :class="{ 'list__subject--missing': !message.subject }">
            {{ message.subject || t("admin.messages.noSubject") }}
          </span>
          <span class="list__excerpt">{{ message.description }}</span>
        </span>
      </button>
    </li>
  </ul>
  <p v-else class="list list--empty">
    {{ loading ? t("admin.messages.loading") : t(filtered ? "admin.messages.emptyFiltered" : "admin.messages.empty") }}
  </p>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { ContactResponseData } from "@/api/contact/types";
import type { SupportedLocale } from "@/utils/i18n";
import { formatMessageDate, initials } from "@/utils/messages";

/** Figma: „Lista (collection)". Dla konta demo backend maskuje nadawcę i treść. */
defineProps<{
  messages: ContactResponseData[];
  selectedId: string | null;
  loading: boolean;
  /** Lista jest zawężona filtrem — pusty stan mówi wtedy o widoku, nie o braku wiadomości w ogóle. */
  filtered: boolean;
}>();

const emit = defineEmits<{ (e: "select", message: ContactResponseData): void }>();

const { t, locale } = useI18n();

function dateOf(iso: string): string {
  return formatMessageDate(iso, locale.value as SupportedLocale, {
    today: t("admin.messages.today"),
    yesterday: t("admin.messages.yesterday"),
  });
}
</script>

<style lang="scss" scoped>
.list {
  list-style: none;
  border: 1px solid var(--color-border);
  border-radius: 16px;

  &--empty {
    padding: 1.5rem 1.25rem;
    color: var(--color-text-muted);
  }
}

.list__row + .list__row {
  border-top: 1px solid var(--color-border);
}

// Zaokrąglenie ramki listy bez `overflow: hidden`, żeby obrys fokusu nie był przycinany.
.list__row:first-child .list__item {
  border-radius: 15px 15px 0 0;
}

.list__row:last-child .list__item {
  border-radius: 0 0 15px 15px;
}

.list__row:only-child .list__item {
  border-radius: 15px;
}

.list__item {
  display: flex;
  align-items: flex-start;
  gap: 0.875rem;
  width: 100%;
  padding: 1.125rem 1.25rem;
  color: inherit;
  background: transparent;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s;

  &:hover {
    background: color-mix(in srgb, var(--color-primary-tint) 45%, transparent);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: -2px;
  }

  &--active,
  &--active:hover {
    background: var(--color-primary-tint);
  }
}

.list__avatar {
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

.list__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.list__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.list__sender {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.list__name,
.list__subject,
.list__excerpt {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.list__name {
  font-size: 1rem;
  font-weight: 700;
}

.list__unread {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  background: var(--color-primary);
  border-radius: 50%;
}

.list__date {
  flex-shrink: 0;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  white-space: nowrap;
}

.list__subject {
  font-size: 0.9375rem;
  font-weight: 500;

  &--missing {
    color: var(--color-text-muted);
    font-weight: 400;
  }
}

.list__excerpt {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}
</style>
