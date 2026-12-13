<template>
  <SegmentedControl
    :label="t('admin.common.contentLanguage')"
    :options="options"
    :model-value="modelValue"
    @update:model-value="onSelect"
  />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import SegmentedControl from "@/components/ui/segmented-control/SegmentedControl.vue";
import type { SegmentOption } from "@/components/ui/segmented-control/types";
import {
  CONTENT_LANGUAGES,
  isContentLanguage,
  type ContentLanguage,
} from "@/utils/content-language";

/**
 * Figma: „Język treści". Wybiera język, w którym formularz panelu pokazuje pola tłumaczone
 * (nie zmienia języka interfejsu).
 */
defineProps<{ modelValue: ContentLanguage }>();

const emit = defineEmits<{ (e: "update:modelValue", language: ContentLanguage): void }>();

const { t } = useI18n();

const options = computed<SegmentOption[]>(() =>
  CONTENT_LANGUAGES.map((value) => ({ value, label: t(`admin.common.languages.${value}`) }))
);

function onSelect(value: string): void {
  if (isContentLanguage(value)) emit("update:modelValue", value);
}
</script>
