import { computed, reactive, ref } from "vue";
import { useStore } from "vuex";
import type { ContactCreatePayload } from "@/api/contact/types";

/** Formularz kontaktowy: stan pól, wysyłka i czyszczenie po udanym zapisie. */
export function useContactForm() {
  const store = useStore();

  const form = reactive({ name: "", email: "", subject: "", phone: "", description: "" });
  const pending = ref(false);

  const canSend = computed(
    () =>
      !pending.value &&
      form.name.trim() !== "" &&
      form.email.trim() !== "" &&
      form.description.trim() !== ""
  );

  async function send(): Promise<void> {
    if (!canSend.value) return;

    const payload: ContactCreatePayload = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim() || null,
      phone: form.phone.trim() || null,
      description: form.description.trim(),
    };

    pending.value = true;
    const sent: boolean = await store.dispatch("contact/apiCreateContact", payload);
    pending.value = false;

    // Po błędzie treść zostaje w polach — użytkownik nie musi pisać od nowa.
    if (sent) Object.assign(form, { name: "", email: "", subject: "", phone: "", description: "" });
  }

  return { form, pending, send };
}
