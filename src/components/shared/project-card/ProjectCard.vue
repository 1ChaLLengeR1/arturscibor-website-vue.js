<template>
  <article class="card">
    <div class="card__cover">
      <img v-if="coverUrl" class="card__image" :src="coverUrl" alt="" loading="lazy" />

      <!-- Na ekranach z myszką krótki opis wjeżdża na okładkę po najechaniu / fokusie. -->
      <div v-if="project.short_description" class="card__overlay" aria-hidden="true">
        <p class="card__overlay-label">{{ t("projects.card.about") }}</p>
        <p class="card__overlay-text">{{ project.short_description }}</p>
      </div>
    </div>

    <div class="card__body">
      <header class="card__header">
        <h3 class="card__title">{{ project.name }}</h3>
        <AppChip v-if="project.level" variant="tint">
          {{ t(`projects.level.${project.level}`) }}
        </AppChip>
      </header>

      <!-- Bez najechania (telefon) opis jest zwykłym tekstem; czytniki ekranu też czytają ten. -->
      <p v-if="project.short_description" class="card__description">
        {{ project.short_description }}
      </p>

      <ul v-if="visibleTechnologies.length" class="card__technologies">
        <AppChip v-for="technology in visibleTechnologies" :key="technology" as="li" variant="bg">
          {{ technology }}
        </AppChip>
        <AppChip v-if="hiddenTechnologies > 0" as="li" variant="outline">
          <span aria-hidden="true">+{{ hiddenTechnologies }}</span>
          <span class="card__sr-only">
            {{ t("projects.card.moreTechnologies", { count: hiddenTechnologies }) }}
          </span>
        </AppChip>
      </ul>

      <footer class="card__footer">
        <p class="card__meta">{{ meta }}</p>
        <!-- Jedyny link karty; jego ::after rozciąga obszar kliknięcia na całą kartę. -->
        <router-link
          class="card__link"
          :to="{ name: 'singleproject', params: { id: project.slug ?? project.id } }"
          :aria-label="t('projects.card.open', { name: project.name })"
        >
          <AppIcon name="arrow-up-right" />
        </router-link>
      </footer>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { ProjectResponseData } from "@/api/projects/types";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import AppIcon from "@/components/ui/app-icon/AppIcon.vue";
import { resolveFileUrl } from "@/utils/url";
import { projectPeriod } from "@/utils/projects";

/** Ile technologii mieści się w jednym wierszu karty; reszta chowa się pod „+N". */
const VISIBLE_TECHNOLOGIES = 4;

/** Figma: „Projekt / Karta". Po najechaniu pokazuje krótki opis na okładce i wypełnia strzałkę. */
const props = defineProps<{ project: ProjectResponseData }>();

const { t } = useI18n();

// Pierwsze zdjęcie (najniższy `sort_order`) jest okładką.
const coverUrl = computed(() => resolveFileUrl(props.project.images[0]?.url));

const visibleTechnologies = computed(() =>
  props.project.technologies.slice(0, VISIBLE_TECHNOLOGIES)
);
const hiddenTechnologies = computed(
  () => props.project.technologies.length - visibleTechnologies.value.length
);

/** Np. „01.2026 – 03.2026 · Projekt komercyjny" (wielkie litery nadaje CSS). */
const meta = computed(() =>
  [
    projectPeriod(props.project, t("work.present")),
    props.project.project_type ? t(`projects.type.${props.project.project_type}`) : null,
  ]
    .filter(Boolean)
    .join(" · ")
);
</script>

<style lang="scss" scoped>
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--color-raised);
  border-radius: 16px;
  box-shadow: var(--shadow-card-sm);
  transition: box-shadow 0.2s;

  // Ramka jako osobna warstwa nad okładką: po najechaniu grubieje z 1 do 2 px
  // bez przesuwania treści i obejmuje też zdjęcie.
  &::after {
    position: absolute;
    inset: 0;
    z-index: 1;
    content: "";
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px var(--color-border);
    pointer-events: none;
    transition: box-shadow 0.2s;
  }

  &:hover,
  &:focus-within {
    box-shadow: var(--shadow-glow);

    &::after {
      box-shadow: inset 0 0 0 2px var(--color-primary);
    }
  }
}

.card__cover {
  position: relative;
  aspect-ratio: 512 / 300;
  overflow: hidden;
  background: var(--color-surface);
}

.card__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
}

.card__overlay {
  position: absolute;
  inset: 0;
  display: none;
  flex-direction: column;
  justify-content: flex-end;
  gap: 0.625rem;
  padding: 1.5rem;
  background: var(--gradient-cover);
  opacity: 0;
  transition: opacity 0.2s;
}

.card__overlay-label {
  color: var(--color-on-cover-accent);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.card__overlay-text {
  color: var(--color-on-cover);
  font-size: 1.125rem;
  line-height: 1.5;
}

.card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1.125rem;
  padding: 1.375rem 1.5rem 1.25rem;
}

.card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.card__title {
  min-width: 0;
  font-size: 1.625rem;
  font-weight: 700;
  line-height: 1.2;
  overflow-wrap: anywhere;
}


.card__description {
  color: var(--color-text-muted);
  font-size: 1rem;
  line-height: 1.5;
}

.card__technologies {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  list-style: none;
}


.card__sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
}

.card__meta {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.card__link {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 3rem;
  height: 3rem;
  color: var(--color-text);
  border: 1.5px solid var(--color-text-faint);
  border-radius: 999px;
  transition: background-color 0.2s, border-color 0.2s, color 0.2s;

  &::after {
    position: absolute;
    inset: 0;
    content: "";
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 3px;
  }

  .card:hover &,
  .card:focus-within & {
    color: var(--color-on-primary);
    background: var(--color-primary);
    border-color: var(--color-primary);
  }
}

// Urządzenia z myszką: opis na okładce zamiast w treści karty (jak w makiecie).
@media (hover: hover) {
  .card__overlay {
    display: flex;
  }

  .card:hover .card__overlay,
  .card:focus-within .card__overlay {
    opacity: 1;
  }

  // Zostaje w drzewie dostępności, ale znika z widoku.
  .card__description {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}
</style>
