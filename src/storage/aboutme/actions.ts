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
  AboutMeCardUpdatePayload,
  AboutMeImageAttachPayload,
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
      notifyError(commit, result.data.message);
      return;
    }
    commit("setLang", lang ?? null);
    commit("setAboutMe", result.data);
  },

  async apiUpdateAboutMe({ commit }, payload: AboutMeUpdatePayload) {
    const result = await updateAboutMe(payload);
    if (result.status === "ERROR") {
      notifyError(commit, result.data.message);
      return;
    }
    notifySuccess(commit, "Zapisano zmiany.");
    commit("setAboutMe", result.data);
  },

  async apiAttachAboutMeImage({ commit }, payload: AboutMeImageAttachPayload) {
    const result = await attachAboutMeImage(payload);
    if (result.status === "ERROR") {
      notifyError(commit, result.data.message);
      return;
    }
    notifySuccess(commit, "Dodano zdjęcie.");
    commit("setAboutMe", result.data);
  },

  async apiDetachAboutMeImage({ commit }, fileId: string) {
    const result = await detachAboutMeImage(fileId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data.message);
      return;
    }
    notifySuccess(commit, "Usunięto zdjęcie.");
    commit("setAboutMe", result.data);
  },

  /** Handshake uploadu (init -> upload -> confirm) + dopięcie do AboutMe. */
  async apiUploadAboutMeImage({ commit }, file: File) {
    const fileId = await uploadFileHandshake(commit, file, {
      directory: "aboutme",
      file_type: "photo",
    });
    if (!fileId) return;

    const attachResult = await attachAboutMeImage({ file_id: fileId });
    if (attachResult.status === "ERROR") {
      notifyError(commit, attachResult.data.message);
      return;
    }

    notifySuccess(commit, "Dodano zdjęcie.");
    commit("setAboutMe", attachResult.data);
  },

  async apiGetAboutMeCards({ commit }, lang?: string) {
    const result = await getAboutMeCardCollection(lang);
    if (result.status === "ERROR") {
      notifyError(commit, result.data.message);
      return;
    }
    commit("setCardsLang", lang ?? null);
    commit("setCards", result.data ?? []);
  },

  async apiCreateAboutMeCard({ commit, dispatch }, payload: AboutMeCardCreatePayload) {
    const result = await createAboutMeCard(payload);
    if (result.status === "ERROR") {
      notifyError(commit, result.data.message);
      return;
    }
    notifySuccess(commit, "Dodano kartę.");
    await dispatch("refreshCards");
  },

  async apiUpdateAboutMeCard(
    { commit, dispatch },
    { cardId, payload }: { cardId: string; payload: AboutMeCardUpdatePayload }
  ) {
    const result = await updateAboutMeCard(cardId, payload);
    if (result.status === "ERROR") {
      notifyError(commit, result.data.message);
      return;
    }
    notifySuccess(commit, "Zapisano zmiany.");
    await dispatch("refreshCards");
  },

  async apiDeleteAboutMeCard({ commit, dispatch }, cardId: string) {
    const result = await deleteAboutMeCard(cardId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data.message);
      return;
    }
    notifySuccess(commit, "Usunięto kartę.");
    await dispatch("refreshCards");
  },

  /**
   * Nowa kolejność kart: każda karta, której pozycja się zmieniła, dostaje `sort_order`
   * równy indeksowi na liście. Backend nie ma osobnego endpointu kolejności kart.
   */
  async apiReorderAboutMeCards({ commit, dispatch, state }, cardIds: string[]) {
    const current = new Map(state.cards.map((card) => [card.id, card.sort_order]));
    const changed = cardIds
      .map((cardId, index) => ({ cardId, index }))
      .filter(({ cardId, index }) => current.get(cardId) !== index);
    if (changed.length === 0) return;

    const results = await Promise.all(
      changed.map(({ cardId, index }) => updateAboutMeCard(cardId, { sort_order: index }))
    );
    const failed = results.find((result) => result.status === "ERROR");
    if (failed && failed.status === "ERROR") {
      notifyError(commit, failed.data.message);
    } else {
      notifySuccess(commit, "Zapisano kolejność.");
    }
    await dispatch("refreshCards");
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
