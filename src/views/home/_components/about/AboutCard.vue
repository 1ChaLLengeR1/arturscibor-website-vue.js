<template>
  <li class="card">
    <div class="card__content">
      <span v-if="cardIcon(card.icon)" class="card__icon">
        <AppIcon :name="cardIcon(card.icon)!" />
      </span>
      <h3 class="card__title">{{ card.title }}</h3>
      <p v-if="card.subtitle" class="card__subtitle">{{ card.subtitle }}</p>
      <p v-if="card.description" class="card__description">{{ card.description }}</p>
    </div>
  </li>
</template>

<script setup lang="ts">
import type { AboutMeCardData } from "@/api/aboutme/types";
import AppIcon from "@/components/ui/app-icon/AppIcon.vue";
import { cardIcon } from "../../_lib/about-cards";

defineProps<{ card: AboutMeCardData }>();
</script>

<style lang="scss" scoped>
// Figma: „Karta" 380 × 440. Sześciokąt z poświatą to grafika z makiety (osobna na każdy
// motyw), większa od karty o margines poświaty; treść leży w polu 300 × 280 pośrodku.
// Karta jest kontenerem: gdy się zwęża, teksty maleją razem z nią (jednostki `cqw`).
.card {
  position: relative;
  container-type: inline-size;
  width: min(23.75rem, 100vw - 1rem);
  aspect-ratio: 380 / 440;
  list-style: none;

  &::before {
    content: "";
    position: absolute;
    inset: -5.26% -0.67%;
    background: url("@/assets/about/hexagon-dark.svg") center / 100% 100% no-repeat;
  }
}

[data-theme="light"] .card::before {
  background-image: url("@/assets/about/hexagon-light.svg");
}

.card__content {
  position: absolute;
  inset: 18.18% 10.53%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.625rem;
  text-align: center;
}

.card__icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 3.25rem;
  height: 3.25rem;
  color: var(--color-primary);
  background: var(--color-primary-tint);
  border-radius: 50%;
}

.card__title {
  font-size: clamp(1.125rem, 5.8cqw, 1.375rem);
  font-weight: 700;
  line-height: 1.2;
}

.card__subtitle {
  color: var(--color-accent-text);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.card__description {
  color: var(--color-text-muted);
  font-size: clamp(0.84375rem, 4.2cqw, 1rem);
  line-height: 1.5;
}
</style>
