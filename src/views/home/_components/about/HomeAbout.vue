<template>
  <section id="about" class="about">
    <SectionHeading
      :eyebrow="t('home.about.eyebrow')"
      :title="t('home.about.title')"
      :lead="t(cards.length === 4 ? 'home.about.leadFour' : 'home.about.lead')"
    />

    <ul v-if="cards.length" class="about__cards">
      <AboutCard v-for="card in cards" :key="card.id" :card="card" />
    </ul>
  </section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { AboutMeCardData } from "@/api/aboutme/types";
import SectionHeading from "@/components/shared/section-heading/SectionHeading.vue";
import AboutCard from "./AboutCard.vue";

/** Karty przychodzą z backendu już posortowane po `sort_order`. */
defineProps<{ cards: AboutMeCardData[] }>();

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.about {
  display: flex;
  flex-direction: column;
  gap: 3.5rem;
  padding: clamp(4rem, 6.25vw, 7.5rem) var(--page-gutter);
  color: var(--color-text);
  background: var(--color-page);
  font-family: var(--font-sans);
  scroll-margin-top: var(--header-height);
}

// Telefon: jedna kolumna. Karta może być szersza od treści (wchodzi w margines strony),
// dlatego jest środkowana w komórce.
.about__cards {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  justify-items: center;
  gap: 2rem;
}

// Dwie kolumny, co druga karta niżej o 64 px — jak w makiecie.
@media (min-width: 900px) {
  .about__cards {
    grid-template-columns: repeat(2, auto);
    justify-content: center;
    gap: 2rem 3rem;
    padding-bottom: 4rem;

    > :nth-child(even) {
      transform: translateY(4rem);
    }
  }
}

// Karty delikatnie się unoszą, każda z innym przesunięciem w czasie — nie na telefonie.
@media (min-width: 900px) and (prefers-reduced-motion: no-preference) {
  .about__cards > * {
    animation: float 5s ease-in-out infinite alternate;

    &:nth-child(4n + 2) {
      animation-delay: -2.5s;
    }

    &:nth-child(4n + 3) {
      animation-delay: -5s;
    }

    &:nth-child(4n) {
      animation-delay: -7.5s;
    }
  }
}

// Wszystkie karty w jednym rzędzie. Pełny rozmiar (380 px) mają od 1520 px treści,
// na węższych ekranach zwężają się proporcjonalnie.
@media (min-width: 1360px) {
  .about__cards {
    display: flex;
    justify-content: space-between;
    gap: 0;

    > * {
      width: min(23.75rem, 25%);
    }
  }
}
</style>
