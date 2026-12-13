<template>
  <AdminPage :title="t('admin.nav.messages')" :subtitle="t('admin.messages.subtitle')">
    <div class="messages">
      <div class="messages__layout" :class="{ 'messages__layout--open': selected }">
        <div class="messages__list">
          <MessageFilter v-model="filter" :counts="counts" />
          <MessageList
            class="messages__items"
            :messages="messages"
            :selected-id="selected?.id ?? null"
            :loading="loading"
            :filtered="filter !== 'all'"
            @select="select"
          />
        </div>

        <div class="messages__preview">
          <TextButton class="messages__back" icon="arrow-left" @click="clearSelection">
            {{ t("admin.messages.back") }}
          </TextButton>
          <MessagePreview
            class="messages__panel"
            :message="selected"
            :read-only="isGuest"
            @delete="selected && remove(selected)"
          />
        </div>
      </div>
    </div>
  </AdminPage>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import AdminPage from "@/components/shared/admin-page/AdminPage.vue";
import TextButton from "@/components/ui/text-button/TextButton.vue";
import MessageFilter from "./_components/message-filter/MessageFilter.vue";
import MessageList from "./_components/message-list/MessageList.vue";
import MessagePreview from "./_components/message-preview/MessagePreview.vue";
import { useMessages } from "./_lib/use-messages";

const { t } = useI18n();
const { isGuest, loading, filter, counts, messages, selected, select, clearSelection, remove } =
  useMessages();
</script>

<style lang="scss" scoped>
// Układ zależy od miejsca, jakie zostaje obok bocznej nawigacji, a nie od szerokości okna.
.messages {
  display: flex;
  flex: 1;
  flex-direction: column;
  container-type: inline-size;
}

.messages__layout {
  display: flex;
  flex: 1;
  align-items: stretch;
  gap: 1.5rem;
}

// Makieta: lista 560 px, podgląd zajmuje resztę.
.messages__list {
  display: flex;
  flex: 0 0 clamp(20rem, 37%, 35rem);
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
}

// Długa lista przewija się w swojej kolumnie, żeby podgląd nie uciekał z ekranu.
.messages__items {
  max-height: calc(100dvh - 17rem);
  overflow-y: auto;
}

.messages__preview {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
}

.messages__panel {
  flex: 1;
}

.messages__back {
  display: none;
  align-self: flex-start;
}

// Wąsko: zamiast dwóch kolumn — lista, a po wybraniu wiadomości sam podgląd z powrotem do listy.
@container (max-width: 52rem) {
  .messages__list {
    flex-basis: 100%;
  }

  .messages__items {
    max-height: none;
    overflow-y: visible;
  }

  .messages__preview,
  .messages__layout--open .messages__list {
    display: none;
  }

  .messages__layout--open .messages__preview {
    display: flex;
  }

  .messages__back {
    display: inline-flex;
  }
}
</style>
