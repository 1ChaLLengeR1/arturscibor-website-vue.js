<template>
  <!-- Sekcje strony głównej, w kolejności z makiety. -->
  <HomeHero :about-me="aboutMe" :experience-months="experienceMonths" @download-cv="downloadCv" />
  <HomeExperience :companies="companies" />
  <HomeProjects :projects="projects" />
  <HomeTools :tools="tools" />
  <HomeAbout :cards="aboutMe?.cards ?? []" />
  <HomeContact @download-cv="downloadCv" />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type { AboutMeResponseData } from "@/api/aboutme/types";
import type { ProjectResponseData } from "@/api/projects/types";
import type { ToolResponseData } from "@/api/tools/types";
import type { WorkResponseData } from "@/api/work/types";
import HomeAbout from "./_components/about/HomeAbout.vue";
import HomeContact from "./_components/contact/HomeContact.vue";
import HomeExperience from "./_components/experience/HomeExperience.vue";
import HomeHero from "./_components/hero/HomeHero.vue";
import HomeProjects from "./_components/projects/HomeProjects.vue";
import HomeTools from "./_components/tools/HomeTools.vue";
import { SITE_NAV_LINKS } from "@/components/shared/site-header/nav-links";
import { totalExperienceMonths } from "./_lib/experience";
import { useSectionSpy } from "./_lib/use-section-spy";

const store = useStore();
const { locale } = useI18n();

// Dane sekcji. Po zmianie języka odświeża je przełącznik języka
// (components/shared/language-switch/use-locale-switch.ts) — dopisz tam każdą nową akcję.
store.dispatch("aboutme/apiGetAboutMe", locale.value);
store.dispatch("work/apiGetWorkCollection", locale.value);
store.dispatch("projects/apiGetProjectsCollection", locale.value);
store.dispatch("tools/apiGetToolsCollection", locale.value);

// Jedno zapytanie „O mnie" zasila hero (nagłówek, opis, zdjęcie) i karty sekcji „O mnie".
const aboutMe = computed<AboutMeResponseData | null>(() => store.getters["aboutme/data"]);
const companies = computed<WorkResponseData[]>(() => store.getters["work/collection"]);
const experienceMonths = computed(() => totalExperienceMonths(companies.value));
const projects = computed<ProjectResponseData[]>(() => store.getters["projects/collection"]);
const tools = computed<ToolResponseData[]>(() => store.getters["tools/collection"]);

// Nagłówek podkreśla link sekcji, która jest właśnie na ekranie.
useSectionSpy(SITE_NAV_LINKS.flatMap((link) => (link.hash ? [link.hash] : [])));

function downloadCv(): void {
  store.dispatch("cv/apiDownloadCv", locale.value);
}
</script>
