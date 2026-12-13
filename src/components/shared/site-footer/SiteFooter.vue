<template>
  <footer class="footer">
    <p class="footer__copyright">{{ t("footer.copyright", { year }) }}</p>
    <TextButton plain @click="scrollToTop">{{ t("footer.top") }} ↑</TextButton>
  </footer>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import TextButton from "@/components/ui/text-button/TextButton.vue";

const { t } = useI18n();
const year = new Date().getFullYear();

function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: "smooth" });
}
</script>

<style lang="scss" scoped>
.footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 2rem;
  padding: 1.75rem var(--header-gutter);
  color: var(--color-text);
  background: var(--color-page);
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  border-top: 1px solid var(--color-border);
}

.footer__copyright {
  color: var(--color-text-muted);
}
</style>
