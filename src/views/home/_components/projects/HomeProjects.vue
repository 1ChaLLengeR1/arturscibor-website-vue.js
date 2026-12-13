<template>
  <section id="projects" class="projects">
    <SectionHeading
      :eyebrow="t('home.projects.eyebrow')"
      :title="t('home.projects.title')"
      :lead="t('home.projects.lead')"
    />
    <ProjectGrid v-if="sorted.length" :projects="sorted" />
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { ProjectResponseData } from "@/api/projects/types";
import ProjectGrid from "@/components/shared/project-card/ProjectGrid.vue";
import SectionHeading from "@/components/shared/section-heading/SectionHeading.vue";
import { sortProjects } from "@/utils/projects";

const props = defineProps<{ projects: ProjectResponseData[] }>();

const { t } = useI18n();

const sorted = computed(() => sortProjects(props.projects));
</script>

<style lang="scss" scoped>
.projects {
  display: flex;
  flex-direction: column;
  gap: 3.5rem;
  padding: clamp(4rem, 6.25vw, 7.5rem) var(--page-gutter);
  color: var(--color-text);
  background: var(--color-page);
  font-family: var(--font-sans);
  scroll-margin-top: var(--header-height);
}
</style>
