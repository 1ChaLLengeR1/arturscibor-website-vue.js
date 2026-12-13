<template>
  <div class="photo">
    <span class="photo__hexagon" aria-hidden="true"></span>
    <!-- Maska = sześciokąt + otwarta góra: zdjęcie wystaje ponad krawędź, dół przycina kształt. -->
    <div v-if="src" class="photo__mask">
      <img class="photo__image" :src="src" :alt="alt" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  /** Zdjęcie profilowe z API (z przezroczystym tłem). */
  src: string | null;
  alt: string;
}>();
</script>

<style lang="scss" scoped>
// Wymiary z makiety: ramka 720×992, wszystko wewnątrz w procentach tej ramki.
.photo {
  position: relative;
  aspect-ratio: 720 / 992;
}

// Sześciokąt z poświatą: 619.6×730.2 px w punkcie (50.2, 254.9).
.photo__hexagon {
  position: absolute;
  left: 6.97%;
  top: 25.7%;
  width: 86.06%;
  height: 73.61%;
  background: url("@/assets/hero/hexagon-dark.svg") center / 100% 100% no-repeat;
}

[data-theme="light"] .photo__hexagon {
  background-image: url("@/assets/hero/hexagon-light.svg");
}

// Obszar maski: 600×935.1 px w punkcie (60, 0).
.photo__mask {
  position: absolute;
  left: 8.333%;
  top: 0;
  width: 83.333%;
  height: 94.266%;
  mask: url("@/assets/hero/photo-mask.svg") center / 100% 100% no-repeat;
}

// Zdjęcie: 450×758 px w punkcie (135, 190) ramki, czyli (75, 190) obszaru maski.
.photo__image {
  position: absolute;
  left: 12.5%;
  top: 20.318%;
  width: 75%;
  height: 81.059%;
  // `cover`: wysokość zdjęcia wypełnia pole, a puste marginesy po bokach są przycinane —
  // sylwetka ma tę samą skalę bez względu na to, jak ciasno wykadrowano plik.
  object-fit: cover;
  object-position: center bottom;
}
</style>
