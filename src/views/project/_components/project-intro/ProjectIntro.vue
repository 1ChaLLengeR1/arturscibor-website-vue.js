<template>
  <section class="intro">
    <TextButton class="intro__back" icon="arrow-left" :to="{ name: 'pass', hash: '#projects' }">
      {{ t("project.back") }}
    </TextButton>

    <div class="intro__text">
      <div class="intro__head">
        <ul class="intro__labels">
          <AppChip v-if="project.project_type" as="li" variant="outline" size="md" uppercase>
            {{ t(`projects.type.${project.project_type}`) }}
          </AppChip>
          <AppChip v-if="project.level" as="li" variant="tint" size="md">
            {{ t(`projects.level.${project.level}`) }}
          </AppChip>
          <AppChip v-if="project.is_support" as="li" variant="tint" size="md" icon="check-small">
            {{ t("project.support") }}
          </AppChip>
        </ul>
        <h1 class="intro__title">{{ project.name }}</h1>
        <p v-if="project.short_description" class="intro__lead">{{ project.short_description }}</p>
      </div>

      <div v-if="facts || project.live_url || project.github_url" class="intro__actions">
        <dl v-if="facts" class="intro__facts">
          <div class="intro__fact">
            <dt>{{ t("project.facts.start") }}</dt>
            <dd>{{ facts.start }}</dd>
          </div>
          <div class="intro__fact">
            <dt>{{ t("project.facts.end") }}</dt>
            <dd>{{ facts.end }}</dd>
          </div>
          <div class="intro__fact">
            <dt>
              <span class="intro__wide">{{ t("project.facts.duration") }}</span>
              <span class="intro__narrow">{{ t("project.facts.durationShort") }}</span>
            </dt>
            <dd>
              <span class="intro__wide">{{ facts.duration }}</span>
              <span class="intro__narrow">{{ facts.durationShort }}</span>
            </dd>
          </div>
        </dl>

        <AppButton v-if="project.live_url" block icon="external" :href="project.live_url">
          {{ t("project.live") }}
        </AppButton>
        <AppButton
          v-if="project.github_url"
          block
          variant="secondary"
          icon="github"
          :href="project.github_url"
        >
          {{ t("project.source") }}
        </AppButton>
      </div>
    </div>

    <template v-if="images.length">
      <GalleryArc class="intro__arc" :images="images" :label="galleryLabel" />
      <GalleryCarousel class="intro__carousel" :images="images" :label="galleryLabel" />
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { ProjectResponseData } from "@/api/projects/types";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import GalleryArc from "@/components/ui/photo-gallery/GalleryArc.vue";
import GalleryCarousel from "@/components/ui/photo-gallery/GalleryCarousel.vue";
import type { GalleryImage } from "@/components/ui/photo-gallery/types";
import TextButton from "@/components/ui/text-button/TextButton.vue";
import { resolveFileUrl } from "@/utils/url";
import type { SupportedLocale } from "@/utils/workDuration";
import { projectFacts } from "../../_lib/project-facts";

const props = defineProps<{ project: ProjectResponseData }>();

const { t, locale } = useI18n();

const facts = computed(() =>
  projectFacts(props.project, locale.value as SupportedLocale, t("work.present"), t)
);

const galleryLabel = computed(() => t("project.gallery", { name: props.project.name }));

const images = computed<GalleryImage[]>(() =>
  props.project.images.flatMap((image, index) => {
    const url = resolveFileUrl(image.url);
    if (!url) return [];
    const alt = t("project.imageAlt", { name: props.project.name, number: index + 1 });
    return [{ key: image.file_id, url, alt }];
  })
);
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

.intro {
  display: contents;

  @media (min-width: $desktop) {
    display: grid;
    // Makieta: tekst 580 px, odstęp 20 px, scena galerii od 600 px.
    grid-template-columns: minmax(0, 580fr) minmax(0, 1000fr);
    gap: 3rem 1.25rem;
    align-items: center;
  }
}


.intro__back {
  @include narrow-order(1);
  align-self: flex-start;
  font-size: 1rem;

  @media (min-width: $desktop) {
    grid-column: 1 / -1;
    justify-self: start;
  }
}

.intro__text {
  display: contents;

  @media (min-width: $desktop) {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    min-width: 0;
  }
}

.intro__head {
  display: flex;
  @include narrow-order(2);
  flex-direction: column;
  gap: clamp(1.125rem, 1.6vw, 1.5rem);
}

.intro__labels {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 0.625rem;
}

.intro__title {
  font-size: clamp(2.75rem, 4.2vw, 5rem);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}

.intro__lead {
  max-width: 36.25rem;
  color: var(--color-text-muted);
  font-size: clamp(1.0625rem, 0.9rem + 0.45vw, 1.375rem);
  line-height: 1.55;
}

.intro__actions {
  display: flex;
  @include narrow-order(4);
  flex-direction: column;
  gap: 1.25rem;

  @media (min-width: $desktop) {
    max-width: 32.5rem;
  }
}

.intro__facts {
  display: flex;
  container: facts / inline-size;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 14px;
}

.intro__fact {
  display: flex;
  flex: 1 0 0;
  flex-direction: column;
  gap: 0.375rem;
  min-width: 0;
  padding: clamp(0.875rem, 1.4vw, 1.125rem) clamp(0.875rem, 1.5vw, 1.25rem);
  font-weight: 500;

  & + & {
    border-left: 1px solid var(--color-border);
  }

  dt {
    color: var(--color-text-muted);
    font-size: 0.75rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  dd {
    font-size: clamp(1rem, 0.95rem + 0.2vw, 1.125rem);
  }
}

// Gdy ramka faktów jest wąska (telefon, mały laptop) — krótsza etykieta i skrócony czas.
.intro__narrow {
  display: none;
}

@container facts (max-width: 30rem) {
  .intro__wide {
    display: none;
  }

  .intro__narrow {
    display: inline;
  }
}

// Scena galerii jest w makiecie o 16% szersza od kolumny — wystaje w prawy margines strony.
.intro__arc {
  display: none;

  @media (min-width: $desktop) {
    display: block;
    width: 116%;
  }
}

.intro__carousel {
  @include narrow-order(3);
  // Pełna szerokość ekranu: zdjęcia dochodzą do krawędzi.
  margin-inline: calc(-1 * var(--project-pad));
  --gallery-inset: var(--project-pad);

  @media (min-width: $desktop) {
    display: none;
  }
}
</style>
