<template>
  <!-- Sekcje strony głównej, w kolejności z makiety. Kolejne dochodzą tutaj. -->
  <HomeHero :about-me="aboutMe" @download-cv="downloadCv" />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type { AboutMeResponseData } from "@/api/aboutme/types";
import HomeHero from "./_components/hero/HomeHero.vue";

const store = useStore();
const { locale } = useI18n();

// Jedno zapytanie zasila hero i sekcję „O mnie" (nagłówek, opis, zdjęcia, karty).
store.dispatch("aboutme/apiGetAboutMe", locale.value);
const aboutMe = computed<AboutMeResponseData | null>(() => store.getters["aboutme/data"]);

function downloadCv(): void {
  store.dispatch("cv/apiDownloadCv");
}
</script>
