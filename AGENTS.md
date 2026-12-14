## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

# Club Shop Storefront
Статическая витрина настольных игр и аксессуаров клуба.

## Стек и команды
- Сборщик: Astro 5 (только статика, без SSR и адаптеров).
- UI: Svelte 5 (строго руны: `$props`, `$state`, `$derived`) + UnoCSS (`presetWind3`).
- Проверка и сборка: `npx astro check && npm run build`.

## Контракт данных (`src/data/catalog.json`)
Элемент: `{ sku: string, title: string, category: string, price: number, stock: number, image: string, wiki_url: string | null }`.

## Жесткие инварианты
- `stock <= 0` отсекается на этапе сборки в `src/pages/index.astro` (не рендерится в DOM).
- Точное число `stock` не выводится: `1..2` -> «Мало (уточняйте)», `>2` -> «В наличии».
- Классы UnoCSS писать только целыми строками (без шаблонной склейки `` `bg-${x}` ``).
- Ошибка `<img>` подменяется на `/covers/placeholder.webp` со сбросом `onerror = null`.
- Запрещено: `fetch`, корзина, модалки, `localStorage`, `export let`, `$:`, `git commit`/`push`.
