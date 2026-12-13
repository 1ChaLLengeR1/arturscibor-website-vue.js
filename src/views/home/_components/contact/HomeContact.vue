<template>
  <section id="contact" class="contact">
    <div class="contact__intro">
      <p class="contact__eyebrow">{{ t("home.contact.eyebrow") }}</p>
      <h2 class="contact__title">
        {{ t("home.contact.title") }}
        <span class="contact__title-accent">{{ t("home.contact.titleAccent") }}</span>
      </h2>
      <span class="contact__line" aria-hidden="true"></span>

      <i18n-t keypath="home.contact.text" tag="p" class="contact__text" scope="global">
        <template #company><strong>Cocoricoders</strong></template>
        <template #designer><strong>{{ t("home.contact.designer") }}</strong></template>
      </i18n-t>

      <ul class="contact__links">
        <li v-for="link in CONTACT_LINKS" :key="link.key">
          <ContactLink
            :icon="link.icon"
            :title="link.title"
            :caption="link.captionKey ? t(link.captionKey) : link.caption ?? ''"
            :href="link.url"
          />
        </li>
        <li>
          <ContactLink
            icon="download"
            caption="PDF"
            :title="t('home.downloadCv')"
            @click="emit('download-cv')"
          />
        </li>
      </ul>
    </div>

    <ContactForm class="contact__form" />
  </section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { CONTACT_LINKS } from "../../_lib/contact-links";
import ContactForm from "./ContactForm.vue";
import ContactLink from "./ContactLink.vue";

const emit = defineEmits<{ (e: "download-cv"): void }>();

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.contact {
  display: flex;
  flex-direction: column;
  gap: 3rem;
  padding: clamp(4rem, 6.25vw, 7.5rem) var(--page-gutter);
  color: var(--color-text);
  background: var(--color-page);
  font-family: var(--font-sans);
  scroll-margin-top: var(--header-height);
}

.contact__intro {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.75rem;
  min-width: 0;
}

.contact__eyebrow {
  color: var(--color-accent-text);
  font-size: 1rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.contact__title {
  font-size: clamp(2.25rem, 1.5rem + 2.4vw, 3.75rem);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.02em;
}

.contact__title-accent {
  display: block;
  color: var(--color-accent-text);
}

.contact__line {
  width: 4rem;
  height: 3px;
  background: var(--color-primary);
  border-radius: 2px;
}

.contact__text {
  max-width: 38.75rem;
  color: var(--color-text-muted);
  font-size: clamp(1.0625rem, 0.95rem + 0.4vw, 1.25rem);
  line-height: 1.6;

  strong {
    color: var(--color-text);
    font-weight: 500;
  }
}

.contact__links {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 20rem));
  gap: 0.5rem 1.5rem;
  width: 100%;
  max-width: 42.5rem;
  padding-top: 0.5rem;
  list-style: none;
}

// Makieta: tekst po lewej, formularz 760 px po prawej, wyśrodkowane w pionie.
@media (min-width: 1200px) {
  .contact {
    flex-direction: row;
    align-items: center;
    gap: clamp(3rem, 5vw, 6rem);
  }

  .contact__intro {
    flex: 1;
  }

  .contact__form {
    flex: 0 0 min(47.5rem, 50%);
    min-width: 0;
  }
}
</style>
