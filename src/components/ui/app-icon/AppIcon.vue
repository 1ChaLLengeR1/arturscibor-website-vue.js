<template>
  <span class="icon" :style="style" aria-hidden="true"></span>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { ICONS, type IconName } from "./icons";

const props = defineProps<{
  name: IconName;
  /** Bok ikony w px, gdy ma być inny niż w makiecie źródłowej — rysunek skaluje się proporcjonalnie. */
  size?: number;
}>();

// Ikona jest maską CSS: kształt z pliku SVG, kolor z `currentColor` — działa w obu motywach.
const style = computed(() => {
  const icon = ICONS[props.name];
  const box = props.size ?? icon.box;
  const k = box / icon.box;
  const mask = `url("${icon.url}") ${icon.x * k}px ${icon.y * k}px / ${icon.width * k}px ${icon.height * k}px no-repeat`;
  return {
    width: `${box}px`,
    height: `${box}px`,
    mask,
    WebkitMask: mask,
  };
});
</script>

<style lang="scss" scoped>
.icon {
  display: inline-block;
  flex-shrink: 0;
  background: currentColor;
}
</style>
