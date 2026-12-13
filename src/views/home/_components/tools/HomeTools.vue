<template>
  <section id="tools" class="tools">
    <div class="tools__header">
      <SectionHeading :eyebrow="t('home.tools.eyebrow')" :title="t('home.tools.title')" :lead="lead" />

      <ul v-if="levels.length" class="tools__legend" :aria-label="t('home.tools.legendLabel')">
        <li v-for="level in levels" :key="level" class="tools__legend-item">
          <LevelDots :level="level" :label="t('home.tools.levelOf', { level })" />
          {{ t(`home.tools.legend.${level}`) }}
        </li>
      </ul>
    </div>

    <div v-if="columns.length" class="tools__columns">
      <div v-for="(column, index) in columns" :key="index" class="tools__column">
        <ToolsCategory
          v-for="group in column"
          :key="group.key"
          :group="group"
          :open-id="openId"
          @toggle="toggle"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { ToolResponseData } from "@/api/tools/types";
import SectionHeading from "@/components/shared/section-heading/SectionHeading.vue";
import LevelDots from "@/components/ui/level-dots/LevelDots.vue";
import { pluralForm } from "@/utils/plural";
import type { SupportedLocale } from "@/utils/workDuration";
import { toolColumns, usedLevels } from "../../_lib/tools";
import ToolsCategory from "./ToolsCategory.vue";

const props = defineProps<{ tools: ToolResponseData[] }>();

const { t, locale } = useI18n();

const columns = computed(() => toolColumns(props.tools));
const levels = computed(() => usedLevels(props.tools));

/** Np. „24 narzędzia w 4 obszarach. Kliknij pozycję, żeby zobaczyć opis." */
const lead = computed(() => {
  const lang = locale.value as SupportedLocale;
  const count = props.tools.length;
  const areas = columns.value.flat().length;
  if (count === 0) return t("home.tools.hint");
  const summary = t("home.tools.summary", {
    tools: t(`home.tools.tools.${pluralForm(count, lang)}`, { count }),
    areas: t(`home.tools.areas.${pluralForm(areas, lang)}`, { count: areas }),
  });
  return `${summary} ${t("home.tools.hint")}`;
});

// W całej sekcji rozwinięte jest najwyżej jedno narzędzie.
const openId = ref<string | null>(null);

function toggle(id: string): void {
  openId.value = openId.value === id ? null : id;
}
</script>

<style lang="scss" scoped>
.tools {
  display: flex;
  flex-direction: column;
  gap: 3rem;
  padding: clamp(4rem, 6.25vw, 7.5rem) var(--page-gutter);
  color: var(--color-text);
  background: var(--color-section-alt);
  font-family: var(--font-sans);
  scroll-margin-top: var(--header-height);
}

.tools__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem 2rem;
}

.tools__legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.75rem;
  list-style: none;
}

.tools__legend-item {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  white-space: nowrap;
}

.tools__columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr));
  align-items: start;
  gap: 2rem;
}

.tools__column {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  min-width: 0;
}
</style>
