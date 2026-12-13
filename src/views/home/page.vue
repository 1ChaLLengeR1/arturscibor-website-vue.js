<template>
  <!-- Sekcje strony głównej, w kolejności z makiety. Kolejne dochodzą tutaj. -->
  <HomeHero :about-me="aboutMe" @download-cv="downloadCv" />
  <HomeExperience :companies="companies" />
  <HomeProjects :projects="projects" />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type { AboutMeResponseData } from "@/api/aboutme/types";
import type { ProjectResponseData } from "@/api/projects/types";
import type { WorkResponseData } from "@/api/work/types";
import HomeExperience from "./_components/experience/HomeExperience.vue";
import HomeHero from "./_components/hero/HomeHero.vue";
import HomeProjects from "./_components/projects/HomeProjects.vue";

const store = useStore();
const { locale } = useI18n();

// Dane sekcji. Po zmianie języka odświeża je przełącznik języka
// (components/shared/language-switch/use-locale-switch.ts) — dopisz tam każdą nową akcję.
store.dispatch("aboutme/apiGetAboutMe", locale.value);
store.dispatch("work/apiGetWorkCollection", locale.value);
store.dispatch("projects/apiGetProjectsCollection", locale.value);

// Jedno zapytanie „O mnie" zasila hero i sekcję „O mnie" (nagłówek, opis, zdjęcia, karty).
const aboutMe = computed<AboutMeResponseData | null>(() => store.getters["aboutme/data"]);
const companies = computed<WorkResponseData[]>(() => store.getters["work/collection"]);
const projects = computed<ProjectResponseData[]>(() => store.getters["projects/collection"]);

function downloadCv(): void {
  store.dispatch("cv/apiDownloadCv");
}
</script>
