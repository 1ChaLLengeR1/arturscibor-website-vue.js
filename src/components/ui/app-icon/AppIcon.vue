<template>
  <span class="icon" :style="style" aria-hidden="true"></span>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { ICONS, type IconName } from "./icons";

const props = defineProps<{ name: IconName }>();

// Ikona jest maską CSS: kształt z pliku SVG, kolor z `currentColor` — działa w obu motywach.
const style = computed(() => {
  const icon = ICONS[props.name];
  const mask = `url("${icon.url}") ${icon.x}px ${icon.y}px / ${icon.width}px ${icon.height}px no-repeat`;
  return {
    width: `${icon.box}px`,
    height: `${icon.box}px`,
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
