# Poprawki backendu pod nowy design

Status: **propozycja do nowego designu (Figma, plik „Portfolio”) — nic jeszcze nie wdrożone**.

Lista zmian w API, których wymaga nowy, jednostronicowy design. Stan na 2026-12-09: zaprojektowane są header, hero, Doświadczenie, Projekty (z podstroną projektu), Narzędzia, O mnie i Kontakt. Sekcja „Pasje” nie jest jeszcze zaprojektowana — patrz [Otwarte](#otwarte).

## Podsumowanie

| Domena | Endpointy | Zmiana | Priorytet |
|---|---|---|---|
| `aboutme` | `GET /api/v1/aboutme`, `PUT /api/v1/admin/aboutme/update` | nowe pola `headline`, `short_description`, `cards` | **wymagane** |
| `projects` | `GET /api/v1/projects/collection`, `GET /api/v1/projects/{project_id}`, `POST /api/v1/admin/projects/create`, `PUT /api/v1/admin/projects/{project_id}/update` | nowe pole `project_type` | wymagane, jeśli etykieta typu projektu zostaje w karcie |
| `work` | `GET /api/v1/work/collection` | brak zmian w schemacie; zmiana **treści** `body_markdown` | tylko treść |
| `tools` | `GET /api/v1/tools/collection`, `POST /api/v1/admin/tools/create`, `PUT /api/v1/admin/tools/{tool_id}/update` | nowe pole `category` | **wymagane** |
| `cv`, `contact`, `file`, `auth` | — | brak zmian | — |

## 1. `aboutme` — hero

Hero pokazuje dziś z API tylko `job_title` (etykieta nad nagłówkiem) i zdjęcie (`images[0]`). Nagłówek i krótki opis są w makiecie wpisane ręcznie, bo `body_markdown` jest za długi na hero.

### Nowe pola w `AboutMeResponseData`

| Pole | Typ | Tłumaczone | Opis |
|---|---|---|---|
| `headline` | `string \| null` | tak | Nagłówek hero. Linie rozdzielone `\n`, słowo wyróżnione kolorem oznaczone `**…**`. |
| `short_description` | `string \| null` | tak | 2–3 zdania pod nagłówkiem, zwykły tekst (bez markdownu). |

Przykład:

```json
{
  "job_title": "Backend / DevOps Developer",
  "headline": "Buduję **software.**\nWdrażam **infrastrukturę.**\nTrenuję **Ironmana.**",
  "short_description": "Jestem Artur Ścibor, backend developer z ponad 2,5-letnim doświadczeniem w Pythonie. Buduję skalowalne REST API w Django i FastAPI, a infrastrukturę wdrażam z Dockerem, Ansible i CI/CD."
}
```

### Zmiany w endpointach

- `GET /api/v1/aboutme?lang=` — zwraca oba pola w wybranym języku.
- `PUT /api/v1/admin/aboutme/update` — `AboutMeUpdatePayload` przyjmuje `headline?` i `short_description?` (per `language_code`, jak `body_markdown`).

### Sekcja „O mnie” — karty w sześciokątach

Sekcja nie pokazuje już `body_markdown`. Zamiast długiego tekstu są cztery karty w kształcie sześciokąta: ikona, tytuł, podtytuł wersalikami i krótki opis.

Nowe pole w `AboutMeResponseData`:

| Pole | Typ | Tłumaczone | Opis |
|---|---|---|---|
| `cards` | `AboutMeCard[]` | tak (`title`, `subtitle`, `description`) | Karty sekcji „O mnie”, w kolejności `sort_order`. |

```ts
interface AboutMeCard {
  id: string;
  icon: string;          // klucz ikony po stronie frontendu, np. "server", "cloud", "layers", "book"
  title: string;         // do ok. 25 znaków
  subtitle: string;      // do ok. 25 znaków, wyświetlany wersalikami
  description: string;   // do ok. 110 znaków — sześciokąt nie mieści więcej
  sort_order: number;
}
```

Przykład (treść z makiety):

```json
{
  "icon": "server",
  "title": "Backend w Pythonie",
  "subtitle": "Główna specjalizacja",
  "description": "Od ponad 2,5 roku projektuję i utrzymuję REST API w Django, DRF i FastAPI.",
  "sort_order": 0
}
```

Zmiany w endpointach:

- `GET /api/v1/aboutme?lang=` — zwraca `cards`.
- Admin: albo `cards` w `PUT /api/v1/admin/aboutme/update`, albo osobne endpointy CRUD (`POST` / `PUT` / `DELETE /api/v1/admin/aboutme/cards…`) — do wyboru po stronie backendu.
- Walidacja długości `description` po stronie backendu (limit znaków), bo dłuższy tekst wyjdzie poza kształt.

`body_markdown` przestaje być używany na stronie publicznej. Do decyzji: usunąć pole czy zostawić (np. pod SEO / wersję tekstową).

### Opcjonalnie: linki social media

Ikony GitHub / LinkedIn / Instagram / Facebook w hero są dziś wpisane na sztywno we frontendzie (`src/components/Home/SocialMedia.vue`), a GitHub i LinkedIn dodatkowo jako linki na końcu `body_markdown`. Jeśli mają być edytowalne z panelu admina, potrzebne jest pole np. `social_links: { type: "github" | "linkedin" | "instagram" | "facebook", url: string }[]`. Bez tego frontend zostaje przy stałych linkach.

## 2. `projects` — karta projektu

Karta korzysta z istniejących pól: `images[0]` (okładka), `name`, `level`, `technologies` (4 pierwsze + licznik), `started_at` / `completed_at` (zakres dat, `null` = „obecnie”), `short_description` (pokazywany na okładce po najechaniu), `numeric` (kolejność).

### Nowe pole w `ProjectResponseData`

| Pole | Typ | Tłumaczone | Opis |
|---|---|---|---|
| `project_type` | `"commercial" \| "personal" \| "open_source" \| null` | nie (enum, etykieta po stronie frontendu) | Stopka karty: „01.2026 – 03.2026 · PROJEKT KOMERCYJNY”. |

Dziś nie da się tego wyprowadzić z danych — `is_support` mówi tylko o wsparciu po wdrożeniu. Jeśli etykieta typu ma zniknąć z karty, to pole nie jest potrzebne.

### Zmiany w endpointach

- `GET /api/v1/projects/collection`, `GET /api/v1/projects/{project_id}` — zwracają `project_type`.
- `POST /api/v1/admin/projects/create`, `PUT /api/v1/admin/projects/{project_id}/update` — `ProjectCreatePayload` / `ProjectUpdatePayload` przyjmują `project_type?`.

### Podstrona projektu (`/projects/project/{id}` → docelowo slug)

Podstrona pokazuje: galerię (`images[]`, strzałki + licznik „1 / 4”), `technologies` (wszystkie), etykiety (`project_type`, `level`, `is_support`), `name`, `short_description`, daty (`started_at`, `completed_at`, wyliczony czas trwania), pełny `description` (markdown) i przycisk „Zobacz na żywo” (`live_url`; przycisk GitHub tylko gdy `github_url` nie jest `null`). Pod spodem „Pozostałe projekty” — z `GET /api/v1/projects/collection`.

Zmiany:

| Pole / endpoint | Zmiana | Priorytet |
|---|---|---|
| `role` w `ProjectResponseData` | nowe pole `string \| null`, tłumaczone — jedno, dwa zdania do karty „Moja rola” (np. „Odpowiadałem za całą architekturę backendową, bazę danych i DevOps.”); usunąć to zdanie z końca `description`. Gdy `null`, karta się nie wyświetla. Przyjmowane też w `create` / `update` | **wymagane** dla karty „Moja rola” |
| `slug` w `ProjectResponseData` | nowe pole `string`, unikalne, generowane z `name` przy tworzeniu (np. `robertdu`, `where-is-willy`; przy kolizji `-2`), edytowalne w adminie; zmiana `name` sluga nie rusza; zajęty lub zarezerwowany (`collection`) slug = 409 | opcjonalne — tylko dla czytelnych adresów |
| `GET /api/v1/projects/{project_id}` | przyjmuje UUID **albo** slug — ta sama trasa, bez osobnego endpointu (zrobione na branchu `new-design-backend`) | opcjonalne, razem ze `slug` |
| `POST /api/v1/admin/projects/create`, `PUT …/update` | przyjmują `slug?` | opcjonalne, razem ze `slug` |

Bez `slug` podstrona działa na obecnym `GET /api/v1/projects/{project_id}` (dochodzą tylko pola `project_type` i `role`).

Układ podstrony: wstęp (etykiety, nazwa, `short_description`, daty, przycisk live) → galeria na całą szerokość → `description` + panel boczny („Moja rola”, „Technologie”) → „Pozostałe projekty”.

## 3. `work` — Doświadczenie

Schemat bez zmian. Przełącznik firm, podsumowanie firmy (łączny staż, liczba stanowisk, zakres dat, lokalizacja) i inicjał przy braku `logo_url` liczy frontend z istniejących pól. Kolejność firm: `numeric`.

### Zmiana treści `body_markdown` (przez panel admina)

Rozwinięte stanowisko pokazuje punkty w grupach z nagłówkiem i pogrubione nazwy technologii. Wystarczy to zapisać w markdownie:

```markdown
Pełna odpowiedzialność za cały stack technologiczny aplikacji (backend, frontend, DevOps).

### Backend
- Projektowanie i rozwój REST API w **Django REST Framework**, zarządzanie danymi w **PostgreSQL** i **Redis**.
- …

### Infrastruktura i DevOps
- Automatyzacja procesów CI/CD (**GitHub Actions**), …

### Produkt
- Praca przy produkcie medycznym podlegającym regulacji **MDR** (Medical Device Regulation).
```

Zasady:

- nagłówki grup jako `###`, 2–3 grupy na stanowisko;
- najważniejsza grupa na górze — stan zwinięty pokazuje zdanie wstępne i pierwszą grupę;
- krótkie stanowiska (do ok. 4 punktów) mogą zostać bez grup.

Do przepisania w pierwszej kolejności: „Inżynier Oprogramowania” (9 punktów) i „Junior Backend Developer (Django)” (7 punktów) w SpineTime oraz staż w e-ux.pro (dwie listy).

## 4. `tools` — Narzędzia

Nowa sekcja grupuje narzędzia w kartach kategorii (logo + nazwa + poziom w skali 5 kropek). Dziś API nie ma informacji o kategorii — w makiecie podział jest zrobiony ręcznie.

### Nowe pole w `ToolResponseData`

| Pole | Typ | Tłumaczone | Opis |
|---|---|---|---|
| `category` | `"backend" \| "database" \| "devops" \| "frontend" \| null` | nie (enum, etykieta po stronie frontendu) | Karta, w której pokazuje się narzędzie. |

Podział użyty w makiecie:

| `category` | Etykieta | Narzędzia |
|---|---|---|
| `backend` | Backend | Python, FastAPI, Django, Django REST Framework, Pytest, Celery |
| `database` | Bazy danych i kolejki | PostgreSQL, Redis, RabbitMQ |
| `devops` | Infrastruktura i DevOps | Docker, Git, GitHub, GitHub Actions, Ansible, Nginx, Linux, AWS |
| `frontend` | Frontend | HTML5, Vue.js, CSS3, TypeScript, JavaScript, Nuxt.js, Tailwind CSS |

### Zmiany w endpointach

- `GET /api/v1/tools/collection` — zwraca `category`.
- `POST /api/v1/admin/tools/create`, `PUT /api/v1/admin/tools/{tool_id}/update` — `ToolCreatePayload` / `ToolUpdatePayload` przyjmują `category?`.

Bez zmian: `progress` (frontend przelicza na kropki tymi samymi progami co `src/utils/skillLevel.ts`: 90+ = 5, 75–89 = 4, 50–74 = 3, 25–49 = 2, poniżej = 1), `numeric` (kolejność w obrębie kategorii), `information` i `link` (szczegóły po kliknięciu).

## Otwarte

- **Pasje** — nowa pozycja w nawigacji, brak domeny w API. Do ustalenia po zaprojektowaniu sekcji: nowa domena czy treść w `aboutme`.
- **Kontakt** — formularz ma te same pola co dziś, `POST /api/v1/contact/create` bez zmian. Linki (Cocoricoders, strona designera, LinkedIn, GitHub, CV) są stałe we frontendzie, chyba że powstanie `social_links`.
- **Panel — Wiadomości** — widok działa na samym `GET /api/v1/admin/contact/collection` (lista + podgląd wybranej wiadomości w tym samym widoku, bez endpointu `/one`; filtr zakładek przez `is_read`). Oznaczanie wiadomości: `PATCH /api/v1/admin/contact/{contact_id}/read` (dodane na branchu `new-design-backend`; body opcjonalne, `{"is_read": false}` cofa do nieprzeczytanych, odpowiedź to cała wiadomość). Konto gościa (panel demo): każdy `GET` pod `admin/*` jest dostępny dla roli `guest`, każdy zapis (`POST`/`PUT`/`PATCH`/`DELETE`) zwraca 403. W wiadomościach gość dostaje zamaskowane `name`, `email`, `phone` i `description` — frontend nie musi niczego ukrywać sam.

## Panel administracyjny (makiety „Panel / …” w Figmie)

Widoki panelu są odwzorowane z `src/api/admin/*` i nie wymagają nowych endpointów poza poniższymi punktami. Pola oznaczone w makietach jako „nowe pole” to pola z sekcji 1–4 tego dokumentu (`headline`, `short_description`, `cards`, `project_type`, `role`, `category`).

| Widok | Endpointy | Braki / decyzje |
|---|---|---|
| Dashboard | `GET /api/v1/admin/dashboard` | Jeden endpoint: `content` (liczniki), `contact` (`total`, `unread`), `files` (`total`, `total_size`, `by_status`, `by_directory`), `recent_messages` (5 najnowszych). Dostępny dla `admin` i `guest`. |
| O mnie | `admin/aboutme/update`, `admin/aboutme/images` | Edytor kart wymaga `cards` (CRUD albo pole w `update`). |
| Doświadczenie | `admin/work/*`, `admin/work/{id}/items/*`, `admin/work/{id}/logo` | bez zmian |
| Projekty | `admin/projects/*`, `admin/projects/{id}/images` | Kolejność zdjęć: `PUT /api/v1/admin/projects/{id}/images/order` z `{"file_ids": [...]}` — pełna lista w docelowej kolejności, odpowiedź to cały projekt. |
| Narzędzia | `admin/tools/*`, `admin/tools/{id}/images` | bez zmian (poza `category`) |
| CV | `GET /cv`, `admin/cv/upload` | bez zmian |
| Wiadomości | `admin/contact/collection`, `admin/contact/{id}/read`, `admin/contact/{id}/delete` | — |
| Pliki | `admin/file/init`, `…/upload`, `…/confirm`, `admin/file/collection`, `admin/file/{id}/delete` | Filtry z makiety = istniejące parametry (`original_name`, `directory`, `file_type`, `status`, `limit`, `offset`). Brak: masowego czyszczenia plików `pending` / `failed` („Wyczyść porzucone” ze Ściborówki) i informacji, do czego plik jest podpięty — oba pominięte w makiecie. |

