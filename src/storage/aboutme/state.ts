import type { AboutMeCardData, AboutMeResponseData } from "../../api/aboutme/types";

export interface AboutMeState {
  data: AboutMeResponseData | null;
  /** Karty w języku edytowanym w panelu (publiczne są w `data.cards`). */
  cards: AboutMeCardData[];
  /** Język ostatniego pobrania — po zapisie dane odświeżają się w tym samym. */
  lang: string | null;
  cardsLang: string | null;
}

export function state(): AboutMeState {
  return {
    data: null,
    cards: [],
    lang: null,
    cardsLang: null,
  };
}
