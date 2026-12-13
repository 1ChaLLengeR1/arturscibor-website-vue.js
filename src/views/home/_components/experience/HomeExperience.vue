<template>
  <section id="experience" class="experience">
    <SectionHeading
      :eyebrow="t('home.experience.eyebrow')"
      :title="t('home.experience.title')"
      :lead="t('home.experience.lead')"
    />

    <template v-if="sorted.length">
      <div class="experience__switch" role="tablist" :aria-label="t('home.experience.companies')">
        <button
          v-for="company in sorted"
          :id="`company-tab-${company.id}`"
          :key="company.id"
          type="button"
          role="tab"
          class="experience__tab"
          :class="{ 'experience__tab--active': company.id === active?.id }"
          :aria-selected="company.id === active?.id"
          aria-controls="company-panel"
          @click="activeId = company.id"
        >
          <span class="experience__tab-name">{{ company.company_name }}</span>
          <span class="experience__tab-duration">{{ duration(company) }}</span>
        </button>
      </div>

      <div
        v-if="active"
        id="company-panel"
        class="experience__panel"
        role="tabpanel"
        :aria-labelledby="`company-tab-${active.id}`"
      >
        <!-- `key`: zmiana firmy montuje kartę od nowa, więc stan rozwinięcia się resetuje. -->
        <ExperienceCompany :key="active.id" :company="active" />
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { WorkResponseData } from "@/api/work/types";
import SectionHeading from "@/components/shared/section-heading/SectionHeading.vue";
import type { SupportedLocale } from "@/utils/workDuration";
import { sortCompanies } from "@/utils/work";
import { companySpan, spanDuration } from "../../_lib/experience";
import ExperienceCompany from "./ExperienceCompany.vue";

const props = defineProps<{ companies: WorkResponseData[] }>();

const { t, locale } = useI18n();

const sorted = computed(() => sortCompanies(props.companies));

// Bez wyboru (albo gdy wybrana firma zniknęła z listy) aktywna jest pierwsza.
const activeId = ref<string | null>(null);
const active = computed(
  () => sorted.value.find((company) => company.id === activeId.value) ?? sorted.value[0] ?? null
);

function duration(company: WorkResponseData): string {
  return spanDuration(companySpan(company.items), locale.value as SupportedLocale);
}
</script>

<style lang="scss" scoped>
.experience {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3rem;
  padding: clamp(4rem, 6.25vw, 7.5rem) var(--page-gutter);
  color: var(--color-text);
  background: var(--color-section-alt);
  font-family: var(--font-sans);
  // Przewijanie z menu zatrzymuje się pod przyklejonym nagłówkiem.
  scroll-margin-top: var(--header-height);
}

.experience__switch {
  display: flex;
  gap: 0.25rem;
  max-width: 100%;
  padding: 0.375rem;
  overflow-x: auto;
  background: var(--color-page);
  border-radius: 999px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  // Na telefonie firmy zawijają się do kolejnych wierszy, żeby żadna nie chowała się za krawędzią.
  @media (max-width: 599px) {
    flex-wrap: wrap;
    border-radius: 1.75rem;
  }
}

.experience__tab {
  display: flex;
  flex-shrink: 0;
  // Linia bazowa, nie środek: mniejszy tekst czasu nie „wisi" wtedy nad nazwą firmy.
  align-items: baseline;
  gap: 0.625rem;
  padding: 0.75rem 1.5rem;
  color: var(--color-text);
  background: transparent;
  font: inherit;
  line-height: 1.2;
  white-space: nowrap;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.15s, color 0.15s;

  &:hover:not(.experience__tab--active) {
    background: var(--color-primary-tint);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &--active {
    color: var(--color-on-primary);
    background: var(--color-primary);
  }

  @media (max-width: 599px) {
    padding-inline: 1rem;
  }
}

.experience__tab-name {
  font-size: 1.0625rem;
  font-weight: 500;
}

.experience__tab-duration {
  color: var(--color-text-muted);
  font-size: 0.875rem;

  .experience__tab--active & {
    color: inherit;
  }
}

.experience__panel {
  width: 100%;
}
</style>
