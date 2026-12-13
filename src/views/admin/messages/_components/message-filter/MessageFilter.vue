<template>
  <SegmentedControl
    :label="t('admin.messages.filter.label')"
    :options="options"
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event as MessageFilter)"
  />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import SegmentedControl from "@/components/ui/segmented-control/SegmentedControl.vue";
import type { SegmentOption } from "@/components/ui/segmented-control/types";
import { MESSAGE_FILTERS, type MessageCounts, type MessageFilter } from "../../_lib/message-filter";

/** Figma: „Filtr is_read". Przełącznik widoku listy z liczbą wiadomości w każdym widoku. */
const props = defineProps<{ modelValue: MessageFilter; counts: MessageCounts }>();

const emit = defineEmits<{ (e: "update:modelValue", value: MessageFilter): void }>();

const { t } = useI18n();

const options = computed<SegmentOption[]>(() =>
  MESSAGE_FILTERS.map((value) => ({
    value,
    label: t(`admin.messages.filter.${value}`),
    count: props.counts[value],
  }))
);
</script>
