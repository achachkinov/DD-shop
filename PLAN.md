# План реализации витрины Club Shop

Стек: Astro 5 (только статика) + Svelte 5 (строго руны: `$props`, `$state`, `$derived`) + UnoCSS (`presetWind3`).
Проверка: `npx astro check && npm run build`.

Границы — ровно 5 файлов (плюс удаление `src/components/Welcome.astro`):

1. `src/types/catalog.ts`
2. `src/layouts/Layout.astro`
3. `src/components/ProductCard.svelte`
4. `src/components/Catalog.svelte`
5. `src/pages/index.astro`
6. Удаление `src/components/Welcome.astro`

Контракт элемента `src/data/catalog.json`:
`{ sku: string, title: string, category: string, price: number, stock: number, image: string, wiki_url: string | null }`

---

## 1. `src/types/catalog.ts`

Чистый файл типов, рун нет.

- Пропсы / состояние / производные: **нет**.
- Объявляет тип `CatalogItem`, точно повторяющий контракт JSON:
  `sku: string`, `title: string`, `category: string`, `price: number`, `stock: number`, `image: string`, `wiki_url: string | null`.
- Опционально псевдоним `Catalog = CatalogItem[]` для читаемости в `Catalog.svelte` / `index.astro`.

## 2. `src/layouts/Layout.astro`

- **Пропсы** (`Astro.props`): `title?: string` (заголовок документа), опционально `description?: string`. Всё необязательное, с дефолтами.
- Состояние / производные: **нет** (чистая обёртка-разметка).
- `<html lang="ru">` (сейчас `lang="en"` — меняем).
- `<head>`: charset, viewport, favicon, title из пропса (дефолт — название магазина), опционально `<meta name="description">`.
- `<body><slot />`.
- UnoCSS reset уже инжектится через `astro.config.mjs` (`injectReset: true`) — дублировать не нужно.

## 3. `src/components/ProductCard.svelte`

Одна карточка товара.

- **Пропсы** (`$props()`): `item: CatalogItem`.
- **Состояние** (`$state`): `imageSrc = $state(item.image)` — подмена на `/covers/placeholder.webp` при ошибке загрузки.
- **Обработчик `onerror`** у `<img>`: установить `imageSrc = '/covers/placeholder.webp'` и сбросить `onerror` (в обработчике через `e.currentTarget.onerror = null`), чтобы битый placeholder не зациклил.
- **Производные** (`$derived`):
  - `stockLabel` — по `stock`: `1..2` → `"Мало (уточняйте)"`, `>2` → `"В наличии"` (значения `stock <= 0` сюда по контракту не доходят — см. раздел «Допущения»).
  - `priceLabel` — форматирование цены: разряды через пробел + `" ₽"` (например, `1 290 ₽`).
  - `buyHref` — `https://t.me/ВАШ_НИК_В_ТЕЛЕГРАМ?text=` + `encodeURIComponent(...)` по `title`, `sku`, `price`.
  - `hasWiki` — `item.wiki_url !== null` (управляет показом кнопки вики).
- **Рендер**: обложка (`<img>` с `onerror`), `title`, `category`, `priceLabel`, бейдж `stockLabel`, кнопка покупки (`<a href={buyHref}>`), условная кнопка вики (`<a href={item.wiki_url}>` только при `hasWiki`).
- Точное число `stock` не выводится нигде.

## 4. `src/components/Catalog.svelte`

Список + поиск + фильтр по категориям.

- **Пропсы** (`$props()`): `items: CatalogItem[]`.
- **Состояние** (`$state`):
  - `query = $state('')` — поисковый запрос по `title`.
  - `activeCategory = $state('Все')` — выбранная категория.
- **Производные** (`$derived`):
  - `categories` — уникальные `category` из `items` (порядок по первому вхождению), с добавленной кнопкой `"Все"` в начале.
  - `filtered` — `items`, отфильтрованные одновременно:
    - по `activeCategory` (`"Все"` → без фильтра по категории; иначе `item.category === activeCategory`);
    - по `query` — регистронезависимое вхождение в `title` (`title.toLowerCase().includes(query.trim().toLowerCase())`).
  - `isEmpty` — `filtered.length === 0` (результат поиска/фильтра пуст).
- **Поведение**:
  - Пустой `query` + категория `"Все"` → показываются все переданные `items`.
  - Если ничего не найдено → заглушка `"Ничего не найдено"` вместо сетки.
- **Рендер**: поле ввода поиска, ряд кнопок-фильтров категорий (включая `"Все"`), сетка `<ProductCard item={...}>` через `{#each}`, либо заглушка при `isEmpty`.
- Сортировок нет, `fetch`/`localStorage` нет.

## 5. `src/pages/index.astro`

- Статический импорт `catalog.json` (`import catalog from '../data/catalog.json'`).
- Во фронтматтере: отсечь элементы с `stock <= 0` **до рендера** (массив передаётся в компонент уже очищенным).
- Рендер: `<Layout>` → `<Catalog items={filtered} client:load />`.
- Убрать импорт и использование `Welcome.astro`.
- Никакой бизнес-логики, кроме фильтрации `stock <= 0`.

## 6. Удаление `src/components/Welcome.astro`

- Удалить файл, так как после правки `index.astro` он не используется.

---

## Граничные случаи

1. **Кавычки в `title`** — данные содержат `"Очень длинное название"`. В Svelte `{item.title}` экранируется автоматически; в ссылке покупки `encodeURIComponent` кодирует кавычки/пробелы. Вручную не экранировать.
2. **Длинный `title`** — тестовый элемент на перенос/переполнение (390px). UnoCSS-классы на перенос (`break-words`), при желании ограничение строк (`line-clamp`); классы — только целыми строками, без склейки.
3. **Пустой поиск** — `query === ''` → фильтр по подстроке не сужает список; при `activeCategory === 'Все'` видны все `items`.
4. **Поиск без результатов** — `isEmpty` → заглушка `"Ничего не найдено"`.
5. **Битый `img`** — `imageSrc` → `/covers/placeholder.webp`, `onerror` обнуляется, чтобы битый placeholder не вызвал бесконечный цикл. В данных есть `broken-file.webp` — реальный кейс.
6. **`stock` на границах** — `1`, `2` → «Мало (уточняйте)»; `3+` → «В наличии».
7. **`wiki_url: null`** — кнопка вики не рендерится вовсе (условный блок).
8. **Формат цены** — разряды через пробел + `" ₽"` (например, `1 290 ₽`).

## Допущения

1. **`ВАШ_НИК_В_ТЕЛЕГРАМ`** — это плейсхолдер (без `@`), который пользователь заменит на реальный ник; в ссылке он ставится как есть.
2. **`stock <= 0` внутри `ProductCard`** — по контракту такие элементы не доходят (отсечены в `index.astro`). Отдельная защитная ветка маппинга не добавляется; если понадобится — показывать пустое состояние.
3. **Метаданные `Layout`** — `lang="ru"`, title по умолчанию — название магазина; конкретный текст `description` не задан.
4. **`category`** — выводится на карточке (поле есть в контракте).
5. **Состав текста для Telegram** — `title`, `sku`, `price` объединяются в читаемую строку перед `encodeURIComponent`.
