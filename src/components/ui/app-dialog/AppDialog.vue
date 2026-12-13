<template>
  <dialog
    ref="dialog"
    class="dialog"
    :class="`dialog--${size}`"
    :aria-label="label"
    @close="emit('close')"
    @click="onClick"
  >
    <slot />
  </dialog>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

/**
 * Okno modalne na natywnym `<dialog>`: przeglądarka sama zatrzymuje fokus w środku,
 * zamyka okno klawiszem Esc i blokuje resztę strony. Montowane, gdy ma być otwarte
 * (`v-if` u rodzica) — zdarzenie `close` oznacza „zdejmij mnie".
 */
withDefaults(
  defineProps<{
    /** Nazwa okna dla czytników ekranu. */
    label: string;
    /** sm — pytanie z dwoma przyciskami; lg — podgląd na całą szerokość. */
    size?: "sm" | "lg";
  }>(),
  { size: "sm" }
);

const emit = defineEmits<{ (e: "close"): void }>();

const dialog = ref<HTMLDialogElement | null>(null);

onMounted(() => dialog.value?.showModal());
onBeforeUnmount(() => {
  if (dialog.value?.open) dialog.value.close();
});

// Okno nie ma wewnętrznego odstępu, więc kliknięcie trafiające w sam <dialog> to kliknięcie w tło.
function onClick(event: MouseEvent): void {
  if (event.target === dialog.value) dialog.value?.close();
}
</script>

<style lang="scss" scoped>
.dialog {
  width: 100%;
  max-height: calc(100dvh - 2rem);
  margin: auto;
  padding: 0;
  overflow: hidden;
  color: var(--color-text);
  background: var(--color-page);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  box-shadow: var(--shadow-dialog);

  &[open] {
    display: flex;
    flex-direction: column;
  }

  &--sm {
    max-width: min(30rem, calc(100vw - 2rem));
  }

  &--lg {
    max-width: min(75rem, calc(100vw - 2rem));
  }

  &::backdrop {
    background: var(--color-backdrop);
  }
}
</style>
