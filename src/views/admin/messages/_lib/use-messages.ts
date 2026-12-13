import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type { ContactResponseData } from "@/api/contact/types";
import { requestConfirm } from "@/utils/confirm";
import { matchesFilter, type MessageCounts, type MessageFilter } from "./message-filter";

/** Tyle wiadomości pobieramy naraz — górny limit endpointu; filtr i liczniki liczone są z tej listy. */
const MESSAGES_LIMIT = 100;

/**
 * Stan widoku wiadomości: lista z filtrem „przeczytane / nieprzeczytane", wybrana wiadomość,
 * oznaczanie jako przeczytanej przy otwarciu i usuwanie po potwierdzeniu.
 */
export function useMessages() {
  const store = useStore();
  const { t } = useI18n();

  const isGuest = computed<boolean>(() => store.getters["auth/isGuest"]);
  const collection = computed<ContactResponseData[]>(() => store.getters["contact/collection"]);

  const loading = ref(true);
  const filter = ref<MessageFilter>("all");
  const selectedId = ref<string | null>(null);

  store
    .dispatch("contact/apiGetContactCollection", { limit: MESSAGES_LIMIT })
    .finally(() => (loading.value = false));

  const counts = computed<MessageCounts>(() => {
    const unread = collection.value.filter((message) => !message.is_read).length;
    return { all: collection.value.length, unread, read: collection.value.length - unread };
  });

  const selected = computed(
    () => collection.value.find((message) => message.id === selectedId.value) ?? null
  );

  // Otwarta wiadomość zostaje na liście, nawet gdy przestała pasować do filtra —
  // inaczej kliknięta nieprzeczytana znikałaby spod kursora w chwili otwarcia.
  const messages = computed(() =>
    collection.value.filter(
      (message) => matchesFilter(message, filter.value) || message.id === selectedId.value
    )
  );

  watch(filter, (value) => {
    if (selected.value && !matchesFilter(selected.value, value)) selectedId.value = null;
  });

  function select(message: ContactResponseData): void {
    selectedId.value = message.id;
    // Konto demo nie zapisuje zmian — nie wysyłamy zapytania, które skończyłoby się komunikatem.
    if (!message.is_read && !isGuest.value) {
      store.dispatch("contact/apiMarkContactRead", { contactId: message.id });
    }
  }

  function clearSelection(): void {
    selectedId.value = null;
  }

  function remove(message: ContactResponseData): void {
    requestConfirm(store, {
      message: t("admin.messages.confirmDelete", {
        name: message.name || t("admin.messages.noSender"),
      }),
      onConfirm: () => store.dispatch("contact/apiDeleteContact", message.id),
    });
  }

  return { isGuest, loading, filter, counts, messages, selected, select, clearSelection, remove };
}
