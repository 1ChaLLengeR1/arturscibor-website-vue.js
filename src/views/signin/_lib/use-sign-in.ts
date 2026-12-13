import { ADMIN_HOME_ROUTE } from "@/components/shared/admin-shell/admin-nav";
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useStore } from "vuex";
import { demo_login, demo_password } from "@/app";
import { login as apiLogin } from "@/api/auth/post";
import { notifyError, notifyGuestReadOnly } from "@/storage/common/notify";

/** Stan i akcje formularza logowania — wspólne dla logowania danymi i wejścia jako gość. */
export function useSignIn() {
  const store = useStore();
  const router = useRouter();

  const login = ref("");
  const password = ref("");
  const pending = ref(false);

  const canSubmit = computed(
    () => !pending.value && login.value.trim() !== "" && password.value !== ""
  );

  async function authenticate(credentials: { login: string; password: string }): Promise<void> {
    if (pending.value) return;
    pending.value = true;
    const result = await apiLogin(credentials);
    pending.value = false;

    if (result.status === "ERROR" || !result.data) {
      // Backend zgłasza złe dane logowania jako „NotFound" — ogólne „nie znaleziono" by tu myliło.
      const failed = result.status === "ERROR" ? result.data : null;
      if (!failed) notifyError(store.commit, "notify.errors.loginFailed");
      else if (failed.key_type_error === "NotFound") notifyError(store.commit, "notify.errors.loginInvalid");
      else notifyError(store.commit, failed);
      return;
    }

    store.commit("util/navigationAdmin", false);
    store.commit("auth/loadTokens", result.data);
    if (store.getters["auth/isGuest"]) {
      notifyGuestReadOnly(store.commit);
    }
    router.push({ name: ADMIN_HOME_ROUTE });
  }

  function signIn(): Promise<void> {
    if (!canSubmit.value) return Promise.resolve();
    return authenticate({ login: login.value.trim(), password: password.value });
  }

  function signInAsGuest(): Promise<void> {
    return authenticate({ login: demo_login, password: demo_password });
  }

  return { login, password, pending, canSubmit, signIn, signInAsGuest };
}
