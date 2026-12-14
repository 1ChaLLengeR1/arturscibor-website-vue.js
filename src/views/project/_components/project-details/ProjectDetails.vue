<template>
  <section v-if="descriptionHtml || project.role || project.technologies.length" class="details">
    <div v-if="descriptionHtml" class="details__description">
      <h2 class="details__label">{{ t("project.about") }}</h2>
      <MarkdownContent :html="descriptionHtml" size="lg" />
    </div>

    <aside v-if="project.role || project.technologies.length" class="details__side">
      <div v-if="project.role" class="details__role">
        <h2 class="details__label">{{ t("project.role") }}</h2>
        <MarkdownContent :html="roleHtml" />
      </div>

      <div v-if="project.technologies.length" class="details__technologies">
        <h2 class="details__label">{{ t("project.technologies") }}</h2>
        <ul class="details__chips">
          <AppChip
            v-for="technology in project.technologies"
            :key="technology"
            as="li"
            variant="bordered"
            hoverable
            size="md"
          >
            {{ technology }}
          </AppChip>
        </ul>
      </div>
    </aside>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { ProjectResponseData } from "@/api/projects/types";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import MarkdownContent from "@/components/ui/markdown-content/MarkdownContent.vue";
import { renderMarkdown } from "@/utils/markdown";

const props = defineProps<{ project: ProjectResponseData }>();

const { t } = useI18n();

const descriptionHtml = computed(() => renderMarkdown(props.project.description));
// Rola też jest markdownem — bywa w niej link (np. do współautora projektu).
const roleHtml = computed(() => renderMarkdown(props.project.role));
</script>

<style lang="scss" scoped>
// Tryby układu i kolejność części na wąskim ekranie — patrz komentarz w page.vue.
$desktop: 1400px;

// Kolejność działa tylko w jednokolumnowym układzie; na desktopie decyduje kolejność w kodzie.
@mixin narrow-order($order) {
  @media (max-width: #{$desktop - 1px}) {
    order: $order;
  }
}

.details {
  display: contents;

  @media (min-width: $desktop) {
    display: flex;
    align-items: flex-start;
    gap: clamp(3rem, 5vw, 6rem);
    padding-top: 1rem;
  }
}

.details__label {
  color: var(--color-accent-text);
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.details__description {
  display: flex;
  @include narrow-order(6);
  flex-direction: column;
  gap: 1.25rem;
  min-width: 0;

  @media (min-width: $desktop) {
    flex: 1 1 0;

    // Makieta: kolumna tekstu 900 px.
    > :deep(.markdown) {
      max-width: 56.25rem;
    }
  }
}

.details__side {
  display: contents;

  @media (min-width: $desktop) {
    display: flex;
    flex: 0 1 32.5rem;
    flex-direction: column;
    gap: 1.5rem;
    min-width: 22rem;
  }
}

.details__role {
  display: flex;
  @include narrow-order(5);
  flex-direction: column;
  gap: 0.625rem;
  padding: clamp(1.125rem, 1.8vw, 1.5rem) clamp(1.25rem, 2vw, 1.75rem);
  background: var(--color-primary-tint);
  border-radius: 16px;
}


// Tekst roli jest większy i mocniejszy niż zwykła treść z markdownu.
.details__role :deep(.markdown p) {
  font-size: clamp(1.0625rem, 0.95rem + 0.4vw, 1.25rem);
  font-weight: 500;
  line-height: 1.5;
}

.details__technologies {
  display: flex;
  @include narrow-order(7);
  flex-direction: column;
  gap: 1rem;

  @media (min-width: $desktop) {
    padding: 1.5rem 1.75rem;
    border: 1px solid var(--color-border);
    border-radius: 16px;
  }
}

.details__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
}
</style>
