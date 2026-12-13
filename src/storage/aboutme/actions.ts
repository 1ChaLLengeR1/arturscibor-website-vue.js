import type { ActionTree } from "vuex";
import { getAboutMeCardCollection } from "../../api/admin/aboutme/get";
import {
  attachAboutMeImage,
  createAboutMeCard,
  deleteAboutMeCard,
  detachAboutMeImage,
  updateAboutMe,
  updateAboutMeCard,
} from "../../api/admin/aboutme/post";
import { getAboutMe } from "../../api/aboutme/get";
import type {
  AboutMeCardCreatePayload,
  AboutMeCardData,
  AboutMeCardUpdatePayload,
  AboutMeResponseData,
  AboutMeUpdatePayload,
} from "../../api/aboutme/types";
import { uploadFileHandshake } from "../common/fileUpload";
import { notifyError, notifySuccess } from "../common/notify";
import type { RootState } from "../common/types";
import type { AboutMeState } from "./state";

const actions: ActionTree<AboutMeState, RootState> = {
  async apiGetAboutMe({ commit }, lang?: string) {
    const result = await getAboutMe(lang);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    commit("setLang", lang ?? null);
    commit("setAboutMe", result.data);
  },

  /**
   * Dane „O mnie" w podanych językach (API zwraca tłumaczone pola tylko w jednym naraz).
   * Nie zmienia store'u. `null`, gdy któregoś języka nie udało się pobrać.
   */
  async apiGetAboutMeTranslations(
    { commit },
    langs: string[]
  ): Promise<Record<string, AboutMeResponseData | null> | null> {
    const results = await Promise.all(langs.map((lang) => getAboutMe(lang)));
    const translations: Record<string, AboutMeResponseData | null> = {};
    for (const [index, result] of results.entries()) {
      if (result.status === "ERROR") {
        notifyError(commit, result.data);
        return null;
      }
      translations[langs[index]] = result.data ?? null;
    }
    return translations;
  },

  /**
   * Zapisuje dane „O mnie" — po jednym zapytaniu na język treści (backend aktualizuje
   * tłumaczenie wskazane przez `language_code`). Zwraca true, gdy zapisały się wszystkie.
   */
  async apiSaveAboutMe(
    { commit, dispatch, state },
    payloads: AboutMeUpdatePayload[]
  ): Promise<boolean> {
    for (const payload of payloads) {
      const result = await updateAboutMe(payload);
      if (result.status === "ERROR") {
        notifyError(commit, result.data);
        return false;
      }
    }
    notifySuccess(commit, "notify.success.saved");
    await dispatch("apiGetAboutMe", state.lang ?? undefined);
    return true;
  },

  /**
   * Wgrywa zdjęcia po kolei (handshake uploadu + dopięcie) i odświeża dane. Zatrzymuje się
   * na pierwszym błędzie — zwraca true, gdy weszły wszystkie.
   */
  async apiUploadAboutMeImages({ commit, dispatch, state }, files: File[]): Promise<boolean> {
    let uploaded = 0;
    for (const file of files) {
      const fileId = await uploadFileHandshake(commit, file, {
        directory: "aboutme",
        file_type: "photo",
      });
      if (!fileId) break;
      const result = await attachAboutMeImage({ file_id: fileId });
      if (result.status === "ERROR") {
        notifyError(commit, result.data);
        break;
      }
      uploaded += 1;
    }
    if (uploaded === 1) notifySuccess(commit, "notify.success.photoAdded");
    if (uploaded > 1) notifySuccess(commit, "notify.success.photosAdded", { count: uploaded });
    if (uploaded > 0) await dispatch("apiGetAboutMe", state.lang ?? undefined);
    return uploaded === files.length;
  },

  async apiDetachAboutMeImage({ commit, dispatch, state }, fileId: string): Promise<boolean> {
    const result = await detachAboutMeImage(fileId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.photoDeleted");
    await dispatch("apiGetAboutMe", state.lang ?? undefined);
    return true;
  },

  async apiGetAboutMeCards({ commit }, lang?: string) {
    const result = await getAboutMeCardCollection(lang);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    commit("setCardsLang", lang ?? null);
    commit("setCards", result.data ?? []);
  },

  /** Karty w podanych językach, bez zmiany store'u. `null`, gdy któregoś nie udało się pobrać. */
  async apiGetAboutMeCardTranslations(
    { commit },
    langs: string[]
  ): Promise<Record<string, AboutMeCardData[]> | null> {
    const results = await Promise.all(langs.map((lang) => getAboutMeCardCollection(lang)));
    const translations: Record<string, AboutMeCardData[]> = {};
    for (const [index, result] of results.entries()) {
      if (result.status === "ERROR") {
        notifyError(commit, result.data);
        return null;
      }
      translations[langs[index]] = result.data ?? [];
    }
    return translations;
  },

  async apiCreateAboutMeCard(
    { commit, dispatch },
    payload: AboutMeCardCreatePayload
  ): Promise<boolean> {
    const result = await createAboutMeCard(payload);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.cardAdded");
    await dispatch("refreshCards");
    return true;
  },

  /** Zapisuje kartę — po jednym zapytaniu na język treści. True, gdy zapisały się wszystkie. */
  async apiUpdateAboutMeCard(
    { commit, dispatch },
    { cardId, payloads }: { cardId: string; payloads: AboutMeCardUpdatePayload[] }
  ): Promise<boolean> {
    for (const payload of payloads) {
      const result = await updateAboutMeCard(cardId, payload);
      if (result.status === "ERROR") {
        notifyError(commit, result.data);
        return false;
      }
    }
    notifySuccess(commit, "notify.success.saved");
    await dispatch("refreshCards");
    return true;
  },

  async apiDeleteAboutMeCard({ commit, dispatch }, cardId: string): Promise<boolean> {
    const result = await deleteAboutMeCard(cardId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.cardDeleted");
    await dispatch("refreshCards");
    return true;
  },

  /** Po zmianie kart: lista panelu i dane strony publicznej, każde w swoim ostatnim języku. */
  async refreshCards({ dispatch, state }) {
    await Promise.all([
      dispatch("apiGetAboutMeCards", state.cardsLang ?? undefined),
      state.data ? dispatch("apiGetAboutMe", state.lang ?? undefined) : Promise.resolve(),
    ]);
  },
};

export default actions;
