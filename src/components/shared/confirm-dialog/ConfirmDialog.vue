<template>
  <AppDialog v-if="dialog" :label="dialog.message" @close="close">
    <div class="confirm">
      <p class="confirm__message">{{ dialog.message }}</p>
      <div class="confirm__actions">
        <AppButton variant="secondary" size="sm" @click="close">{{ t("common.cancel") }}</AppButton>
        <AppButton size="sm" @click="confirm">
          {{ dialog.confirmLabel ?? t("common.confirmDeleteButton") }}
        </AppButton>
      </div>
    </div>
  </AppDialog>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import AppDialog from "@/components/ui/app-dialog/AppDialog.vue";
import type { ConfirmDialogState } from "@/storage/util/state";

/**
 * Globalne pytanie o potwierdzenie (jedno na całą aplikację, montowane w App.vue).
 * Otwiera je `requestConfirm` z `utils/confirm.ts`; `onConfirm` woła się po potwierdzeniu.
 */
const { t } = useI18n();
const store = useStore();

const dialog = computed<ConfirmDialogState | null>(() => store.getters["util/confirmDialog"]);

function close(): void {
  store.commit("util/confirmDialog", null);
}

function confirm(): void {
  const onConfirm = dialog.value?.onConfirm;
  close();
  onConfirm?.();
}
</script>

<style lang="scss" scoped>
.confirm {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1.75rem;
}

.confirm__message {
  font-size: 1.0625rem;
  line-height: 1.5;
}

.confirm__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
}
</style>
