<template>
  <section class="more">
    <SectionHeading compact :eyebrow="t('project.more.eyebrow')" :title="t('project.more.title')" />
    <ProjectGrid :projects="projects" />
  </section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { ProjectResponseData } from "@/api/projects/types";
import ProjectGrid from "@/components/shared/project-card/ProjectGrid.vue";
import SectionHeading from "@/components/shared/section-heading/SectionHeading.vue";

/** „Zobacz też": pozostałe projekty pod opisem bieżącego. */
defineProps<{ projects: ProjectResponseData[] }>();

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.more {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  padding: clamp(3rem, 5vw, 6rem) var(--page-gutter);
  border-top: 1px solid var(--color-border);
}
</style>
