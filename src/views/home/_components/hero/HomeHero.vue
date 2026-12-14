<template>
  <section id="hero" class="hero">
    <HeroPhoto class="hero__photo" :src="photoUrl" :alt="aboutMe?.name ?? ''" />

    <div class="hero__content">
      <p v-if="aboutMe?.job_title" class="hero__eyebrow">
        {{ aboutMe.job_title }}
        <span v-if="experience" class="hero__experience">{{ experience }}</span>
      </p>

      <h1 v-if="headline.length" class="hero__title">
        <span v-for="(line, lineIndex) in headline" :key="lineIndex" class="hero__title-line">
          <span
            v-for="(segment, index) in line"
            :key="index"
            :class="{ 'hero__title-accent': segment.accent }"
            >{{ segment.text }}</span
          >
        </span>
      </h1>

      <span class="hero__line" aria-hidden="true"></span>

      <p v-if="aboutMe?.short_description" class="hero__lead">{{ aboutMe.short_description }}</p>

      <div class="hero__actions">
        <AppButton icon="download" @click="emit('download-cv')">
          {{ t("home.downloadCv") }}
        </AppButton>
        <AppButton variant="secondary" icon="arrow-right" :to="{ name: 'pass', hash: '#projects' }">
          {{ t("home.hero.seeProjects") }}
        </AppButton>
      </div>

      <HeroSocials />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { AboutMeResponseData } from "@/api/aboutme/types";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import { resolveFileUrl } from "@/utils/url";
import { formatDuration, type SupportedLocale } from "@/utils/workDuration";
import { parseHeadline } from "../../_lib/parse-headline";
import HeroPhoto from "./HeroPhoto.vue";
import HeroSocials from "./HeroSocials.vue";

const props = defineProps<{
  aboutMe: AboutMeResponseData | null;
  /** Łączny staż w miesiącach; 0 = nie pokazuj. */
  experienceMonths: number;
}>();
const emit = defineEmits<{ (e: "download-cv"): void }>();

const { t, locale } = useI18n();

const headline = computed(() => parseHeadline(props.aboutMe?.headline));
/** Np. „2 lata 10 mies. doświadczenia" — rośnie samo z każdym kolejnym miesiącem. */
const experience = computed(() =>
  props.experienceMonths > 0
    ? t("home.hero.experience", {
        duration: formatDuration(props.experienceMonths, locale.value as SupportedLocale),
      })
    : ""
);
// Pierwsze zdjęcie z „O mnie" to zdjęcie profilowe.
const photoUrl = computed(() => resolveFileUrl(props.aboutMe?.images[0]?.url));
</script>

<style lang="scss" scoped>
$stack: 1099px;

.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: clamp(2rem, 4vw, 5rem);
  // Pełny ekran, ale nie więcej niż w makiecie (992 px) — na wysokich, pionowych
  // monitorach hero nie rozciąga się w pustą przestrzeń.
  min-height: min(calc(100vh - var(--header-height)), 62rem);
  padding: 0 var(--page-gutter);
  overflow: hidden;
  color: var(--color-text);
  background: var(--color-page);
  font-family: var(--font-sans);

  @media (max-width: $stack) {
    flex-direction: column;
    justify-content: center;
    gap: 1.5rem;
    padding-block: 1.5rem 3rem;
  }
}

// Szerokość ograniczona też wysokością okna, żeby całe zdjęcie mieściło się na ekranie.
.hero__photo {
  flex: 0 1 auto;
  width: min(45rem, 42vw, calc((100vh - var(--header-height)) * 720 / 992));
  // Ramka zdjęcia jest wyższa od tekstu i to ona wyznacza wysokość sekcji.
  // Ramka zdjęcia ma u góry więcej pustego miejsca (190 px nad głową) niż na dole (52 px),
  // więc bez korekty sylwetka siedzi niżej niż tekst. Przesunięcie o połowę różnicy
  // (69 / 992 wysokości) ustawia ją w pionie na środku sekcji.
  transform: translateY(-6.96%);

  // Kafel ze zdjęciem delikatnie się unosi — tylko w układzie desktopowym.
  @media (min-width: #{$stack + 1px}) and (prefers-reduced-motion: no-preference) {
    animation: float 5s ease-in-out infinite alternate;
  }

  @media (max-width: $stack) {
    width: min(22rem, 80vw);
    margin-top: -3rem;
    transform: none;
  }
}

.hero__content {
  display: flex;
  flex: 0 1 auto;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.75rem;
  min-width: 0;

  @media (max-width: $stack) {
    width: 100%;
    max-width: 40rem;
    gap: 1.25rem;
  }
}

.hero__eyebrow {
  color: var(--color-accent-text);
  font-size: 1rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

// Staż po stanowisku, oddzielony kropką; na wąskim ekranie schodzi do nowej linii w całości.
.hero__experience {
  display: inline-block;
  color: var(--color-text-muted);

  &::before {
    content: "·";
    margin-inline: 0.5em;
  }
}

.hero__title {
  font-size: clamp(2.125rem, 0.9rem + 2.8vw, 4.25rem);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.02em;
}

.hero__title-line {
  display: block;

  @media (min-width: 1100px) {
    white-space: nowrap;
  }
}

.hero__title-accent {
  color: var(--color-accent-text);
}

.hero__line {
  width: 4rem;
  height: 3px;
  background: var(--color-primary);
  border-radius: 2px;
}

.hero__lead {
  max-width: 40rem;
  color: var(--color-text-muted);
  font-size: clamp(1.0625rem, 0.95rem + 0.4vw, 1.25rem);
  line-height: 1.6;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
</style>
