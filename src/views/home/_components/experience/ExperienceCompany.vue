<template>
  <article class="company">
    <header class="company__header">
      <img v-if="logoUrl" class="company__logo" :src="logoUrl" alt="" />
      <span v-else class="company__logo company__logo--initial" aria-hidden="true">
        {{ company.company_name.charAt(0).toUpperCase() }}
      </span>

      <div class="company__info">
        <h3 class="company__name">{{ company.company_name }}</h3>
        <p class="company__summary">
          <span class="company__summary-accent">{{ summary }}</span>
          <span v-if="details" class="company__summary-details">{{ details }}</span>
        </p>
      </div>
    </header>

    <ol class="company__positions">
      <ExperiencePosition
        v-for="(position, index) in positions"
        :key="position.id"
        :position="position"
        :expanded="expandedIds.has(position.id)"
        :last="index === positions.length - 1"
        @toggle="toggle(position.id)"
      />
    </ol>
  </article>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { WorkResponseData } from "@/api/work/types";
import { pluralForm } from "@/utils/plural";
import { resolveFileUrl } from "@/utils/url";
import { sortPositions } from "@/utils/work";
import type { SupportedLocale } from "@/utils/workDuration";
import { companySpan, spanDuration, spanRange } from "../../_lib/experience";
import ExperiencePosition from "./ExperiencePosition.vue";

const props = defineProps<{ company: WorkResponseData }>();

const { t, locale } = useI18n();

const positions = computed(() => sortPositions(props.company.items));
const logoUrl = computed(() => resolveFileUrl(props.company.logo_url));

// Najnowsze stanowisko jest od razu rozwinięte; pozostałe pokazują zajawkę.
const expandedIds = ref(new Set<string>(positions.value[0] ? [positions.value[0].id] : []));

function toggle(id: string): void {
  const next = new Set(expandedIds.value);
  if (!next.delete(id)) next.add(id);
  expandedIds.value = next;
}

const span = computed(() => companySpan(props.company.items));

/** Np. „2 lata · 3 stanowiska". */
const summary = computed(() => {
  const lang = locale.value as SupportedLocale;
  const count = positions.value.length;
  const positionsLabel = t(`home.experience.positions.${pluralForm(count, lang)}`, { count });
  return [spanDuration(span.value, lang), positionsLabel].filter(Boolean).join(" · ");
});

/** Np. „wrz 2024 – sie 2026 · Wrocław / zdalnie" (lokalizacja najnowszego stanowiska). */
const details = computed(() =>
  [
    spanRange(span.value, locale.value as SupportedLocale, t("work.present")),
    positions.value[0]?.location,
  ]
    .filter(Boolean)
    .join(" · ")
);
</script>

<style lang="scss" scoped>
.company {
  display: flex;
  flex-direction: column;
  gap: 2.25rem;
  width: 100%;
  padding: clamp(1.25rem, 3.5vw, 3rem);
  background: var(--color-page);
  border-radius: 20px;
}

.company__header {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid var(--color-border);
}

.company__logo {
  flex-shrink: 0;
  width: 3.5rem;
  height: 3.5rem;
  object-fit: cover;
  border-radius: 999px;

  &--initial {
    display: grid;
    place-items: center;
    color: var(--color-on-primary);
    background: var(--color-primary);
    font-size: 1.5rem;
    font-weight: 700;
  }
}

.company__info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.company__name {
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.2;
}

.company__summary {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.75rem;
  font-size: 1rem;
}

.company__summary-accent {
  color: var(--color-accent-text);
  font-weight: 500;
}

.company__summary-details {
  color: var(--color-text-muted);
}

.company__positions {
  display: flex;
  flex-direction: column;
  list-style: none;
}
</style>
