<template>
  <li class="position" :class="{ 'position--last': last }">
    <div class="position__axis" aria-hidden="true">
      <span class="position__point" :class="{ 'position__point--active': expanded }"></span>
      <span v-if="!last" class="position__line"></span>
    </div>

    <div class="position__content">
      <header class="position__head">
        <h4 class="position__title">{{ position.title }}</h4>
        <p v-if="period" class="position__period">{{ period }}</p>
        <p v-if="meta" class="position__meta">{{ meta }}</p>
      </header>

      <div ref="body" class="position__body">
        <MarkdownContent v-if="bodyHtml" :id="bodyId" :html="bodyHtml" />

        <TextButton
          v-if="collapsed.truncated"
          class="position__toggle"
          :aria-expanded="expanded"
          :aria-controls="bodyId"
          @click="emit('toggle')"
        >
          {{ t(expanded ? "home.experience.showLess" : "home.experience.showMore") }}
        </TextButton>

        <ul v-if="visibleSkills.length" class="position__skills">
          <AppChip v-for="skill in visibleSkills" :key="skill" as="li">{{ skill }}</AppChip>
          <li v-if="hiddenSkills > 0">
            <AppChip as="button" variant="outline" @click="emit('toggle')">
              {{ t("home.experience.skillsMore", { count: hiddenSkills }) }}
            </AppChip>
          </li>
        </ul>
      </div>
    </div>
  </li>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { WorkItemResponseData } from "@/api/work/types";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import MarkdownContent from "@/components/ui/markdown-content/MarkdownContent.vue";
import TextButton from "@/components/ui/text-button/TextButton.vue";
import { renderMarkdown } from "@/utils/markdown";
import { useHeightTransition } from "@/utils/use-height-transition";
import {
  formatDateRange,
  formatDuration,
  monthsBetween,
  type SupportedLocale,
} from "@/utils/workDuration";
import { collapseHtml } from "../../_lib/collapse-html";

/** Ile umiejętności widać przy zwiniętym opisie. */
const COLLAPSED_SKILLS = 2;

const props = defineProps<{
  position: WorkItemResponseData;
  expanded: boolean;
  /** Ostatnie stanowisko na osi — bez linii w dół. */
  last: boolean;
}>();
const emit = defineEmits<{ (e: "toggle"): void }>();

const { t, locale } = useI18n();

// Rozwijanie i zwijanie opisu zmienia wysokość płynnie.
const body = ref<HTMLElement | null>(null);
useHeightTransition(body, () => props.expanded);

const bodyId = computed(() => `position-body-${props.position.id}`);
const fullHtml = computed(() => renderMarkdown(props.position.body_markdown));
const collapsed = computed(() => collapseHtml(fullHtml.value));
const bodyHtml = computed(() => (props.expanded ? fullHtml.value : collapsed.value.html));

const skills = computed(() => props.position.skills ?? []);
const visibleSkills = computed(() =>
  props.expanded ? skills.value : skills.value.slice(0, COLLAPSED_SKILLS)
);
const hiddenSkills = computed(() => skills.value.length - visibleSkills.value.length);

/** Np. „wrz 2025 – sie 2026 · 1 rok". */
const period = computed(() => {
  const { date_from: dateFrom, date_to: dateTo } = props.position;
  if (!dateFrom) return "";
  const lang = locale.value as SupportedLocale;
  const range = formatDateRange(dateFrom, dateTo, lang, t("work.present"));
  return `${range} · ${formatDuration(monthsBetween(dateFrom, dateTo), lang)}`;
});

/** Np. „Pełny etat · Wrocław / zdalnie". */
const meta = computed(() =>
  [
    props.position.employment_type
      ? t(`work.employmentType.${props.position.employment_type}`)
      : null,
    props.position.location,
  ]
    .filter(Boolean)
    .join(" · ")
);
</script>

<style lang="scss" scoped>
$stack: 899px;

.position {
  display: flex;
  gap: 1.5rem;

  @media (max-width: $stack) {
    gap: 1rem;
  }
}

.position__axis {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: center;
  gap: 0.375rem;
  padding-top: 0.5rem;
}

// Punkty osi z Figmy: wypełniony = rozwinięte stanowisko, pusty ma środek w kolorze karty.
.position__point {
  width: 16px;
  height: 16px;
  background: url("@/assets/experience/point-dark.svg") center / 16px 16px no-repeat;

  &--active {
    background-image: url("@/assets/experience/point-active.svg");
  }
}

[data-theme="light"] .position__point:not(.position__point--active) {
  background-image: url("@/assets/experience/point-light.svg");
}

.position__line {
  flex: 1 0 0;
  width: 2px;
  min-height: 1px;
  background: var(--color-border);
}

.position__content {
  display: flex;
  flex: 1 0 0;
  align-items: flex-start;
  gap: 3rem;
  min-width: 0;
  padding-bottom: 2.75rem;

  .position--last & {
    padding-bottom: 0;
  }

  @media (max-width: 1399px) {
    gap: 2rem;
  }

  @media (max-width: $stack) {
    flex-direction: column;
    gap: 1rem;
  }
}

.position__head {
  display: flex;
  flex: 0 0 22.5rem;
  flex-direction: column;
  gap: 0.5rem;

  @media (max-width: 1399px) {
    flex-basis: 17rem;
  }

  @media (max-width: $stack) {
    flex: none;
  }
}

.position__title {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.2;
}

.position__period {
  font-size: 1rem;
  font-weight: 500;
}

.position__meta {
  color: var(--color-text-muted);
  font-size: 0.9375rem;
}

.position__body {
  display: flex;
  flex: 1 0 0;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.875rem;
  min-width: 0;

  @media (max-width: $stack) {
    flex: none;
    width: 100%;
  }
}


.position__toggle {
  font-size: 0.9375rem;
}

.position__skills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  list-style: none;
}

</style>
