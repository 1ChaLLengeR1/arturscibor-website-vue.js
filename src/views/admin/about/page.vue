<template>
  <AdminPage :title="t('admin.nav.about')" :subtitle="t('admin.about.subtitle')">
    <HeroForm
      v-model:language="heroLang"
      v-model:pending-images="pendingImages"
      :draft="profileDraft"
      :images="images"
      :busy="savingHero"
      :loading="loading"
      :locked="isGuest"
      :can-save="canSaveHero"
      @remove-image="removeImage"
      @cancel="resetHero"
      @submit="saveHero"
    />

    <div v-if="cardMode" ref="cardAnchor" class="about__anchor">
      <CardForm
        v-model:language="cardLang"
        :mode="cardMode"
        :draft="cardDraft"
        :busy="cardSaving"
        :loading="loadingCard"
        :can-save="canSaveCard"
        @cancel="closeCard"
        @submit="saveCard"
      />
    </div>

    <CardList
      :cards="cards"
      :selected-id="editingCardId"
      :locked="isGuest"
      @add="startCardCreate"
      @edit="startCardEdit"
      @delete="removeCard"
    />

    <BodyForm
      v-model:language="bodyLang"
      :draft="profileDraft"
      :busy="savingBody"
      :loading="loading"
      :can-save="canSaveBody"
      @submit="saveBody"
    />
  </AdminPage>
</template>

<script setup lang="ts">
import { nextTick, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { AboutMeCardData } from "@/api/aboutme/types";
import AdminPage from "@/components/shared/admin-page/AdminPage.vue";
import BodyForm from "./_components/body-form/BodyForm.vue";
import CardForm from "./_components/card-form/CardForm.vue";
import CardList from "./_components/card-list/CardList.vue";
import HeroForm from "./_components/hero-form/HeroForm.vue";
import { useCards } from "./_lib/use-cards";
import { useProfile } from "./_lib/use-profile";

const { t } = useI18n();

const {
  isGuest,
  draft: profileDraft,
  images,
  pendingImages,
  heroLang,
  bodyLang,
  loading,
  savingHero,
  savingBody,
  canSaveHero,
  canSaveBody,
  resetHero,
  saveHero,
  saveBody,
  removeImage,
} = useProfile();

const {
  cards,
  mode: cardMode,
  editingId: editingCardId,
  draft: cardDraft,
  contentLang: cardLang,
  saving: cardSaving,
  loadingContent: loadingCard,
  canSave: canSaveCard,
  openCreate: openCardCreate,
  openEdit: openCardEdit,
  close: closeCard,
  save: saveCard,
  remove: removeCard,
} = useCards();

// Formularz karty jest nad listą — po otwarciu przewijamy do niego.
const cardAnchor = ref<HTMLElement | null>(null);

async function revealCardForm(): Promise<void> {
  await nextTick();
  cardAnchor.value?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function startCardCreate(): void {
  openCardCreate();
  revealCardForm();
}

function startCardEdit(card: AboutMeCardData): void {
  openCardEdit(card);
  revealCardForm();
}
</script>

<style lang="scss" scoped>
.about__anchor {
  // Zapas przy przewijaniu do formularza.
  scroll-margin-top: 1.5rem;
}
</style>
