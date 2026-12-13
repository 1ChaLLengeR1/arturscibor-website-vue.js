<template>
  <AppCard :title="t('admin.cv.current.title')" :subtitle="t('admin.cv.current.subtitle')">
    <ul class="versions" :aria-busy="loading">
      <li v-for="version in versions" :key="version.lang" class="versions__item">
        <span class="versions__tile" :class="{ 'versions__tile--empty': !version.name }">
          <AppIcon name="file" :size="26" />
        </span>

        <div class="versions__file">
          <p class="versions__name-row">
            <span class="versions__name" :class="{ 'versions__name--empty': !version.name }">
              {{ version.name ?? t("admin.cv.current.empty") }}
            </span>
            <AppChip :variant="version.name ? 'tint' : 'muted'" uppercase>{{ version.lang }}</AppChip>
          </p>
          <p class="versions__meta">
            {{ t(`admin.cv.languages.${version.lang}`) }} · {{ version.name ? version.meta : emptyHint(version.lang) }}
          </p>
        </div>

        <div v-if="version.name" class="versions__actions">
          <AppButton
            v-if="version.url"
            variant="secondary"
            size="sm"
            icon="eye"
            icon-start
            :href="version.url"
          >
            {{ t("admin.cv.current.preview") }}
          </AppButton>
          <AppButton
            variant="secondary"
            size="sm"
            icon="download"
            icon-start
            @click="emit('download', version.lang)"
          >
            {{ t("admin.cv.current.download") }}
          </AppButton>
          <IconButton
            variant="square"
            size="md"
            :icon="locked ? 'lock' : 'trash'"
            :label="
              locked
                ? t('admin.cv.current.deleteLocked')
                : t('admin.cv.current.delete', { language: t(`admin.cv.languages.${version.lang}`) })
            "
            :disabled="locked"
            @click="emit('delete', version.lang)"
          />
        </div>
      </li>
    </ul>
  </AppCard>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { CvLanguage } from "@/api/cv/types";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import AppCard from "@/components/ui/app-card/AppCard.vue";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import AppIcon from "@/components/ui/app-icon/AppIcon.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import { CV_FALLBACK_LANGUAGE } from "../../_lib/cv-options";
import type { CvVersion } from "../../_lib/use-cv";

/**
 * Figma: „Aktualne CV" — tu po jednym wierszu na wersję językową. Wersja bez pliku
 * pokazuje, co wtedy dostaje odwiedzający. `locked` (konto demo) blokuje usuwanie.
 */
defineProps<{ versions: CvVersion[]; loading: boolean; locked: boolean }>();

const emit = defineEmits<{
  (e: "download", lang: CvLanguage): void;
  (e: "delete", lang: CvLanguage): void;
}>();

const { t } = useI18n();

function emptyHint(lang: CvLanguage): string {
  return t(lang === CV_FALLBACK_LANGUAGE ? "admin.cv.current.emptyHint" : "admin.cv.current.emptyFallback");
}
</script>

<style lang="scss" scoped>
.versions {
  list-style: none;
  transition: opacity 0.15s;

  &[aria-busy="true"] {
    opacity: 0.55;
  }
}

.versions__item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  padding: 1.75rem var(--card-gutter);

  & + & {
    border-top: 1px solid var(--color-border);
  }
}

.versions__tile {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;
  color: var(--color-accent-text);
  background: var(--color-primary-tint);
  border-radius: 12px;

  &--empty {
    color: var(--color-text-muted);
    background: var(--color-surface);
  }
}

.versions__file {
  display: flex;
  flex: 1 1 14rem;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.versions__name-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}

.versions__name {
  overflow: hidden;
  font-size: 1.125rem;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;

  &--empty {
    color: var(--color-text-muted);
  }
}

.versions__meta {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.versions__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}
</style>
