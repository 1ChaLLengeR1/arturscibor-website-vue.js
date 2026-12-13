# arturscibor.pl — frontend

Vue 3 + Vite: strona publiczna portfolio (PL/EN) i panel administracyjny. Frontend **nie ma własnej logiki domenowej** — dane i konta obsługuje REST API z repo `arturscibor-server-FastAPI` (`/api/v1/...`, JWT). Adres backendu: `src/app.ts`.

**Ten plik to wytyczne: architektura, zasady i nazewnictwo.** Opisy tego, co zbudowano, żyją w `docs/`.

## Trwa przebudowa pod nowy design

Makiety: Figma, plik „Portfolio". Przepisujemy widok po widoku na branchu `new-design-frontend`.

- **Nowy kod = architektura z tego pliku.** Stary kod (`src/components/Admin*`, `Header/`, `Home/`…, `src/views/*.vue`, `src/views/admin/`) zostaje tylko do czasu przepisania danego widoku — nie wzorować się na nim i nie rozbudowywać go.
- **Vuetify wychodzi z projektu.** W nowym kodzie zero komponentów `v-*` i zero ikon `mdi-*` — własne komponenty i ikony z Figmy. Pakiet usuwamy z `package.json` na samym końcu, gdy nie zostanie żadne użycie.
- Po przepisaniu widoku stary plik usuwamy w tym samym commicie (router wskazuje na nowy).

## Stack

| Obszar | Wybór | Uwagi |
| --- | --- | --- |
| Framework | Vue 3 (`<script setup lang="ts">`), Vite | alias `@/*` → `src/*` |
| Język | TypeScript, `strict` | `npx tsc --noEmit -p .` sprawdza `.ts` (nie `.vue`) |
| Style | SCSS `scoped` w komponencie + zmienne CSS | bez Tailwinda, bez bibliotek UI |
| Stan | Vuex 4, moduły w `src/storage/` | nie Pinia |
| Routing | vue-router 4 | `src/router/index.js` |
| i18n | vue-i18n 9 (`legacy: false`) | `src/utils/locales/pl.json`, `en.json` |
| Pakiety | npm | `make dev`, `make build` |

## Struktura katalogów

```
src/
  views/
    <trasa>/                 # katalog = podstrona (kebab-case, po angielsku)
      page.vue               # cienki szkielet strony: układ + import komponentów
      _components/           # komponenty TYLKO tej podstrony
        <nazwa>/             # katalog per komponent (kebab-case)
          <Nazwa>.vue        # komponent główny + ewentualne podkomponenty obok
      _lib/                  # logika tej podstrony: composables (use-*.ts), stałe, mapowania
  components/
    ui/<nazwa>/              # kontrolki bez logiki domenowej (przycisk, pole…) — nie importują z api/ ani storage/
    shared/<nazwa>/          # elementy marki/domeny używane w 2+ trasach (nagłówek, stopka, przełączniki…)
    util/                    # stare komponenty globalne (powiadomienie, spinner…) — docelowo do ui/ i shared/
  api/                       # JEDYNE miejsce rozmawiające z backendem
    common/                  # fetch.ts (GET), post.ts (zapis), types.ts (koperta odpowiedzi)
    <sekcja>/                # get.ts, post.ts, types.ts — endpointy publiczne
    admin/<sekcja>/          # get.ts, post.ts — endpointy panelu (typy w <sekcja>/types.ts)
  storage/<moduł>/           # moduł Vuex: index, state, getters, mutations, actions
    common/                  # notify.ts, fileUpload.ts, types.ts
  styles/                    # tokens.scss (zmienne designu)
  assets/icons/              # ikony SVG pobrane z Figmy
  utils/                     # i18n, theme, markdown, formatery
  router/
  app.ts                     # stałe aplikacji (adres backendu) — bez .env
```

### Gdzie co ląduje

1. **Komponent jednej podstrony** → `views/<trasa>/_components/`. Do `src/components/` dopiero, gdy potrzebują go 2+ trasy. Skasowanie katalogu trasy usuwa cały jej kod.
2. **`page.vue` jest cienki** — układ strony i składanie komponentów; logika w `_lib/`, markup w `_components/`.
3. **Kontrolka bez logiki domenowej** → `components/ui/`. **Element marki/domeny** współdzielony między trasami → `components/shared/`.
4. Foldery z podkreślnikiem (`_components`, `_lib`) to wszystko, co nie jest trasą.
5. Wzór do naśladowania: `src/views/signin/`.

## Nazewnictwo

- Katalogi i pliki `.ts`: `kebab-case`; composables `use-*.ts`. Komponenty `.vue`: `PascalCase` (wyjątek: `page.vue`).
- Kod: `camelCase`; typy i komponenty `PascalCase`; stałe modułu `SCREAMING_SNAKE_CASE`.
- `snake_case` tylko na granicy z backendem (pola payloadów i odpowiedzi w `api/**/types.ts`).
- Kod i nazwy katalogów po angielsku. Komentarze, dokumentacja i commity po polsku.
- Klasy CSS: BEM w obrębie komponentu (`.card`, `.card__title`, `.card__button--primary`).

## Komponenty

- `<script setup lang="ts">`, propsy przez `defineProps<{…}>()`, zdarzenia przez `defineEmits<{ (e: "nazwa", wartość: Typ): void }>()`. Projekt stoi na Vue 3.2 — skrócony zapis `{ nazwa: [wartość: Typ] }` nie kompiluje się tu do opcji `emits` (zdarzenie nie jest zadeklarowane, a nasłuch spada na element główny jako natywny).
- Wąskie propsy — tylko to, czego komponent potrzebuje do renderu. Komponent z `_components/` nie sięga sam po dane innej podstrony.
- Semantyczny HTML i dostępność: `<button>` dla akcji, `<a>`/`<router-link>` dla nawigacji, `label` powiązany z polem, widoczny `:focus-visible`, `aria-*` tam, gdzie sam markup nie wystarcza.
- Responsywność w komponencie (media queries / `clamp()`), bez nasłuchiwania `resize` w JS do przełączania układu.
- **Najpierw `components/ui/`.** Przycisk, chip, ikona, link-akcja, pole formularza, lista wyboru, kropki poziomu, galeria zdjęć, treść z markdownu, karta panelu, okno modalne, strefa upuszczania plików, podgląd pliku, wiersz wgranego pliku, przełącznik segmentowy, przełącznik tak/nie, pole tagów, tabela panelu i kafel logo mają już wspólne komponenty (`app-button`, `icon-button`, `text-button`, `app-chip`, `app-icon`, `form-field`, `level-dots`, `photo-gallery`, `markdown-content`, `app-card`, `app-dialog`, `file-dropzone`, `file-preview`, `file-row`, `segmented-control`, `toggle-switch`, `tag-input`, `data-table`, `logo-tile`). Nie stylować własnego `<button>` ani pigułki w komponencie podstrony — brakujący wariant dopisać do komponentu wspólnego. Własny markup zostaje tylko dla kontrolek jednorazowych (zakładki, przełącznik motywu).
- Dopóki Vuetify jest w projekcie, jego globalne klasy (`text-button`, `text-h1`, `d-flex`…) kolidują z naszymi — nazwy klas sprawdzać pod tym kątem.

## Style i motywy

- Kolory wyłącznie z tokenów w `src/styles/tokens.scss` (`--color-page`, `--color-text`, `--color-primary`…) — nazwy 1:1 ze zmiennymi w Figmie. Bez kolorów wpisanych na stałe w komponentach.
- Motyw ustawia atrybut `data-theme` (`light` / `dark`) na `<html>` — `src/utils/theme.ts`; preferencja `light` / `dark` / `auto` w `localStorage`.
- Stare zmienne (`--bg-color`, `--main-color`…) są tylko dla nieprzepisanych widoków.
- Font: Roboto (paczka `roboto-fontface`, hostowany lokalnie), przez `var(--font-sans)`.
- Ikony z Figmy: plik SVG w `assets/icons/`, używany jako maska CSS (`mask: url(...)`) z kolorem z tokenu — dzięki temu jedna ikona działa w obu motywach. Nie przerysowywać ikon ręcznie.

## API i stan

- Komponenty **nie wołają `fetch`** — wywołania są w `src/api/`, a komponent używa akcji Vuex albo composable z `_lib/`.
- Funkcje API zwracają `ApiResult` (`status: "SUCCESS" | "ERROR"`) i nie rzucają wyjątków — zawsze sprawdzić `status`.
- Typy w `api/**/types.ts` odwzorowują schematy backendu; źródłem prawdy jest `docs/rest_api_docs.json` (eksport Swaggera). Zmiana na backendzie = odświeżenie tego pliku i typów.
- Akcje Vuex: prefiks `api*`, błąd przez `notifyError(commit, result.data)`, sukces przez `notifySuccess(commit, "notify.success.<klucz>")` (`storage/common/notify.ts`). Komunikaty są tłumaczone: sukces to klucz i18n, błąd z API jest mapowany po `key_type_error` na `notify.errors.<klucz>` (nieznany klucz pokazuje opis z backendu) — bez tekstów wpisanych w akcjach.
- Role: `admin` i `guest`. Gość (konto demo) widzi panel tylko do podglądu — warstwa API nie wysyła jego zapisów i zwraca komunikat trybu podglądu; prawdziwym zabezpieczeniem jest backend (403).

## i18n

- Każdy tekst widoczny dla użytkownika przez `t("…")`, klucze w obu plikach (`pl.json`, `en.json`), pogrupowane per podstrona / komponent współdzielony.
- Treści z backendu są tłumaczone po stronie API (`?lang=`) — po zmianie języka trzeba je pobrać ponownie.

## Zanim skończysz zmianę

- `npx tsc --noEmit -p .` — jedyny dopuszczalny błąd to stary `src/main.ts: Cannot find module './App.vue'`.
- `npx vite build` przechodzi.
- Widok obejrzany w przeglądarce w obu motywach i na wąskim ekranie, porównany z makietą.

## Git

- Commity po polsku, bez dopisków o AI i bez `Co-Authored-By`.
- Commit i push tylko na prośbę.
