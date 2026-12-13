<template>
  <ul class="grid">
    <li v-for="project in projects" :key="project.id" class="grid__item">
      <ProjectCard :project="project" />
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { ProjectResponseData } from "@/api/projects/types";
import ProjectCard from "./ProjectCard.vue";

/** Siatka kart projektów: 3 kolumny po 512 px przy 1600 px treści, węziej kolumn ubywa. */
defineProps<{ projects: ProjectResponseData[] }>();
</script>

<style lang="scss" scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 26rem), 1fr));
  gap: 2rem;
  list-style: none;
}

.grid__item {
  display: flex;

  > * {
    flex: 1;
    min-width: 0;
  }
}
</style>
