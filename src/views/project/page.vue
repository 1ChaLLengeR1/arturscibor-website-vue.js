<template>
  <div class="project">
    <main v-if="project" class="project__main">
      <ProjectIntro :project="project" />
      <ProjectDetails :project="project" />
    </main>

    <main v-else-if="status === 'missing'" class="project__missing">
      <p class="project__missing-text">{{ t("project.notFound") }}</p>
      <AppButton variant="secondary" :to="{ name: 'pass', hash: '#projects' }">
        {{ t("project.back") }}
      </AppButton>
    </main>

    <ProjectMore v-if="project && others.length" :projects="others" />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import ProjectDetails from "./_components/project-details/ProjectDetails.vue";
import ProjectIntro from "./_components/project-intro/ProjectIntro.vue";
import ProjectMore from "./_components/project-more/ProjectMore.vue";
import { useProject } from "./_lib/use-project";

const { t } = useI18n();
const { project, others, status } = useProject();
</script>

<style lang="scss" scoped>
// Układ podstrony ma dwa tryby:
//  • od 1400 px — makieta desktopowa: wstęp obok galerii na łuku, niżej opis i panel boczny;
//  • poniżej — makieta mobilna: jedna kolumna w innej kolejności (galeria przed faktami,
//    „Moja rola" przed opisem). Sekcje ustawiają wtedy `display: contents`, a ich części
//    stają się bezpośrednimi elementami tej kolumny i układają się wg `order`.
.project {
  min-height: calc(100vh - var(--header-height));
  color: var(--color-text);
  background: var(--color-page);
  font-family: var(--font-sans);
  // Galeria na łuku wystaje w prawy margines strony.
  overflow-x: clip;
  // Margines boczny jako długość (bez procentów) — do pełnej szerokości karuzeli.
  --project-pad: clamp(1.25rem, 8.33vw, 10rem);
}

.project__main {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1.5rem var(--page-gutter) 3rem;

  @media (min-width: 1400px) {
    gap: 3rem;
    padding-block: 3.5rem 7.5rem;
  }
}

.project__missing {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.5rem;
  padding: clamp(3rem, 6vw, 6rem) var(--page-gutter);
}

.project__missing-text {
  color: var(--color-text-muted);
  font-size: 1.25rem;
}
</style>
