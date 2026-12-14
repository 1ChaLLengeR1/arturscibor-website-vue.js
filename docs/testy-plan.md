# Plan testów frontendu

Status: **plan do omówienia — zainstalowany jest tylko Playwright, żadnych testów ani konfiguracji jeszcze nie ma**. Stan na 2026-12-13, branch `e2e-tests-and-check-all-system`.

## Podsumowanie

| Poziom | Narzędzie | Co sprawdza | Backend | Gdzie działa |
|---|---|---|---|---|
| Jednostkowe | Vitest | czyste funkcje: `utils/`, `_lib/`, mutacje i gettery Vuex, spójność kluczy i18n | nie | lokalnie i w CI, sekundy |
| E2E | Playwright (Chromium) | całe ścieżki w przeglądarce: strona publiczna, logowanie, panel, wgrywanie plików | tak — kontener backendu + PostgreSQL | lokalnie i w CI, minuty |

Testy e2e **nigdy nie chodzą na produkcyjnym API** — patrz [Bezpieczniki](#bezpieczniki).

## Co zostało sprawdzone

Próba na jednorazowych kontenerach (2026-12-13, backend z commita `a6a0ddf`), po której wszystko zostało usunięte:

| Krok | Wynik |
|---|---|
| Oba repozytoria (`arturscibor-website-vue.js`, `arturscibor-server-FastAPI`) są publiczne na GitHubie | tak — CI pobierze backend bez żadnego sekretu |
| Obraz backendu z `infra/dockerfiles/production.dockerfile`, zbudowany z czystego eksportu repo | buduje się |
| `alembic upgrade head` na pustej bazie `postgres:16-alpine` | przechodzi, 6 rewizji, 14 tabel |
| Logowanie kontem zasianym do testów (`POST /api/v1/auth/login`) | 200, zwraca tokeny |
| Wgranie pliku: `init` → `upload` → `confirm` | 200, plik ląduje w `/app/static/files/tools/` w kontenerze |
| Zapis kontem `guest` | 403 |
| CORS dla frontendu na innym porcie (`ARTURSCIBOR_BACKEND_FRONTEND_URL=http://localhost:4173`) | nagłówek zwracany; obcy origin odrzucony |

Wniosek: **da się** — backend wstaje od zera w kontenerze bez dostępu do czegokolwiek z produkcji.

Rzeczy, które wyszły przy próbie i trzeba je uwzględnić:

1. **Po samych migracjach tabela `about_me` jest pusta** (`curriculum_vitae` ma oba wiersze, `users` jest puste). Wiersz `about_me` i konta trzeba dosiać — na backendzie robi to `update_database.sh`, ale ten skrypt wymaga pliku `env/<nazwa>.env` i `psql` na hoście, więc w kontenerze się nie przyda.
2. **Backend nie ma `.dockerignore`.** Budowanie obrazu z katalogu roboczego wciąga do niego `.venv` i `env/local.env`. W CI nie ma to znaczenia (świeży checkout), lokalnie tak — stąd budowanie z adresu repozytorium albo dodanie `.dockerignore` na backendzie.
3. **Adres backendu jest wpisany na stałe** w `src/app.ts` (`https://server.arturscibor.pl`). Bez zmiany frontend uruchomiony do testów rozmawiałby z produkcją.
4. Port `5432` na tej maszynie zajmuje natywny PostgreSQL, więc baza testowa nie wystawia portu na hosta.

## Środowisko e2e

Jeden plik `infra/compose/e2e.docker-compose.yaml`, ten sam lokalnie i w CI:

```
postgres:16-alpine          bez portu na hoście, bez wolumenu
backend                     obraz budowany z repo backendu, port 127.0.0.1:8010 -> 8000
```

Frontend nie idzie do kontenera — Playwright sam uruchamia `vite` (opcja `webServer`) na porcie `4173`. Port `5173` zostaje wolny dla zwykłego `make dev`.

### Skąd backend

| Wariant | Jak | Plusy | Minusy |
|---|---|---|---|
| **A. Budowanie z repozytorium** (rekomendowany) | `build.context: https://github.com/<konto>/arturscibor-server-FastAPI.git#main` w compose | zero sekretów; zawsze aktualny `main`; da się wskazać inny branch albo lokalny katalog | pierwsze budowanie ok. 1–2 min (w CI do skrócenia cache’em warstw) |
| B. Obraz z Docker Hub | `image: <konto>/<repo>:latest` | szybszy start | jeśli obraz jest prywatny, potrzebne logowanie (sekrety `DOCKER_*` już są w tym repo); `latest` to stan po ostatnim wdrożeniu, nie da się przetestować backendu przed wdrożeniem |

Źródło w wariancie A ustawia zmienna, żeby lokalnie testować też niewypchnięte zmiany backendu:

```
BACKEND_CONTEXT=../arturscibor-server-FastAPI make e2e_up     # lokalny katalog
BACKEND_REF=jakis-branch make e2e_up                           # inny branch z GitHuba
```

### Baza i dane startowe

Kolejność po starcie kontenerów (skrypt `infra/scripts/e2e/up.sh`):

1. czekanie na `pg_isready`,
2. `docker compose exec backend uv run alembic upgrade head`,
3. zasianie: wiersz `about_me`, konto `e2e-admin` (rola `admin`) i `guest` / `guest` (rola `guest`) — hasła haszowane funkcją backendu `hash_password`, wywołaną w kontenerze,
4. czekanie, aż `GET /docs` odpowie.

Hasła kont testowych są jawne i żyją tylko w tej bazie; z produkcyjnym kontem nie mają nic wspólnego. Sekrety JWT to dowolne stałe, różne dla tokena dostępu i odświeżania.

Reszta treści (narzędzia, projekty, firmy, karty) **nie jest siana SQL-em** — tworzą ją same testy przez panel. Dzięki temu test sprawdza prawdziwą ścieżkę, a zmiana schematu na backendzie nie psuje seeda.

### Pliki

- Wgrane pliki trafiają do `/app/static/files` w kontenerze. Kontener e2e nie ma wolumenu, więc każde `e2e_down` kasuje je razem z bazą.
- Pliki do wgrywania leżą w `e2e/fixtures/` (małe PNG, PDF na CV, plik o niedozwolonym typie, plik za duży generowany w locie).
- W teście: `page.setInputFiles()` na polu ze strefy upuszczania, potem sprawdzenie miniatury i tego, że adres `/static/...` zwraca 200.

### Frontend wskazujący na lokalny backend

Propozycja bez `.env` (zgodnie z zasadą projektu) — stała zostaje w `src/app.ts`, a wybór robi tryb Vite:

```ts
export const url_backend: string =
  import.meta.env.MODE === "e2e" ? "http://localhost:8010" : "https://server.arturscibor.pl";
```

Playwright startuje `vite --mode e2e --port 4173`. Build produkcyjny ma tryb `production`, więc do obrazu produkcyjnego adres lokalny nigdy nie trafi. **Do decyzji** — to jedyna zmiana w kodzie aplikacji, której wymagają testy.

## Bezpieczniki

1. Wspólny fixture Playwrighta przechwytuje każde żądanie do `server.arturscibor.pl` i `arturscibor.pl`, przerywa je i oblewa test.
2. `globalSetup` sprawdza, że pod `http://localhost:8010` odpowiada backend z kontem `e2e-admin`; jeśli nie — testy w ogóle nie startują.
3. Formularz kontaktowy testowany wyłącznie na lokalnym backendzie; nic nie jest wysyłane na zewnątrz.

## Izolacja i kolejność

- `workers: 1` — testy panelu zapisują do jednej bazy; równoległość dawałaby losowe porażki.
- Każdy plik testów tworzy własne dane z unikalną nazwą i sprząta po sobie przez interfejs (usuwanie też jest wtedy przetestowane).
- Logowanie raz, w projekcie `setup`: stan sesji zapisany do `e2e/.auth/admin.json` i `guest.json` (katalog w `.gitignore`), pozostałe testy go wczytują.
- Pełny reset to `make e2e_down && make e2e_up`.

## Zakres e2e — propozycja

Kolejność i szczegóły ustalamy razem; lista jest punktem wyjścia.

| Obszar | Przypadki |
|---|---|
| Strona publiczna | ładuje się z pustą bazą; sekcje pokazują treść dodaną w panelu; przełączenie PL/EN pobiera treść ponownie; motyw jasny/ciemny zapamiętany po odświeżeniu; wąski ekran |
| Logowanie | błędne hasło → komunikat; poprawne → panel; wejście na trasę panelu bez sesji → przekierowanie na logowanie; wylogowanie |
| Gość | „Wejdź jako gość”; formularze zablokowane; brak zapisu |
| Panel — O mnie | zapis hero i treści w obu językach; zdjęcia: wgranie, odpięcie; karty: dodanie, edycja, usunięcie |
| Panel — Doświadczenie | firma z logo; stanowisko; edycja; usunięcie z potwierdzeniem |
| Panel — Narzędzia | dodanie z ikoną i poziomem; kategoria; usunięcie |
| Panel — Projekty | dodanie ze zdjęciami; podstrona projektu publicznie; usunięcie |
| Panel — CV | wgranie PDF dla PL i EN; pobranie ze strony publicznej |
| Panel — Pliki | lista, filtr, status podpięcia, usunięcie niepodpiętego |
| Kontakt | walidacja pól; wysłanie; wiadomość widoczna w panelu; gość widzi dane zamaskowane |
| 404 | nieznany adres |

## Testy jednostkowe

Vitest, pliki `*.test.ts` obok testowanego kodu. Bez przeglądarki i bez backendu.

Na start to, co jest czystą logiką:

- `src/utils/` — `work.ts` (`sortCompanies`, `sortPositions`), `content-language.ts` (`toMultiLang`), `about-cards.ts`, markdown (czy sanitizacja wycina skrypt), formatery,
- `src/views/**/_lib/` — mapowania i opcje,
- `src/storage/**/mutations.ts`, `getters.ts` oraz `storage/common/notify.ts` (mapowanie `key_type_error` → klucz i18n),
- zgodność kluczy `pl.json` i `en.json` oraz brak kluczy użytych w kodzie, a nieistniejących w plikach — dziś sprawdzane ręcznie.

Testy komponentów (`@vue/test-utils`) dopiero, jeśli e2e okażą się za wolne na jakąś kontrolkę z `components/ui/`.

Uwaga przy instalacji: projekt stoi na Vite 4, a nowsze wydania Vitest wymagają Vite 5+. Albo starsza linia Vitest, albo podniesienie Vite — do sprawdzenia przed instalacją.

## CI (GitHub Actions)

Nowe pliki, wzorem backendu (`run_test_local.yml` + `run_ci_test_local.yml`):

```
.github/workflows/tests_runner.yml     push na branch inny niż main, workflow_dispatch
.github/workflows/tests_ci.yml         workflow_call
```

Zadania w `tests_ci.yml`:

1. **check** — `npm ci`, `npx tsc --noEmit -p .`, `npx vite build`, testy jednostkowe.
2. **e2e** (po `check`) — `npm ci`, `npx playwright install --with-deps chromium`, `make e2e_up`, `npx playwright test`, `make e2e_down`; przy porażce raport HTML i ślady (`trace`) jako artefakt, do tego logi kontenera backendu.

**Do decyzji:** czy „Runner - Production" ma czekać na testy (`ci` z `needs: tests`). Bramka chroni produkcję przed zepsutym frontendem, ale wydłuża każde wdrożenie o kilka minut i blokuje je, gdy `main` backendu chwilowo nie pasuje do frontendu.

## Układ plików

```
e2e/
  fixtures/                 pliki do wgrywania
  support/                  wspólny fixture (blokada produkcji), pomocnicze funkcje logowania
  setup/auth.setup.ts       logowanie admina i gościa, zapis stanu sesji
  public/*.spec.ts
  admin/*.spec.ts
playwright.config.ts
infra/compose/e2e.docker-compose.yaml
infra/scripts/e2e/{up,down}.sh
```

Cele w `Makefile`: `e2e_up`, `e2e_down`, `e2e` (testy), `e2e_ui` (tryb interaktywny Playwrighta), `test_unit`.

## Otwarte decyzje

1. Backend w testach: budowanie z repozytorium (A) czy obraz z Docker Hub (B).
2. Tryb `e2e` w `src/app.ts` jako sposób wskazania lokalnego backendu.
3. Czy testy blokują wdrożenie na produkcję.
4. `.dockerignore` na backendzie (osobna, mała zmiana w tamtym repo).
5. Vitest: starsza linia czy podniesienie Vite.
6. Przeglądarki: sam Chromium czy także Firefox i WebKit (każda wydłuża przebieg).
