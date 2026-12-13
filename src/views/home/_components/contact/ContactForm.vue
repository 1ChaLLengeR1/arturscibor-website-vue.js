<template>
  <form class="form" @submit.prevent="send">
    <h3 class="form__title">{{ t("home.contact.form.title") }}</h3>

    <div class="form__row">
      <FormField
        id="contact-name"
        v-model="form.name"
        required
        name="name"
        autocomplete="name"
        :maxlength="255"
        :label="t('home.contact.form.name')"
        :placeholder="t('home.contact.form.namePlaceholder')"
        :disabled="pending"
      />
      <FormField
        id="contact-email"
        v-model="form.email"
        required
        type="email"
        name="email"
        autocomplete="email"
        :maxlength="255"
        :label="t('home.contact.form.email')"
        placeholder="jan@example.com"
        :disabled="pending"
      />
    </div>
    <div class="form__row">
      <FormField
        id="contact-subject"
        v-model="form.subject"
        name="subject"
        :maxlength="255"
        :label="t('home.contact.form.subject')"
        :placeholder="t('home.contact.form.subjectPlaceholder')"
        :disabled="pending"
      />
      <FormField
        id="contact-phone"
        v-model="form.phone"
        type="tel"
        name="phone"
        autocomplete="tel"
        :maxlength="50"
        :label="t('home.contact.form.phone')"
        placeholder="+48 000 000 000"
        :disabled="pending"
      />
    </div>
    <FormField
      id="contact-message"
      v-model="form.description"
      required
      multiline
      name="message"
      :label="t('home.contact.form.message')"
      :placeholder="t('home.contact.form.messagePlaceholder')"
      :disabled="pending"
    />

    <div class="form__actions">
      <AppButton type="submit" icon="send" :disabled="pending">
        {{ t("home.contact.form.send") }}
      </AppButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import AppButton from "@/components/ui/app-button/AppButton.vue";
import FormField from "@/components/ui/form-field/FormField.vue";
import { useContactForm } from "../../_lib/use-contact-form";

const { t } = useI18n();
// Wymagane pola pilnuje przeglądarka (`required`, `type="email"`), backend waliduje ponownie.
const { form, pending, send } = useContactForm();
</script>

<style lang="scss" scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: clamp(1.5rem, 4vw, 2.5rem);
  background: var(--color-raised);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  box-shadow: var(--shadow-form);
}

.form__title {
  font-size: 1.625rem;
  font-weight: 700;
  line-height: 1.2;
}

.form__row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 1.25rem;
}

.form__actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 0.25rem;
}

@media (max-width: 599px) {
  .form__actions :deep(.button) {
    width: 100%;
  }
}
</style>
