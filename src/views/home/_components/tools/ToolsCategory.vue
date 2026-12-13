<template>
  <article class="category">
    <header class="category__header">
      <h3 class="category__title">{{ t(`home.tools.category.${group.key}`) }}</h3>
      <span class="category__count" :aria-label="t('home.tools.count', { count: group.tools.length })">
        {{ group.tools.length }}
      </span>
    </header>

    <ul class="category__list">
      <li v-for="tool in group.tools" :key="tool.id" class="category__item">
        <button
          type="button"
          class="category__tool"
          :aria-expanded="tool.id === openId"
          :aria-controls="`tool-${tool.id}`"
          @click="emit('toggle', tool.id)"
        >
          <span class="category__logo">
            <img v-if="logoUrl(tool)" :src="logoUrl(tool)!" alt="" loading="lazy" />
          </span>
          <span class="category__name">{{ tool.name }}</span>
          <LevelDots
            v-if="skillLevel(tool.progress) !== null"
            :level="skillLevel(tool.progress)!"
            :label="levelLabel(tool)"
          />
        </button>

        <div v-if="tool.id === openId" :id="`tool-${tool.id}`" class="category__details">
          <p v-if="skillLevel(tool.progress) !== null" class="category__level">{{ levelLabel(tool) }}</p>
          <MarkdownContent v-if="tool.information" size="sm" :html="renderMarkdown(tool.information)" />
          <TextButton v-if="tool.link" class="category__link" icon="external" icon-end :href="tool.link">
            {{ t("home.tools.more") }}
          </TextButton>
        </div>
      </li>
    </ul>
  </article>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { ToolResponseData } from "@/api/tools/types";
import LevelDots from "@/components/ui/level-dots/LevelDots.vue";
import MarkdownContent from "@/components/ui/markdown-content/MarkdownContent.vue";
import TextButton from "@/components/ui/text-button/TextButton.vue";
import { renderMarkdown } from "@/utils/markdown";
import { getSkillLevelBand } from "@/utils/skillLevel";
import { resolveFileUrl } from "@/utils/url";
import { skillLevel } from "@/utils/skillLevel";
import type { ToolGroup } from "../../_lib/tools";

defineProps<{
  group: ToolGroup;
  /** Id rozwiniętego narzędzia (w całej sekcji otwarte jest najwyżej jedno). */
  openId: string | null;
}>();
const emit = defineEmits<{ (e: "toggle", id: string): void }>();

const { t } = useI18n();

function logoUrl(tool: ToolResponseData): string | null {
  return resolveFileUrl(tool.images[0]?.url);
}

/** Np. „Bardzo dobra znajomość". */
function levelLabel(tool: ToolResponseData): string {
  const band = getSkillLevelBand(tool.progress);
  return band ? t(band.labelKey) : "";
}
</script>

<style lang="scss" scoped>
.category {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1.5rem clamp(1rem, 2vw, 1.75rem) 1.25rem;
  background: var(--color-page);
  border-radius: 20px;
}

.category__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.75rem;
}

.category__title {
  font-size: 1.375rem;
  font-weight: 700;
  line-height: 1.2;
}

.category__count {
  color: var(--color-text-muted);
  font-size: 0.9375rem;
  font-weight: 500;
}

.category__list {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  list-style: none;
}

// Wiersz jest przyciskiem na całą szerokość; tło podświetlenia wystaje poza tekst,
// żeby treść została w linii z nagłówkiem karty.
.category__tool {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  width: calc(100% + 1.5rem);
  margin-inline: -0.75rem;
  padding: 0.4375rem 0.75rem;
  color: var(--color-text);
  background: transparent;
  font: inherit;
  text-align: left;
  border-radius: 12px;
  cursor: pointer;
  transition: background-color 0.15s;

  &:hover,
  &[aria-expanded="true"] {
    background: var(--color-primary-tint);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }
}

// Białe tło w obu motywach — logotypy mają przezroczyste tła i ciemne elementy.
.category__logo {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  background: var(--color-on-cover);
  border: 1px solid var(--color-border);
  border-radius: 10px;

  img {
    width: 1.75rem;
    height: 1.75rem;
    object-fit: contain;
  }
}

.category__name {
  flex: 1;
  min-width: 0;
  font-size: 1.0625rem;
  font-weight: 500;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.category__details {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.625rem;
  // Wcięcie do początku nazwy: logo 40 px + odstęp 14 px.
  padding: 0.5rem 0 0.875rem 3.375rem;
}

.category__level {
  color: var(--color-accent-text);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.category__link {
  font-size: 0.9375rem;
}
</style>
