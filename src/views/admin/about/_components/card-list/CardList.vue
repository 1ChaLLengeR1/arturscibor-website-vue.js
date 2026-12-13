<template>
  <AppCard :title="t('admin.about.cards.title')">
    <template #aside>
      <AppButton variant="secondary" size="sm" icon="plus" icon-start @click="emit('add')">
        {{ t("admin.about.cards.add") }}
      </AppButton>
    </template>

    <DataTable
      :label="t('admin.about.cards.title')"
      :columns="COLUMNS"
      :empty="cards.length ? undefined : t('admin.about.cards.empty')"
    >
      <DataRow v-for="card in cards" :key="card.id" :selected="card.id === selectedId">
        <div role="cell" data-cell="main">
          <span class="cards__order">{{ card.sort_order }}</span>
          <span class="cards__icon">
            <AppIcon v-if="cardIcon(card.icon)" :name="cardIcon(card.icon)!" :size="18" />
          </span>
          <span class="cards__text">
            <span class="cards__title">{{ card.title }}</span>
            <span v-if="card.subtitle" class="cards__subtitle">{{ card.subtitle }}</span>
          </span>
        </div>
        <div role="cell" data-cell="actions">
          <IconButton
            variant="square"
            size="sm"
            icon="pencil"
            :label="t('admin.about.actions.edit', { name: card.title ?? '' })"
            @click="emit('edit', card)"
          />
          <IconButton
            variant="square"
            size="sm"
            :icon="locked ? 'lock' : 'trash'"
            :label="
              locked
                ? t('admin.about.actions.deleteLocked')
                : t('admin.about.actions.delete', { name: card.title ?? '' })
            "
            :disabled="locked"
            @click="emit('delete', card)"
          />
        </div>
      </DataRow>
    </DataTable>
  </AppCard>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { AboutMeCardData } from "@/api/aboutme/types";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import AppIcon from "@/components/ui/app-icon/AppIcon.vue";
import DataRow from "@/components/ui/data-table/DataRow.vue";
import DataTable from "@/components/ui/data-table/DataTable.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import { cardIcon } from "@/utils/about-cards";

const COLUMNS = "minmax(0, 1fr) 5.5rem";

/**
 * Figma: „Lista kart" — karty w kolejności wyświetlania: numer, ikona, tytuł z podtytułem.
 * `locked` (konto demo) blokuje usuwanie.
 */
defineProps<{
  cards: AboutMeCardData[];
  /** Karta otwarta w formularzu — jej wiersz jest wyróżniony. */
  selectedId: string | null;
  locked: boolean;
}>();

const emit = defineEmits<{
  (e: "add"): void;
  (e: "edit", card: AboutMeCardData): void;
  (e: "delete", card: AboutMeCardData): void;
}>();

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.cards__order {
  flex-shrink: 0;
  min-width: 1rem;
  color: var(--color-text-muted);
  font-size: 0.9375rem;
}

.cards__icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  color: var(--color-accent-text);
  background: var(--color-primary-tint);
  border-radius: 999px;
}

.cards__text {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.cards__title,
.cards__subtitle {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cards__subtitle {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 400;
}
</style>
