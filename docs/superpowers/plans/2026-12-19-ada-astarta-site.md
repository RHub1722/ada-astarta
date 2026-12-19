# Сайт Ады Астарты — план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Статический авторский сайт Ады Астарты на Astro 7: вложенные страницы книг, персонажей и фотосетов, поиск, интерактивный фон «Занавес» и анимации в стиле Gothic Lolita. Публикация на GitHub Pages.

**Architecture:** Контент лежит в коллекциях Astro (Markdown и YAML в `src/content/`, картинки в `src/assets/`). Каждая страница собирается статически. Клиентский JS разбит на небольшие модули в `src/scripts/` и `src/background/`. Их запускает одна точка входа `src/scripts/main.ts` через события `ClientRouter` (`astro:page-load` / `astro:before-swap`). Чистая логика (пути, контент, поиск, фильтры, математика фона) вынесена в функции без DOM и покрыта Vitest. Поведение страниц проверяет Playwright на собранном сайте.

**Tech Stack:**
- Astro 7.5.2 (Zod 4, `ClientRouter`), TypeScript 6.0.3, @astrojs/check 0.9.12;
- GSAP 3.15.1 (ScrollTrigger, SplitText, Flip), Lenis 1.3.32, Fuse.js 7.5.0;
- @fontsource/old-standard-tt и @fontsource/pt-serif 5.3.1;
- Vitest 5.1.2, Playwright 1.66.1;
- Node 24 через fnm.

**Spec:** `docs/superpowers/specs/2026-12-19-ada-astarta-site-design.md`

## Global Constraints

**Окружение и команды**
- **Node и npm.** Все команды Node/npm/npx запускаются под Node 24 через fnm, из корня `D:\AI\nastea-web`, в Bash (Git Bash): `fnm exec --using=24 npm.cmd <args>` и `fnm exec --using=24 npx.cmd <args>`. Системный Node 20.12 не подходит: Astro 7 требует Node ≥ 22.23.4.
- **Реестр npm.** Глобальный реестр npm на машине — корпоративный, с просроченным токеном. Проектный `.npmrc` обязан содержать `registry=https://registry.npmjs.org/`.
- **Версии зависимостей** фиксируются точно (`save-exact=true`): astro 7.5.2, typescript 6.0.3 (не 7: `@astrojs/check` требует `^5 || ^6`), @astrojs/check 0.9.12, gsap 3.15.1, lenis 1.3.32, fuse.js 7.5.0, @fontsource/old-standard-tt 5.3.1, @fontsource/pt-serif 5.3.1, vitest 5.1.2, @playwright/test 1.66.1.

**API Astro 7** (проверено пробной сборкой)
- Импорты: `z` — из `astro/zod`; `glob`, `file` — из `astro/loaders`; `defineCollection`, `reference`, `getCollection`, `getEntry`, `render` — из `astro:content`; `ClientRouter` — из `astro:transitions`.
- У записи нет `slug`, есть `id`. Рендер текста — `render(entry)`.
- Картинки в YAML и Markdown задаются путём относительно файла записи; схема поля — `image()`.

**Клиентский JS**
- Бандл-скрипты выполняются один раз. Всё, что относится к странице, инициализируется через `onPage()` из `src/scripts/lifecycle.ts`. Глобальные слушатели вешаются один раз на уровне модуля.
- `ClientRouter` при переходе заменяет атрибуты `<html>` на атрибуты новой страницы. Свои атрибуты и классы на `<html>` (`data-motion`, `star-cursor`, `reveal-armed`) нужно восстанавливать на `astro:after-swap` или `astro:page-load`.

**Ссылки и пути**
- Все внутренние ссылки строятся через `url()` или `routes` из `src/lib/paths.ts`.
- Конфиг: `trailingSlash: 'always'`. `site` и `base` берутся из переменных окружения `SITE_URL` и `BASE_PATH`.

**Анимации**
- Любая анимация проверяет `motionAllowed()` из `src/lib/motion.ts`.
- Скрытие до появления делается только через `opacity`, не `visibility`. Иначе Playwright не сможет прокрутить к элементу.
- Постоянного мерцания звёзд нет — решение пользователя.

**Тексты и контент**
- Весь интерфейс на русском. Тексты переносятся с текущего сайта дословно.
- Анонимный косплеер подписывается «участник, пожелавший остаться анонимным», без ссылки и без страницы.

**Ограничения**
- Нет форм, аналитики и сторонних запросов во время работы сайта. Шрифты — из пакетов @fontsource.

**Палитра и шрифты**
- Цвета: `--night #070b1d`, `--velvet #0d1636`, `--velvet-light #1c2552`, `--gold #d9b25e`, `--gold-light #f3d68a`, `--ivory #efe3c2`, `--lace #f4f1ea`. Красного нет.
- Шрифты: заголовки — Old Standard TT, текст — PT Serif.

**HTML и коммиты**
- HTML строгий (Rust-компилятор Astro 7): все теги закрываются. Пробел между inline-элементами пишется явно через `{" "}` (`compressHTML: 'jsx'`).
- Коммиты завершаются строкой `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Ничего не пушить.

---

## Структура файлов

```
.npmrc  .node-version  .gitignore  package.json  astro.config.mjs  tsconfig.json
vitest.config.ts  playwright.config.ts  README.md
.github/workflows/deploy.yml                 — сборка и публикация на GitHub Pages
public/favicon.svg
public/bg/curtain.webp, curtain-stars.json   — фон и координаты звёзд (копия из design/)
design/tools/find-stars.py                   — пересчёт координат звёзд для нового фона
scripts/image-manifest.mjs                   — список 42 картинок текущего сайта
scripts/import-images.mjs                    — скачивание картинок в src/assets
scripts/lib/links.mjs, scripts/check-links.mjs — проверка битых ссылок с base-путём
src/content.config.ts                        — схемы коллекций
src/content/                                 — books/*.md, news/*.md, *.yaml
src/assets/{author,art,cosplay,covers,merch,news,stories}/ — картинки
src/data/site.ts                             — тексты автора, контакты, площадки
src/lib/paths.ts      — url(), routes (чистые)
src/lib/types.ts      — Crumb, LinkItem
src/lib/content.ts    — сортировка, подписи, кредиты (чистые)
src/lib/data.ts       — запросы к коллекциям + проверка ссылок между ними
src/lib/search.ts     — нормализация, индекс, Fuse (чистые)
src/lib/motion.ts     — разрешены ли анимации (системная настройка + переключатель)
src/scripts/          — lifecycle, main, header, filter, lightbox, search-ui,
                        motion-toggle, scroll, tilt, flip, cursor, transitions, intro
src/background/       — layout, heat, tier (чистые), curtain-gl, star-layer, index
src/styles/           — global, components, lightbox, cosplay, search,
                        background, motion, curtain
src/components/       — Header, Footer, Breadcrumbs, PageHeader, LaceDivider,
                        BookCard, CharacterCard, ArtworkGrid, ShootCard, Credits,
                        NewsCard, PlatformLinks, FilterChips, Lightbox, SearchDialog,
                        MotionToggle, Background, CosplayVitrine, CurtainTransition
src/layouts/BaseLayout.astro
src/pages/            — index, about, books/index, books/[book]/index,
                        books/[book]/[character], characters, stories, gallery,
                        cosplay/index, cosplay/[shoot], people/[person], news,
                        contacts, 404, search-index.json.ts
tests/unit/*.test.ts  tests/e2e/*.spec.ts
```

**Уточнения к спеке** (зафиксированы при сверке с текущим сайтом):
- **Новости без дат.** На текущем сайте у новостей дат нет. Порядок задаёт поле `order`; дату добавят, когда она появится.
- **Рассказы и планы — две коллекции.** Написанные рассказы с обложками лежат в `stories`, планы без обложек — в `plans` (серии, однотомники, рассказы). Планы показываются на `/books/#plans`, задуманные рассказы — ещё и на `/stories/`.
- **Персонажей 28, а не около 35.** Столько их на текущем сайте.

---

### Task 1: Каркас проекта, пути с base и публикация

**Files:**
- Create: `.npmrc`, `.node-version`, `.gitignore`, `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `public/favicon.svg`, `src/pages/index.astro`, `src/lib/paths.ts`, `.github/workflows/deploy.yml`
- Test: `tests/unit/paths.test.ts`

**Interfaces:**
- Produces:
  - `joinBase(base: string, path: string): string`;
  - `url(path: string): string`;
  - `routes`: `home`, `about`, `books`, `book(bookId)`, `character(characterId)`, `characters`, `stories`, `gallery`, `cosplay`, `shoot(shootId)`, `person(personId)`, `news`, `contacts`, `searchIndex`. Все функции возвращают `string`.

- [ ] **Step 1: Создать репозиторий и служебные файлы**

```bash
cd /d/AI/nastea-web && git init -b main
```

`.npmrc`:
```
registry=https://registry.npmjs.org/
save-exact=true
```

`.node-version`:
```
24
```

`.gitignore`:
```
node_modules/
dist/
.astro/
.tmp/
.superpowers/
test-results/
playwright-report/
```

`package.json`:
```json
{
  "name": "ada-astarta-site",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22.23.4" },
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "check": "astro check",
    "test": "vitest run",
    "test:e2e": "playwright test",
    "import:images": "node scripts/import-images.mjs",
    "check:links": "node scripts/check-links.mjs"
  }
}
```

- [ ] **Step 2: Установить зависимости**

```bash
fnm exec --using=24 npm.cmd install astro@7.5.2 gsap@3.15.1 lenis@1.3.32 fuse.js@7.5.0 @fontsource/old-standard-tt@5.3.1 @fontsource/pt-serif@5.3.1
fnm exec --using=24 npm.cmd install -D typescript@6.0.3 @astrojs/check@0.9.12 vitest@5.1.2 @playwright/test@1.66.1
```
Ожидается: обе команды завершаются без `ERR!`. Предупреждение `Unknown user config "always-auth"` идёт от глобального конфига и не мешает.

- [ ] **Step 3: Конфиги, временная главная и иконка**

`astro.config.mjs`:
```js
// @ts-check
import { defineConfig } from 'astro/config';

const site = process.env.SITE_URL ?? 'http://localhost:4321';
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
});
```

`tsconfig.json`:
```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist", ".tmp", ".superpowers", "node_modules"]
}
```

`vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
```

`src/pages/index.astro` (временная, заменяется в Task 4):
```astro
---
---

<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8" />
    <title>Ада Астарта</title>
  </head>
  <body>
    <h1>Ада Астарта</h1>
  </body>
</html>
```

`public/favicon.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0d1636"/><path d="M32 6C34 24 40 30 58 32C40 34 34 40 32 58C30 40 24 34 6 32C24 30 30 24 32 6Z" fill="#d9b25e"/></svg>
```

- [ ] **Step 4: Написать падающий тест путей**

`tests/unit/paths.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { joinBase, routes } from '../../src/lib/paths';

describe('joinBase', () => {
  it('adds a trailing slash to page paths', () => {
    expect(joinBase('/', '/books')).toBe('/books/');
    expect(joinBase('/', 'books/povelitel-smerti')).toBe('/books/povelitel-smerti/');
  });

  it('keeps file paths without a trailing slash', () => {
    expect(joinBase('/', '/search-index.json')).toBe('/search-index.json');
    expect(joinBase('/', 'bg/curtain.webp')).toBe('/bg/curtain.webp');
  });

  it('prefixes a sub-path base with or without its trailing slash', () => {
    expect(joinBase('/ada-astarta/', '/books/')).toBe('/ada-astarta/books/');
    expect(joinBase('/ada-astarta', 'books')).toBe('/ada-astarta/books/');
  });

  it('returns the base itself for the root path', () => {
    expect(joinBase('/ada-astarta/', '/')).toBe('/ada-astarta/');
    expect(joinBase('/', '')).toBe('/');
  });

  it('keeps the hash and query after the trailing slash', () => {
    expect(joinBase('/', '/stories#vdova-grafa')).toBe('/stories/#vdova-grafa');
    expect(joinBase('/', '/books/?x=1')).toBe('/books/?x=1');
  });
});

describe('routes', () => {
  it('builds a nested dossier route from a character id', () => {
    expect(routes.character('povelitel-smerti/leonhard')).toBe('/books/povelitel-smerti/leonhard/');
  });

  it('builds shoot, person and search index routes', () => {
    expect(routes.shoot('ayzek')).toBe('/cosplay/ayzek/');
    expect(routes.person('aristel')).toBe('/people/aristel/');
    expect(routes.searchIndex()).toBe('/search-index.json');
  });
});
```

- [ ] **Step 5: Убедиться, что тест падает**

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/paths.test.ts`
Expected: FAIL — `Failed to resolve import "../../src/lib/paths"`.

- [ ] **Step 6: Реализовать `src/lib/paths.ts`**

```ts
function splitSuffix(path: string): [string, string] {
  const i = path.search(/[?#]/);
  return i === -1 ? [path, ''] : [path.slice(0, i), path.slice(i)];
}

/** Joins the site base with a path. Page paths get a trailing slash, file paths do not. */
export function joinBase(base: string, path: string): string {
  const root = base.endsWith('/') ? base : `${base}/`;
  const [rawPath, suffix] = splitSuffix(path.replace(/^\/+/, ''));
  if (rawPath === '') return `${root}${suffix}`;
  const isFile = /\.[a-z0-9]+$/i.test(rawPath);
  const normalized = isFile || rawPath.endsWith('/') ? rawPath : `${rawPath}/`;
  return `${root}${normalized}${suffix}`;
}

export const url = (path: string): string => joinBase(import.meta.env.BASE_URL, path);

export const routes = {
  home: () => url('/'),
  about: () => url('/about/'),
  books: () => url('/books/'),
  book: (bookId: string) => url(`/books/${bookId}/`),
  /** Character ids look like "<book>/<slug>", so the dossier lives inside its book. */
  character: (characterId: string) => url(`/books/${characterId}/`),
  characters: () => url('/characters/'),
  stories: () => url('/stories/'),
  gallery: () => url('/gallery/'),
  cosplay: () => url('/cosplay/'),
  shoot: (shootId: string) => url(`/cosplay/${shootId}/`),
  person: (personId: string) => url(`/people/${personId}/`),
  news: () => url('/news/'),
  contacts: () => url('/contacts/'),
  searchIndex: () => url('/search-index.json'),
};
```

- [ ] **Step 7: Тесты проходят**

Run: `fnm exec --using=24 npx.cmd vitest run`
Expected: PASS, 7 тестов.

- [ ] **Step 8: Сборка и проверка типов**

Run: `fnm exec --using=24 npm.cmd run build && fnm exec --using=24 npm.cmd run check`
Expected: `Complete!` и `0 errors`.

- [ ] **Step 9: Workflow публикации**

`.github/workflows/deploy.yml`:
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    env:
      # Repository variables SITE_URL / BASE_PATH override these defaults (needed for a custom domain).
      SITE_URL: ${{ vars.SITE_URL || format('https://{0}.github.io', github.repository_owner) }}
      BASE_PATH: ${{ vars.BASE_PATH || (endsWith(github.event.repository.name, '.github.io') && '/' || format('/{0}', github.event.repository.name)) }}
    steps:
      - name: Checkout
        uses: actions/checkout@v7
      - name: Install, build, and upload
        uses: withastro/action@v6
        with:
          node-version: 24
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v5
```

- [ ] **Step 10: Commit**

```bash
git add .npmrc .node-version .gitignore package.json package-lock.json astro.config.mjs tsconfig.json vitest.config.ts public src tests .github docs design
git commit -m "chore: scaffold Astro 7 site with base-aware paths and Pages workflow" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Перенос картинок текущего сайта

> **Gate:** скачивание 42 картинок с `ada-astarta.lovable.app` требует явного «да» пользователя. Если разрешения нет, попросить пользователя положить оригиналы с теми же именами файлов в `src/assets/<папка>/` из манифеста и сразу перейти к Step 5.

**Files:**
- Create: `scripts/image-manifest.mjs`, `scripts/import-images.mjs`, `src/assets/**` (42 файла)
- Test: `tests/unit/image-manifest.test.ts`

**Interfaces:**
- Produces: файлы `src/assets/{author,art,cosplay,covers,merch,news,stories}/<имя>`. Их используют контентные файлы Task 3.

- [ ] **Step 1: Падающий тест манифеста**

`tests/unit/image-manifest.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { IMAGES } from '../../scripts/image-manifest.mjs';

const FOLDERS = ['author', 'art', 'cosplay', 'covers', 'merch', 'news', 'stories'];

describe('image manifest', () => {
  it('lists every image of the current site exactly once', () => {
    expect(IMAGES).toHaveLength(42);
    expect(new Set(IMAGES.map((i: { dest: string }) => i.dest)).size).toBe(42);
  });

  it('files each image into a known asset folder', () => {
    for (const image of IMAGES) expect(FOLDERS).toContain(image.dest.split('/')[0]);
  });

  it('has the expected number of images per folder', () => {
    const count = (folder: string) => IMAGES.filter((i: { dest: string }) => i.dest.startsWith(`${folder}/`)).length;
    expect(Object.fromEntries(FOLDERS.map((f) => [f, count(f)]))).toEqual({
      author: 1, art: 14, cosplay: 9, covers: 4, merch: 3, news: 1, stories: 10,
    });
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/image-manifest.test.ts`
Expected: FAIL — нет модуля `scripts/image-manifest.mjs`.

- [ ] **Step 3: Манифест**

`scripts/image-manifest.mjs`:
```js
// @ts-check
export const SOURCE_BASE = 'https://ada-astarta.lovable.app/__l5e/assets-v1/';

/** @param {string} folder @param {string} uuid @param {string} file */
const img = (folder, uuid, file) => ({ source: `${uuid}/${file}`, dest: `${folder}/${file}` });

/** @type {{ source: string; dest: string }[]} */
export const IMAGES = [
  img('news', 'df700e81-b744-417f-88c5-17b589fa6e55', 'news_povelitel_smerti_print.jpg'),
  img('author', '7e8e4468-6a14-4ec6-acf2-2f89e1d295f5', 'author_portrait.png'),
  img('covers', 'd3931a78-05d2-45ff-9162-08b99c8e67e0', 'cover_povelitel_smerti.png'),
  img('covers', '3d3f90d7-af70-4d19-98d2-aabe85faaaca', 'cover_razorvat_okovi.png'),
  img('covers', '47fbeeac-205c-4044-bc7f-80b6bf40a558', 'cover_prizrachnaya_simfoniya.webp'),
  img('covers', 'cec125a7-4d8c-4f0e-974f-dd98f60221c0', 'cover_klinok_bedstviya.jpg'),
  img('stories', 'a8b205f9-d115-47ba-9317-76c1a7b294cc', 'story_childhood.jpg'),
  img('stories', '266c9735-7f90-413e-9c47-c957f18049d0', 'story_heir.jpg'),
  img('stories', '40c96e44-7eaa-4b4c-a3bc-1d08c07a1d56', 'story_fourteenth_spring.jpg'),
  img('stories', '29e724e9-e846-4e40-a4f3-201e9513ecd8', 'story_inquisitor.jpg'),
  img('stories', '5970f184-1fd2-42db-bbec-0941424e0c89', 'story_widow.jpg'),
  img('stories', '1aff4aaa-588e-4fca-89a2-f8afaecd0f84', 'story_tea.jpg'),
  img('stories', '56fcee47-c617-4cbf-ac3e-d563e63a9ccb', 'story_revenge_ball.jpg'),
  img('stories', '0f5fecfe-9807-46ed-8618-c63069443345', 'story_not_in_time.jpg'),
  img('stories', '8310cab1-9e12-4f3d-8b55-e25f807a6470', 'story_broken_glass.jpg'),
  img('stories', 'b877d3c1-46cb-4884-b15d-6e7334ea3a6f', 'story_falling_stars.jpg'),
  img('art', 'c09202b7-5600-417c-9e62-3f6d593f7d05', 'art_leonhard.png'),
  img('art', '496ef164-9a05-4ad3-8b33-78b95775656f', 'art_isaac.png'),
  img('art', 'cb951930-fbdc-4d3c-93cd-25e13de8266b', 'art_rosaria.webp'),
  img('art', '92bfa586-87d1-49a3-8001-034d039752c1', 'art_dominic.png'),
  img('art', '80e4db4e-4b86-4bce-aad7-384b1dc6da31', 'art_gao_ryuo.webp'),
  img('art', 'b5da1870-1901-42c7-899c-58fb371da39e', 'art_fresco_dominic_sua.jpg'),
  img('art', '9c7db1a2-8697-44c2-ae0a-70dac5d77d63', 'art_kress_kota_home_v2.webp'),
  img('art', '882554fb-cc5c-4294-a0b1-c7792cf50a13', 'art_leonhard_bw.png'),
  img('art', '37413502-288e-4ebf-8967-3f3a22d0c5ab', 'art_dominic_bw.png'),
  img('art', 'df4d120a-7cf8-4a30-9fab-7f169e478d71', 'art_rosaria_bw.jpg'),
  img('art', '94654c59-bf3e-45ec-9893-f7abc42e0b3d', 'art_el_dabord.png'),
  img('art', 'e853d12c-ee79-4ade-8ccc-f22ef5581332', 'art_meridias.jpg'),
  img('art', 'bbe7460f-5cf9-4b4f-9aeb-1485afa86d42', 'art_leyla.jpg'),
  img('art', 'dcbdc9e1-1235-44ad-9598-9b71d64eef08', 'art_shikat.webp'),
  img('cosplay', 'a05272c7-ab0e-4572-8611-07e1c36afe45', 'cosplay_leonhard_1.jpg'),
  img('cosplay', '024825bf-934a-4d3f-9a6a-2e58951a510e', 'cosplay_leonhard_2.jpg'),
  img('cosplay', '11adb253-3424-4ff8-95c9-6a26184f9f28', 'cosplay_leonhard_3.jpg'),
  img('cosplay', 'f92900d0-ebea-41fe-8b5b-e3eb6ae9133d', 'cosplay_ayzek_1.jpg'),
  img('cosplay', '1b526b4a-903a-4118-9e5c-8eaafdf6e87a', 'cosplay_leonhard_4.webp'),
  img('cosplay', 'e2c4e942-668f-4e33-8311-6fcff1c1064d', 'cosplay_leonhard_ayzek_1.webp'),
  img('cosplay', '24f38c92-37ec-433f-be25-808ba71f9324', 'cosplay_leonhard_ayzek_3.webp'),
  img('cosplay', '984e931d-6342-4e3c-8816-9320f71c9458', 'cosplay_ayzek_2.webp'),
  img('cosplay', 'e204f6f3-c15f-474d-8e5d-48515e3e8097', 'cosplay_leonhard_ayzek_2.webp'),
  img('merch', 'ebd1f5ff-f96c-4783-8f98-515f92d879ee', 'bookmark_leonhard.png'),
  img('merch', '4b723398-d6d1-4fed-9270-b413e252e01c', 'bookmark_dominic.png'),
  img('merch', '48e9cc02-2de6-4d4d-b6a2-48f1dfc8ba55', 'bookmark_rosaria.png'),
];
```

- [ ] **Step 4: Тест проходит**

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/image-manifest.test.ts`
Expected: PASS, 3 теста.

- [ ] **Step 5: Скрипт скачивания и запуск (только после «да» пользователя)**

`scripts/import-images.mjs`:
```js
// @ts-check
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { IMAGES, SOURCE_BASE } from './image-manifest.mjs';

const ROOT = new URL('../src/assets/', import.meta.url);
let downloaded = 0;
let present = 0;
/** @type {string[]} */
const failed = [];

for (const { source, dest } of IMAGES) {
  const target = new URL(dest, ROOT);
  try {
    if ((await stat(target)).size > 0) {
      present++;
      continue;
    }
  } catch {
    // not downloaded yet
  }
  const res = await fetch(SOURCE_BASE + source);
  if (!res.ok) {
    failed.push(`${dest}: HTTP ${res.status}`);
    continue;
  }
  await mkdir(new URL('.', target), { recursive: true });
  await writeFile(target, Buffer.from(await res.arrayBuffer()));
  downloaded++;
}

console.log(`downloaded ${downloaded}, already present ${present}, failed ${failed.length}`);
if (failed.length > 0) {
  console.error(failed.join('\n'));
  process.exit(1);
}
```

Run: `fnm exec --using=24 npm.cmd run import:images`
Expected: `downloaded 42, already present 0, failed 0`. Повторный запуск: `downloaded 0, already present 42, failed 0`.

- [ ] **Step 6: Проверить, что файлы — настоящие картинки**

Run: `find src/assets -type f | wc -l && find src/assets -type f -size -2k`
Expected: `42`. Вторая команда ничего не выводит (нет файлов меньше 2 КБ, то есть нет HTML-ошибок под видом картинок).

- [ ] **Step 7: Commit**

```bash
git add scripts/image-manifest.mjs scripts/import-images.mjs tests/unit/image-manifest.test.ts src/assets package.json
git commit -m "feat: import the 42 images of the current site into src/assets" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Модель контента и перенос текстов

**Files:**
- Create: `src/content.config.ts`, `src/content/people.yaml`, `src/content/books/{povelitel-smerti,razorvat-okovy,prizrachnaya-simfoniya,klinok-bedstviya}.md`, `src/content/characters.yaml`, `src/content/stories.yaml`, `src/content/plans.yaml`, `src/content/news/{pechatnoe-izdanie,poisk-betariderov}.md`, `src/content/artworks.yaml`, `src/content/cosplay.yaml`, `src/data/site.ts`, `src/lib/types.ts`, `src/lib/content.ts`, `src/lib/data.ts`
- Test: `tests/unit/content.test.ts`

**Interfaces:**
- Consumes: картинки из Task 2.
- Produces:
  - **Коллекции:** `books`, `characters` (id `"<книга>/<slug>"`), `people`, `stories`, `plans`, `news`, `artworks`, `cosplay`.
  - **`src/lib/content.ts`:**
    - `STATUS_TEXT`, `KIND_TEXT`, `ROLE_TEXT`;
    - `progressText(p)`, `characterSlug(id)`, `characterBookId(id)`, `characterMeta(d)`;
    - `byOrder(a, b)`, `sortCharacters(list, bookOrder)`, `neighbors(list, id)`, `portraitFor(characterId, artworks)`;
    - `joinRu(items)`, `ANON_LABEL`, `cosplayerCredits(named, anonymous)`, `cosplayerHeading(count)`.
  - **`src/lib/data.ts`:**
    - типы `Book`, `Character`, `Artwork`, `Shoot`, `Person`, `Story`, `Plan`, `News`;
    - `getBooks()`, `getBook(id)`, `getCharacters(bookId?)`, `getPeople(): Promise<Map<string, Person>>`, `getPeopleList()`;
    - `getArtworks()`, `getShoots()`, `getStories()`, `getPlans()`, `getNews()`;
    - `artworksOf(list, characterId)`, `shootsOf(list, characterId)`, `shootsOfBook(list, bookId)`, `ensureValidContent()`.
  - **`src/lib/types.ts`:** `Crumb { label; href? }`, `LinkItem { label; href; host? }`.
  - **`src/data/site.ts`:** `site`.

- [ ] **Step 1: Падающий тест чистых функций контента**

`tests/unit/content.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import {
  ANON_LABEL, characterBookId, characterMeta, characterSlug, cosplayerCredits, cosplayerHeading,
  joinRu, neighbors, portraitFor, progressText, sortCharacters,
} from '../../src/lib/content';

describe('progressText', () => {
  it('joins a volume label with its status', () => {
    expect(progressText({ label: '1 том', status: 'done' })).toBe('1 том — закончен');
  });
  it('capitalises the status when there is no label', () => {
    expect(progressText({ status: 'in-progress' })).toBe('В процессе');
  });
});

describe('character ids', () => {
  it('splits "<book>/<slug>" ids', () => {
    expect(characterSlug('povelitel-smerti/leonhard')).toBe('leonhard');
    expect(characterBookId('povelitel-smerti/leonhard')).toBe('povelitel-smerti');
  });
  it('builds the age · role line and skips missing parts', () => {
    expect(characterMeta({ age: '21 год', role: 'Повелитель Смерти' })).toBe('21 год · Повелитель Смерти');
    expect(characterMeta({ role: 'раб' })).toBe('раб');
    expect(characterMeta({})).toBe('');
  });
});

describe('ordering', () => {
  const c = (id: string, order: number) => ({ id, data: { order } });
  it('sorts characters by book order, then by their own order', () => {
    const sorted = sortCharacters([c('a/x', 1), c('b/y', 2), c('b/z', 1)], new Map([['a', 2], ['b', 1]]));
    expect(sorted.map((x) => x.id)).toEqual(['b/z', 'b/y', 'a/x']);
  });
  it('finds previous and next neighbours', () => {
    const list = [c('a', 1), c('b', 2), c('c', 3)];
    expect(neighbors(list, 'b')).toEqual({ prev: list[0], next: list[2] });
    expect(neighbors(list, 'a').prev).toBeUndefined();
    expect(neighbors(list, 'zzz')).toEqual({});
  });
});

describe('portraitFor', () => {
  const art = (order: number, kind: 'illustration' | 'merch', ids: string[]) =>
    ({ data: { order, kind, characters: ids.map((id) => ({ id })) } });
  it('prefers a solo illustration and ignores merch', () => {
    const duo = art(1, 'illustration', ['b/gao', 'b/ryuo']);
    const merch = art(0, 'merch', ['b/gao']);
    const solo = art(5, 'illustration', ['b/gao']);
    expect(portraitFor('b/gao', [duo, merch, solo])).toBe(solo);
    expect(portraitFor('b/ryuo', [duo, merch, solo])).toBe(duo);
    expect(portraitFor('b/none', [duo, merch, solo])).toBeUndefined();
  });
});

describe('credits', () => {
  it('joins Russian lists with "и"', () => {
    expect(joinRu([])).toBe('');
    expect(joinRu(['A'])).toBe('A');
    expect(joinRu(['A', 'B'])).toBe('A и B');
    expect(joinRu(['A', 'B', 'C'])).toBe('A, B и C');
  });
  it('lists named cosplayers first, then anonymous ones without a person id', () => {
    expect(cosplayerCredits([{ id: 'aristel', name: 'Aristel' }], 1)).toEqual([
      { label: 'Aristel', personId: 'aristel' },
      { label: ANON_LABEL },
    ]);
  });
  it('uses the plural heading for several cosplayers', () => {
    expect(cosplayerHeading(1)).toBe('Косплей');
    expect(cosplayerHeading(2)).toBe('Косплееры');
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/content.test.ts`
Expected: FAIL — нет модуля `src/lib/content`.

- [ ] **Step 3: Реализовать `src/lib/types.ts` и `src/lib/content.ts`**

`src/lib/types.ts`:
```ts
export interface Crumb {
  label: string;
  href?: string;
}

export interface LinkItem {
  label: string;
  href: string;
  host?: string;
}
```

`src/lib/content.ts`:
```ts
export type ProgressStatus = 'done' | 'in-progress' | 'planned';

export const STATUS_TEXT: Record<ProgressStatus, string> = {
  done: 'закончен',
  'in-progress': 'в процессе',
  planned: 'планируется',
};
export const KIND_TEXT = { cycle: 'Цикл', standalone: 'Однотомник' } as const;
export const ROLE_TEXT = { artist: 'Художник', cosplayer: 'Косплеер', photographer: 'Фотограф' } as const;
export const ANON_LABEL = 'участник, пожелавший остаться анонимным';

export function progressText(p: { label?: string; status: ProgressStatus }): string {
  const status = STATUS_TEXT[p.status];
  return p.label ? `${p.label} — ${status}` : status.charAt(0).toUpperCase() + status.slice(1);
}

export function characterSlug(id: string): string {
  const parts = id.split('/');
  return parts[parts.length - 1];
}

export function characterBookId(id: string): string {
  return id.split('/')[0];
}

export function characterMeta(d: { age?: string; role?: string }): string {
  return [d.age, d.role].filter(Boolean).join(' · ');
}

export function byOrder<T extends { data: { order: number } }>(a: T, b: T): number {
  return a.data.order - b.data.order;
}

export function sortCharacters<T extends { id: string; data: { order: number } }>(
  list: T[],
  bookOrder: Map<string, number>,
): T[] {
  const rank = (x: T) => bookOrder.get(characterBookId(x.id)) ?? Number.MAX_SAFE_INTEGER;
  return [...list].sort((a, b) => rank(a) - rank(b) || a.data.order - b.data.order);
}

export function neighbors<T extends { id: string }>(list: T[], id: string): { prev?: T; next?: T } {
  const i = list.findIndex((x) => x.id === id);
  if (i === -1) return {};
  return { prev: list[i - 1], next: list[i + 1] };
}

interface ArtLike {
  data: { order: number; kind: 'illustration' | 'merch'; characters: { id: string }[] };
}

/** Portrait for a character card: a solo illustration if there is one, otherwise any illustration with them. */
export function portraitFor<T extends ArtLike>(characterId: string, artworks: T[]): T | undefined {
  const own = artworks
    .filter((a) => a.data.kind === 'illustration' && a.data.characters.some((c) => c.id === characterId))
    .sort(byOrder);
  return own.find((a) => a.data.characters.length === 1) ?? own[0];
}

export function joinRu(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} и ${items[items.length - 1]}`;
}

export interface Credit {
  label: string;
  personId?: string;
}

export function cosplayerCredits(named: { id: string; name: string }[], anonymous: number): Credit[] {
  return [
    ...named.map((p) => ({ label: p.name, personId: p.id })),
    ...Array.from({ length: anonymous }, () => ({ label: ANON_LABEL })),
  ];
}

export function cosplayerHeading(count: number): string {
  return count > 1 ? 'Косплееры' : 'Косплей';
}
```

- [ ] **Step 4: Тест проходит**

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/content.test.ts`
Expected: PASS, 10 тестов.

- [ ] **Step 5: Схемы коллекций `src/content.config.ts`**

```ts
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({ label: z.string(), href: z.url() });

const people = defineCollection({
  loader: file('src/content/people.yaml'),
  schema: z.object({
    name: z.string(),
    roles: z.array(z.enum(['artist', 'cosplayer', 'photographer'])).min(1),
    links: z.array(link).default([]),
  }),
});

const books = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/books' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      kind: z.enum(['cycle', 'standalone']),
      order: z.number().int(),
      cover: image(),
      coverAlt: z.string(),
      coverArtist: reference('people'),
      progress: z.array(
        z.object({ label: z.string().optional(), status: z.enum(['done', 'in-progress', 'planned']) }),
      ),
      readLinks: z.array(link).default([]),
      characterNote: z.string().optional(),
    }),
});

const characters = defineCollection({
  loader: file('src/content/characters.yaml'),
  schema: z.object({
    name: z.string(),
    book: reference('books'),
    order: z.number().int(),
    age: z.string().optional(),
    role: z.string().optional(),
  }),
});

const stories = defineCollection({
  loader: file('src/content/stories.yaml'),
  schema: ({ image }) =>
    z.object({ title: z.string(), order: z.number().int(), cover: image(), coverAlt: z.string() }),
});

const plans = defineCollection({
  loader: file('src/content/plans.yaml'),
  schema: z.object({
    title: z.string(),
    group: z.enum(['series', 'standalone', 'story']),
    order: z.number().int(),
    note: z.string().optional(),
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/news' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number().int(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      imageArtist: reference('people').optional(),
    }),
});

const artworks = defineCollection({
  loader: file('src/content/artworks.yaml'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      kind: z.enum(['illustration', 'merch']),
      order: z.number().int(),
      image: image(),
      artist: reference('people'),
      book: reference('books'),
      characters: z.array(reference('characters')).default([]),
    }),
});

const cosplay = defineCollection({
  loader: file('src/content/cosplay.yaml'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number().int(),
      characters: z.array(reference('characters')).min(1),
      cosplayers: z.array(reference('people')).default([]),
      anonymousCosplayers: z.number().int().min(0).default(0),
      photographer: reference('people'),
      description: z.string().optional(),
      photos: z.array(z.object({ src: image(), alt: z.string() })).min(1),
    }),
});

export const collections = { people, books, characters, stories, plans, news, artworks, cosplay };
```

- [ ] **Step 6: Люди и книги**

`src/content/people.yaml`:
```yaml
- id: yoma
  name: Yoma (Yaamoori)
  roles: [artist]
- id: lexiconic
  name: Lexiconic
  roles: [artist]
- id: aristel
  name: Aristel
  roles: [cosplayer]
- id: prostoknopka
  name: Prostoknopka
  roles: [photographer]
```

`src/content/books/povelitel-smerti.md`:
```md
---
title: Повелитель Смерти
kind: cycle
order: 1
cover: ../../assets/covers/cover_povelitel_smerti.png
coverAlt: Обложка книги «Повелитель Смерти»
coverArtist: yoma
progress:
  - label: 1 том
    status: done
  - label: 2 том
    status: in-progress
---

В мире, где власть и божественность переплетаются, Леонхард, Повелитель Смерти, наслаждается поклонением и роскошью. Он — символ величия и силы, но его уверенность в неприкосновенности быстро становится его слабостью. Подобно многим, кто родился с «золотой ложкой во рту», он не замечает, как его окружение погрязло в интригах и предательствах.

С каждым мгновением растёт угроза, о которой он даже не подозревает: за спиной правителя плетутся коварные планы, способные разрушить его мир. Сумеет ли Леонхард сохранить своё величие и понять истинную цену власти, прежде чем будет слишком поздно?

Эта книга погружает читателя в захватывающий сюжет о предательстве, самопознании и борьбе за выживание в мире, где каждый шаг может стать последним.
```

`src/content/books/razorvat-okovy.md`:
```md
---
title: Разорвать Оковы
kind: cycle
order: 2
cover: ../../assets/covers/cover_razorvat_okovi.png
coverAlt: Обложка книги «Разорвать Оковы»
coverArtist: yoma
progress:
  - label: 1 том
    status: in-progress
characterNote: Возраст разных рас в книге считается по расовым особенностям.
---

Тьма… Неужели после смерти нет ничего больше, кроме пустоты и непроглядного мрака? Неужели, когда твое тело прекращает чувствовать что-либо, тебе ничего не остается, кроме как падать… падать в бездонную пропасть своих ошибок и сожалений? О чем ты мог бы думать, оказавшись там? Что ты не успел или не смог сделать при жизни?

Меридиас, например, не смог защитить своего короля и навечно был обречен вертеть эти мысли в своей голове. Неудавшийся рыцарь падшей короны… Но у судьбы были на него другие планы, и ему выпал шанс исправить свою ошибку, подготовив нового короля, истинного наследника престола.
```

`src/content/books/prizrachnaya-simfoniya.md`:
```md
---
title: Призрачная Симфония
kind: standalone
order: 3
cover: ../../assets/covers/cover_prizrachnaya_simfoniya.webp
coverAlt: Обложка книги «Призрачная Симфония»
coverArtist: yoma
progress:
  - status: in-progress
---

Шанталь — талантливая скрипачка, посвятившая себя музыке. Поступив в лучшую музыкальную академию Франции, она мечтает о блестящей карьере. Но впереди её ждут экзамены, и если скрипка и виолончель не вызывают трудностей, то фортепиано становится непреодолимым препятствием.

Почти отчаявшись, Шанталь неожиданно находит надежду в звуках старого рояля, который по ночам играет в заброшенном кабинете академии…
```

`src/content/books/klinok-bedstviya.md`:
```md
---
title: Клинок Бедствия, что пронзает Небо
kind: cycle
order: 4
cover: ../../assets/covers/cover_klinok_bedstviya.jpg
coverAlt: Обложка книги «Клинок Бедствия, что пронзает Небо»
coverArtist: lexiconic
progress:
  - label: 1 том
    status: in-progress
---

Цзай Хуэй — молодой демон, выращенный в клане собственной матери как раб. Унижения, побои, годы подавленной боли — всё это копилось в нём до того дня, когда чаша терпения переполнилась. В одну ночь он уничтожает клан и всех его жителей, впервые обретая свободу.

Но свобода, оплаченная кровью, не приносит покоя.

Теперь его путь — это бегство и поиск. Найти отца. Выжить в мире заклинателей, для которых он — чудовище, ошибка природы, тварь, не достойная существования.

Однако мир не делится лишь на палачей и жертв. Даже среди тех, кто поклялся истреблять демонов, найдутся те, кто осмелится увидеть в нём не монстра — а живое существо.

И, возможно, именно это изменит всё.
```

- [ ] **Step 7: Персонажи (28 записей)**

`src/content/characters.yaml`:
```yaml
# Повелитель Смерти
- { id: povelitel-smerti/leonhard, name: Леонхард, book: povelitel-smerti, order: 1, age: 21 год, role: Повелитель Смерти }
- { id: povelitel-smerti/dominik, name: Доминик, book: povelitel-smerti, order: 2, age: 25 лет, role: Каратель }
- { id: povelitel-smerti/rozariya, name: Розария, book: povelitel-smerti, order: 3, age: 19 лет, role: дочь Пожирателя Душ }
- { id: povelitel-smerti/ayzek, name: Айзек, book: povelitel-smerti, order: 4, age: 23 года, role: личный раб Повелителя Смерти }
- { id: povelitel-smerti/gao, name: Гао, book: povelitel-smerti, order: 5, age: 23 года, role: отборный военный раб }
- { id: povelitel-smerti/ryuo, name: Рюо, book: povelitel-smerti, order: 6, age: 23 года, role: отборный военный раб }
- { id: povelitel-smerti/sua, name: Суа, book: povelitel-smerti, order: 7, age: 25 лет, role: отборный военный раб }
- { id: povelitel-smerti/kota, name: Кота, book: povelitel-smerti, order: 8, age: 10 лет, role: раб }
- { id: povelitel-smerti/kress, name: Крэсс, book: povelitel-smerti, order: 9, role: раб }
- { id: povelitel-smerti/avgust, name: Август, book: povelitel-smerti, order: 10, role: Пожиратель Душ }
- { id: povelitel-smerti/estel, name: Эстель, book: povelitel-smerti, order: 11, role: дочь первого в истории Повелителя Смерти }
- { id: povelitel-smerti/vesterian, name: Вестериан, book: povelitel-smerti, order: 12, role: второй в истории Повелитель Смерти }
# Разорвать Оковы
- { id: razorvat-okovy/el-dabord, name: "Эль Д'Аборд", book: razorvat-okovy, order: 1, age: 14 лет, role: демон }
- { id: razorvat-okovy/meridias, name: Меридиас, book: razorvat-okovy, order: 2, age: 25 лет, role: человек }
- { id: razorvat-okovy/leyla, name: Лейла, book: razorvat-okovy, order: 3, age: 20 лет, role: эльфийка }
- { id: razorvat-okovy/shikat, name: Шикат, book: razorvat-okovy, order: 4, age: 23 года, role: дракон }
- { id: razorvat-okovy/avgust, name: Август, book: razorvat-okovy, order: 5, role: человек }
- { id: razorvat-okovy/malfas-dabord, name: "Малфас Д'Аборд", book: razorvat-okovy, order: 6, role: демон }
- { id: razorvat-okovy/revenar-dabord, name: "Ревенар Д'Аборд", book: razorvat-okovy, order: 7, role: демонесса }
- { id: razorvat-okovy/valaris-dabord, name: "Валарис Д'Аборд", book: razorvat-okovy, order: 8, age: 16 лет, role: демон }
- { id: razorvat-okovy/violanta-dabord, name: "Виоланта Д'Аборд", book: razorvat-okovy, order: 9, age: 13 лет, role: демонесса }
- { id: razorvat-okovy/elorian-dabord, name: "Элориан Д'Аборд", book: razorvat-okovy, order: 10, age: 12 лет, role: демон }
# Призрачная Симфония
- { id: prizrachnaya-simfoniya/shantal, name: Шанталь, book: prizrachnaya-simfoniya, order: 1, age: 16 лет }
- { id: prizrachnaya-simfoniya/pyer, name: Пьер, book: prizrachnaya-simfoniya, order: 2, age: 17 лет }
- { id: prizrachnaya-simfoniya/eloiza, name: Элоиза, book: prizrachnaya-simfoniya, order: 3, age: 17 лет }
- { id: prizrachnaya-simfoniya/etyen, name: Этьен, book: prizrachnaya-simfoniya, order: 4, age: 17 лет }
- { id: prizrachnaya-simfoniya/zhan, name: Жан, book: prizrachnaya-simfoniya, order: 5, age: 14 лет }
- { id: prizrachnaya-simfoniya/zherom, name: Жером, book: prizrachnaya-simfoniya, order: 6, age: 64 года }
```

- [ ] **Step 8: Рассказы и планы**

`src/content/stories.yaml`:
```yaml
- { id: poka-dogoraet-detstvo, order: 1, title: "Пока догорает детство или Сирота при живых родителях", cover: ../assets/stories/story_childhood.jpg, coverAlt: "Обложка рассказа «Пока догорает детство»" }
- { id: naslednik-chuzhikh-zemel, order: 2, title: "Наследник чужих земель или Я говорю на чужих языках", cover: ../assets/stories/story_heir.jpg, coverAlt: "Обложка рассказа «Наследник чужих земель»" }
- { id: chetyrnadtsataya-vesna, order: 3, title: "Четырнадцатая весна", cover: ../assets/stories/story_fourteenth_spring.jpg, coverAlt: "Обложка рассказа «Четырнадцатая весна»" }
- { id: inkvizitor, order: 4, title: "Инквизитор или Суд над судьей", cover: ../assets/stories/story_inquisitor.jpg, coverAlt: "Обложка рассказа «Инквизитор»" }
- { id: vdova-grafa, order: 5, title: "Вдова графа", cover: ../assets/stories/story_widow.jpg, coverAlt: "Обложка рассказа «Вдова графа»" }
- { id: chay-dlya-gospodina, order: 6, title: "Чай для господина", cover: ../assets/stories/story_tea.jpg, coverAlt: "Обложка рассказа «Чай для господина»" }
- { id: bal-mesti, order: 7, title: "Бал мести в поместье герцога или Четверть до полуночи", cover: ../assets/stories/story_revenge_ball.jpg, coverAlt: "Обложка рассказа «Бал мести в поместье герцога»" }
- { id: ya-ne-uspela, order: 8, title: "Я не успела", cover: ../assets/stories/story_not_in_time.jpg, coverAlt: "Обложка рассказа «Я не успела»" }
- { id: bitoe-steklo, order: 9, title: "Битое стекло", cover: ../assets/stories/story_broken_glass.jpg, coverAlt: "Обложка рассказа «Битое стекло»" }
- { id: kogda-padali-zvezdy, order: 10, title: "Когда падали звёзды", cover: ../assets/stories/story_falling_stars.jpg, coverAlt: "Обложка рассказа «Когда падали звёзды»" }
```

`src/content/plans.yaml`:
```yaml
- { id: siberitskaya-imperiya, group: series, order: 1, title: Сиберитская Империя, note: планируется 7 томов }
- { id: urok-istorii, group: standalone, order: 2, title: Урок истории }
- { id: zakat, group: standalone, order: 3, title: Закат }
- { id: shakhmatnaya-partiya, group: standalone, order: 4, title: Шахматная партия }
- { id: velikiy-siyelu, group: standalone, order: 5, title: Великий Сийелу }
- { id: ostrov-vsedozvolennosti, group: standalone, order: 6, title: Остров вседозволенности }
- { id: serdtse-eskadora, group: standalone, order: 7, title: Сердце Эскадора }
- { id: kultist, group: standalone, order: 8, title: Культист }
- { id: chernaya-liliya, group: story, order: 9, title: Черная лилия }
- { id: virus, group: story, order: 10, title: Вирус }
- { id: nebesnaya-sineva, group: story, order: 11, title: Небесная синева }
- { id: kislotnyy-dozhd, group: story, order: 12, title: Кислотный дождь }
- { id: dulo-voyny, group: story, order: 13, title: Дуло войны }
- { id: posobie-po-ubiystvu, group: story, order: 14, title: Пособие по убийству }
```

- [ ] **Step 9: Новости**

`src/content/news/pechatnoe-izdanie.md`:
```md
---
title: "Печатное издание «Повелителя Смерти»"
order: 1
image: ../../assets/news/news_povelitel_smerti_print.jpg
imageAlt: Обложка печатного издания первого тома «Повелителя Смерти»
imageArtist: lexiconic
---

Идёт работа над выпуском печатного издания первого тома «Повелителя Смерти».

На изображении — обложка томика.
```

`src/content/news/poisk-betariderov.md`:
```md
---
title: Поиск бетаридеров
order: 2
---

Ищу бетаридеров для произведений «Повелитель Смерти, 1 том» и «Призрачная Симфония».

Если хотите прочитать эти книги раньше других и поделиться своими впечатлениями, напишите мне.

- Почта: [adaastarta21@gmail.com](mailto:adaastarta21@gmail.com)
- Telegram-канал: [Хроники Ады Астарты](https://t.me/adaastartabooks)
```

- [ ] **Step 10: Иллюстрации, мерч и косплей**

`src/content/artworks.yaml`:
```yaml
- { id: leonhard-detskaya, order: 1, kind: illustration, title: Леонхард со своей детской версией, image: ../assets/art/art_leonhard.png, artist: yoma, book: povelitel-smerti, characters: [povelitel-smerti/leonhard] }
- { id: ayzek-detskaya, order: 2, kind: illustration, title: Айзек со своей детской версией, image: ../assets/art/art_isaac.png, artist: yoma, book: povelitel-smerti, characters: [povelitel-smerti/ayzek] }
- { id: rozariya-detskaya, order: 3, kind: illustration, title: Розария со своей детской версией, image: ../assets/art/art_rosaria.webp, artist: yoma, book: povelitel-smerti, characters: [povelitel-smerti/rozariya] }
- { id: dominik-detskaya, order: 4, kind: illustration, title: Доминик со своей детской версией, image: ../assets/art/art_dominic.png, artist: yoma, book: povelitel-smerti, characters: [povelitel-smerti/dominik] }
- { id: gao-ryuo-detskie, order: 5, kind: illustration, title: Гао и Рюо со своими детскими версиями, image: ../assets/art/art_gao_ryuo.webp, artist: yoma, book: povelitel-smerti, characters: [povelitel-smerti/gao, povelitel-smerti/ryuo] }
- { id: freska-dominik-sua, order: 6, kind: illustration, title: Фреска с персонажами Доминик и Суа, image: ../assets/art/art_fresco_dominic_sua.jpg, artist: yoma, book: povelitel-smerti, characters: [povelitel-smerti/dominik, povelitel-smerti/sua] }
- { id: kress-kota-dom, order: 7, kind: illustration, title: "Крэсс и Кота в своём доме, версия 2", image: ../assets/art/art_kress_kota_home_v2.webp, artist: yoma, book: povelitel-smerti, characters: [povelitel-smerti/kress, povelitel-smerti/kota] }
- { id: leonhard-chb, order: 8, kind: illustration, title: Леонхард ч/б, image: ../assets/art/art_leonhard_bw.png, artist: lexiconic, book: povelitel-smerti, characters: [povelitel-smerti/leonhard] }
- { id: dominik-chb, order: 9, kind: illustration, title: Доминик ч/б, image: ../assets/art/art_dominic_bw.png, artist: lexiconic, book: povelitel-smerti, characters: [povelitel-smerti/dominik] }
- { id: rozariya-chb, order: 10, kind: illustration, title: Розария ч/б, image: ../assets/art/art_rosaria_bw.jpg, artist: lexiconic, book: povelitel-smerti, characters: [povelitel-smerti/rozariya] }
- { id: el-dabord, order: 11, kind: illustration, title: "Эль Д'Аборд", image: ../assets/art/art_el_dabord.png, artist: yoma, book: razorvat-okovy, characters: [razorvat-okovy/el-dabord] }
- { id: meridias, order: 12, kind: illustration, title: Меридиас, image: ../assets/art/art_meridias.jpg, artist: yoma, book: razorvat-okovy, characters: [razorvat-okovy/meridias] }
- { id: leyla, order: 13, kind: illustration, title: Лейла, image: ../assets/art/art_leyla.jpg, artist: yoma, book: razorvat-okovy, characters: [razorvat-okovy/leyla] }
- { id: shikat, order: 14, kind: illustration, title: Шикат, image: ../assets/art/art_shikat.webp, artist: yoma, book: razorvat-okovy, characters: [razorvat-okovy/shikat] }
- { id: zakladka-leonhard, order: 15, kind: merch, title: Закладка для книги от Леонхарда, image: ../assets/merch/bookmark_leonhard.png, artist: yoma, book: povelitel-smerti, characters: [povelitel-smerti/leonhard] }
- { id: zakladka-dominik, order: 16, kind: merch, title: Закладка для книги от Доминика, image: ../assets/merch/bookmark_dominic.png, artist: yoma, book: povelitel-smerti, characters: [povelitel-smerti/dominik] }
- { id: zakladka-rozariya, order: 17, kind: merch, title: Закладка для книги от Розарии, image: ../assets/merch/bookmark_rosaria.png, artist: yoma, book: povelitel-smerti, characters: [povelitel-smerti/rozariya] }
```

`src/content/cosplay.yaml` (группировка по составу персонажей — подтверждается у Ады, открытый вопрос 5 спеки):
```yaml
- id: leonhard
  title: Леонхард
  order: 1
  characters: [povelitel-smerti/leonhard]
  cosplayers: [aristel]
  anonymousCosplayers: 0
  photographer: prostoknopka
  photos:
    - { src: ../assets/cosplay/cosplay_leonhard_1.jpg, alt: "Леонхард — косплей Aristel, фото Prostoknopka, кадр 1" }
    - { src: ../assets/cosplay/cosplay_leonhard_2.jpg, alt: "Леонхард — косплей Aristel, фото Prostoknopka, кадр 2" }
    - { src: ../assets/cosplay/cosplay_leonhard_3.jpg, alt: "Леонхард — косплей Aristel, фото Prostoknopka, кадр 3" }
    - { src: ../assets/cosplay/cosplay_leonhard_4.webp, alt: "Леонхард — косплей Aristel, фото Prostoknopka, кадр 4" }
- id: leonhard-i-ayzek
  title: Леонхард и Айзек
  order: 2
  characters: [povelitel-smerti/leonhard, povelitel-smerti/ayzek]
  cosplayers: [aristel]
  anonymousCosplayers: 1
  photographer: prostoknopka
  photos:
    - { src: ../assets/cosplay/cosplay_leonhard_ayzek_1.webp, alt: "Леонхард и Айзек — фото Prostoknopka, кадр 1" }
    - { src: ../assets/cosplay/cosplay_leonhard_ayzek_2.webp, alt: "Леонхард и Айзек — фото Prostoknopka, кадр 2" }
    - { src: ../assets/cosplay/cosplay_leonhard_ayzek_3.webp, alt: "Леонхард и Айзек — фото Prostoknopka, кадр 3" }
- id: ayzek
  title: Айзек
  order: 3
  characters: [povelitel-smerti/ayzek]
  cosplayers: []
  anonymousCosplayers: 1
  photographer: prostoknopka
  photos:
    - { src: ../assets/cosplay/cosplay_ayzek_1.jpg, alt: "Айзек — фото Prostoknopka, кадр 1" }
    - { src: ../assets/cosplay/cosplay_ayzek_2.webp, alt: "Айзек — фото Prostoknopka, кадр 2" }
```

- [ ] **Step 11: Тексты сайта `src/data/site.ts`**

```ts
import type { LinkItem } from '../lib/types';

export const site = {
  author: 'Ада Астарта',
  kicker: 'Хроники тьмы и шёлка',
  tagline:
    'Там, где шпили соборов встречаются с крышами пагод, а свечи горят рядом с бумажными фонарями, — начинаются мои истории.',
  about: [
    'Меня зовут Ада Астарта. Я — автор художественной прозы, увлечённая созданием литературных миров, в которых фантазия обретает собственную историю, а за внешней красотой нередко скрываются тайны, противоречия и человеческие страсти.',
    'В моём творчестве особое место занимают фэнтези, готическая эстетика и психологическая проза. Меня привлекают сложные характеры, неоднозначные судьбы, тонкая игра чувств и вечное противостояние света и тьмы. Я ценю выразительный литературный язык, внимание к деталям и ту особую атмосферу, в которой каждая мелочь становится частью большой истории.',
    'Мне близко искусство создавать не просто сюжеты, но целые вселенные — со своей историей, культурой, традициями и законами. Я стремлюсь наделять своих героев глубиной, а их поступки — смыслом, оставляя читателю пространство для собственных суждений.',
    'Я верю, что настоящая история не заканчивается последней страницей. Она продолжает жить в мыслях, воспоминаниях и чувствах тех, кому однажды довелось стать её частью.',
  ],
  collaboration:
    'Открыта для сотрудничества с художниками, книжными блоггерами, бетаридерами, косплеерами, а так же другими авторами и творческими деятелями.',
  storiesNote:
    'В рассказах я целенаправленно не даю персонажам имён, чтобы читатель смог провести параллель с собой, если таковая имеется.',
  galleryNote: 'Здесь я собираю всё, что дополняет книги и рассказы.',
  email: 'adaastarta21@gmail.com',
  telegram: { label: 'Хроники Ады Астарты', href: 'https://t.me/adaastartabooks' },
  readPlatforms: [
    { label: 'Author.Today', host: 'author.today', href: 'https://author.today/u/adaastarta21' },
    { label: 'Литнет', host: 'litnet.com', href: 'https://litnet.com/ru/ada-astarta-u11872622' },
    { label: 'Книга фанфиков', host: 'ficbook.net', href: 'https://ficbook.net/authors/019326ca-29cb-761e-b914-312dd94d727e' },
    { label: 'Wattpad', host: 'wattpad.com', href: 'https://www.wattpad.com/user/AdaAstarta' },
  ] satisfies LinkItem[],
  socials: [
    { label: 'Telegram-канал', host: 't.me', href: 'https://t.me/adaastartabooks' },
    { label: 'Инстаграм', host: 'instagram.com', href: 'https://www.instagram.com/book_.ada.astarta._21/' },
    { label: 'ВКонтакте', host: 'vk.ru', href: 'https://vk.ru/club224806141' },
    { label: 'Bookstage', host: 'bookstage.art', href: 'https://bookstage.art/ada_astarta_21' },
  ] satisfies LinkItem[],
};
```

- [ ] **Step 12: Доступ к данным `src/lib/data.ts`**

```ts
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { byOrder, characterBookId, sortCharacters } from './content';

export type Book = CollectionEntry<'books'>;
export type Character = CollectionEntry<'characters'>;
export type Artwork = CollectionEntry<'artworks'>;
export type Shoot = CollectionEntry<'cosplay'>;
export type Person = CollectionEntry<'people'>;
export type Story = CollectionEntry<'stories'>;
export type Plan = CollectionEntry<'plans'>;
export type News = CollectionEntry<'news'>;

export async function getBooks(): Promise<Book[]> {
  return (await getCollection('books')).sort(byOrder);
}

export async function getBook(id: string): Promise<Book> {
  const book = await getEntry('books', id);
  if (!book) throw new Error(`Unknown book: ${id}`);
  return book;
}

export async function getCharacters(bookId?: string): Promise<Character[]> {
  const [books, all] = await Promise.all([getBooks(), getCollection('characters')]);
  const order = new Map(books.map((b) => [b.id, b.data.order]));
  return sortCharacters(all.filter((c) => !bookId || c.data.book.id === bookId), order);
}

export async function getPeopleList(): Promise<Person[]> {
  return (await getCollection('people')).sort((a, b) => a.data.name.localeCompare(b.data.name));
}

export async function getPeople(): Promise<Map<string, Person>> {
  return new Map((await getPeopleList()).map((p) => [p.id, p]));
}

export const getArtworks = async (): Promise<Artwork[]> => (await getCollection('artworks')).sort(byOrder);
export const getShoots = async (): Promise<Shoot[]> => (await getCollection('cosplay')).sort(byOrder);
export const getStories = async (): Promise<Story[]> => (await getCollection('stories')).sort(byOrder);
export const getPlans = async (): Promise<Plan[]> => (await getCollection('plans')).sort(byOrder);
export const getNews = async (): Promise<News[]> => (await getCollection('news')).sort(byOrder);

export const artworksOf = (list: Artwork[], characterId: string): Artwork[] =>
  list.filter((a) => a.data.characters.some((c) => c.id === characterId));
export const shootsOf = (list: Shoot[], characterId: string): Shoot[] =>
  list.filter((s) => s.data.characters.some((c) => c.id === characterId));
export const shootsOfBook = (list: Shoot[], bookId: string): Shoot[] =>
  list.filter((s) => s.data.characters.some((c) => characterBookId(c.id) === bookId));

let validation: Promise<void> | undefined;

/** Fails the build if any reference between collections points nowhere. Runs once per build. */
export function ensureValidContent(): Promise<void> {
  validation ??= validateContent();
  return validation;
}

async function validateContent(): Promise<void> {
  const [books, characters, people, artworks, shoots, news] = await Promise.all([
    getCollection('books'), getCollection('characters'), getCollection('people'),
    getCollection('artworks'), getCollection('cosplay'), getCollection('news'),
  ]);
  const bookIds = new Set(books.map((b) => b.id));
  const characterIds = new Set(characters.map((c) => c.id));
  const personIds = new Set(people.map((p) => p.id));
  const problems: string[] = [];
  const need = (ids: Set<string>, id: string, where: string) => {
    if (!ids.has(id)) problems.push(`${where} → ${id}`);
  };

  for (const b of books) need(personIds, b.data.coverArtist.id, `books/${b.id}.coverArtist`);
  for (const c of characters) {
    need(bookIds, c.data.book.id, `characters/${c.id}.book`);
    if (characterBookId(c.id) !== c.data.book.id) problems.push(`characters/${c.id}: id must start with "${c.data.book.id}/"`);
  }
  for (const a of artworks) {
    need(personIds, a.data.artist.id, `artworks/${a.id}.artist`);
    need(bookIds, a.data.book.id, `artworks/${a.id}.book`);
    for (const r of a.data.characters) need(characterIds, r.id, `artworks/${a.id}.characters`);
  }
  for (const s of shoots) {
    need(personIds, s.data.photographer.id, `cosplay/${s.id}.photographer`);
    for (const r of s.data.cosplayers) need(personIds, r.id, `cosplay/${s.id}.cosplayers`);
    for (const r of s.data.characters) need(characterIds, r.id, `cosplay/${s.id}.characters`);
  }
  for (const n of news) if (n.data.imageArtist) need(personIds, n.data.imageArtist.id, `news/${n.id}.imageArtist`);

  if (problems.length > 0) throw new Error(`Broken content references:\n${problems.join('\n')}`);
}
```

- [ ] **Step 13: Проверить схемы**

Run: `fnm exec --using=24 npx.cmd astro sync && fnm exec --using=24 npm.cmd run check && fnm exec --using=24 npx.cmd vitest run`
Expected: `astro sync` без ошибок схем; `0 errors`; все юнит-тесты PASS. Ссылки между коллекциями проверяются при сборке страниц (Task 4).

- [ ] **Step 14: Commit**

```bash
git add src/content.config.ts src/content src/data src/lib tests/unit/content.test.ts
git commit -m "feat: content collections with migrated texts, characters, art and cosplay" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Дизайн-система, общий макет, шапка и подвал

**Files:**
- Create: `src/styles/global.css`, `src/styles/components.css`, `src/layouts/BaseLayout.astro`, `src/components/{Header,Footer,Breadcrumbs,PageHeader,LaceDivider,PlatformLinks}.astro`, `src/scripts/{lifecycle,header,main}.ts`, `playwright.config.ts`
- Modify: `src/pages/index.astro` (временная главная на BaseLayout)
- Test: `tests/unit/header.test.ts`, `tests/e2e/layout.spec.ts`

**Interfaces:**
- Consumes: `site`, `routes`, `url`, `ensureValidContent`, `Crumb`, `LinkItem`.
- Produces:
  - `BaseLayout` с пропсами `{ title?: string; description?: string; page?: 'home' | 'inner' }`; ставит `body[data-page]`.
  - `onPage(init: () => (() => void) | void): void`.
  - `nextHeaderState(prevY, y, current, threshold?)`.
  - Компоненты `PageHeader { title; lead?; crumbs: Crumb[] }`, `Breadcrumbs { items: Crumb[] }`, `LaceDivider`, `PlatformLinks { items: readonly LinkItem[] }`.
  - CSS-классы `.panel`, `.btn`, `.chip`, `.icon-button`, `.kicker`, `.muted`, `.lead`, `.prose`, сетки карточек.
  - `src/scripts/main.ts` — единственная клиентская точка входа. Следующие задачи дописывают в неё строки.

- [ ] **Step 1: Падающий тест поведения шапки**

`tests/unit/header.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { nextHeaderState } from '../../src/scripts/header';

describe('nextHeaderState', () => {
  it('always shows the header near the top', () => {
    expect(nextHeaderState(300, 40, 'hidden')).toBe('shown');
  });
  it('hides on scroll down and shows on scroll up', () => {
    expect(nextHeaderState(400, 460, 'shown')).toBe('hidden');
    expect(nextHeaderState(460, 400, 'hidden')).toBe('shown');
  });
  it('ignores tiny scroll jitter', () => {
    expect(nextHeaderState(400, 404, 'shown')).toBe('shown');
  });
});
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/header.test.ts`
Expected: FAIL — нет модуля.

- [ ] **Step 2: Клиентские модули жизненного цикла и шапки**

`src/scripts/lifecycle.ts`:
```ts
type Cleanup = () => void;

/** Runs `init` on every page (first load and each ClientRouter navigation) and cleans up before the swap. */
export function onPage(init: () => Cleanup | void): void {
  let cleanup: Cleanup | void;
  document.addEventListener('astro:page-load', () => {
    cleanup?.();
    cleanup = init();
  });
  document.addEventListener('astro:before-swap', () => {
    cleanup?.();
    cleanup = undefined;
  });
}
```

`src/scripts/header.ts`:
```ts
export type HeaderState = 'shown' | 'hidden';

export function nextHeaderState(prevY: number, y: number, current: HeaderState, threshold = 8): HeaderState {
  if (y < 80) return 'shown';
  const dy = y - prevY;
  if (Math.abs(dy) < threshold) return current;
  return dy > 0 ? 'hidden' : 'shown';
}

export function initHeader(): () => void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const button = document.querySelector<HTMLButtonElement>('[data-menu-button]');
  if (!header || !button) return () => {};
  const ac = new AbortController();
  let lastY = window.scrollY;
  let state: HeaderState = 'shown';

  const setOpen = (open: boolean) => {
    button.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('menu-open', open);
  };

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const next = nextHeaderState(lastY, y, state);
    if (next !== state) {
      state = next;
      header.dataset.state = state;
    }
    lastY = y;
  }, { passive: true, signal: ac.signal });
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'), { signal: ac.signal });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  }, { signal: ac.signal });

  return () => {
    ac.abort();
    setOpen(false);
  };
}
```

`src/scripts/main.ts`:
```ts
import { initHeader } from './header';
import { onPage } from './lifecycle';

onPage(initHeader);
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/header.test.ts`
Expected: PASS, 3 теста.

- [ ] **Step 3: Стили `src/styles/global.css`**

```css
:root {
  --night: #070b1d;
  --velvet: #0d1636;
  --velvet-light: #1c2552;
  --gold: #d9b25e;
  --gold-light: #f3d68a;
  --ivory: #efe3c2;
  --lace: #f4f1ea;
  --muted: #b9ac8c;
  --panel: rgb(13 22 54 / 0.82);
  --line: rgb(217 178 94 / 0.32);
  --font-display: 'Old Standard TT', Georgia, serif;
  --font-body: 'PT Serif', Georgia, serif;
  --radius: 14px;
  --container: min(1180px, 100% - 2rem);
  --header-h: 64px;
  --lace-edge: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='10'%3E%3Cpath d='M0 10a10 10 0 0 1 20 0' fill='%23f4f1ea'/%3E%3Ccircle cx='10' cy='6' r='2' fill='%230d1636'/%3E%3C/svg%3E");
  color-scheme: dark;
}

*, *::before, *::after { box-sizing: border-box; }
[hidden] { display: none !important; }
html {
  background: var(--night);
  color: var(--ivory);
  font-family: var(--font-body);
  font-size: 18px;
  line-height: 1.65;
  -webkit-text-size-adjust: 100%;
}
@media (min-width: 900px) { html { font-size: 19px; } }
body { margin: 0; min-height: 100svh; background: transparent; }
img { display: block; max-width: 100%; height: auto; }
a { color: var(--gold-light); text-decoration-color: rgb(217 178 94 / 0.45); text-underline-offset: 0.2em; }
a:hover { color: var(--lace); }
:focus-visible { outline: 2px solid var(--gold-light); outline-offset: 3px; border-radius: 4px; }

h1, h2, h3 { font-family: var(--font-display); font-weight: 700; line-height: 1.15; letter-spacing: 0.02em; color: var(--gold-light); margin: 0 0 0.5em; }
h1 { font-size: clamp(2.2rem, 5vw, 3.6rem); }
h2 { font-size: clamp(1.6rem, 3vw, 2.2rem); }
h3, .h3 { font-size: 1.25rem; }
p { margin: 0 0 1em; }

.kicker { font-family: var(--font-display); font-size: 0.72rem; letter-spacing: 0.4em; text-transform: uppercase; color: var(--gold); }
.muted { color: var(--muted); }
.lead { font-style: italic; font-size: 1.1rem; max-width: 40em; }
.prose p { max-width: 42em; }
.visually-hidden { position: absolute !important; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.skip-link { position: absolute; left: 1rem; top: -3rem; z-index: 100; padding: 0.4rem 0.8rem; border-radius: 6px; background: var(--gold); color: var(--night); }
.skip-link:focus { top: 1rem; }

.page { width: var(--container); margin: 0 auto; padding: calc(var(--header-h) + 2rem) 0 4rem; }
body[data-page='home'] .page { padding-top: var(--header-h); }

.panel { position: relative; margin-block: 2rem; padding: clamp(1.2rem, 3vw, 2.2rem); border: 1px solid var(--line); border-radius: var(--radius); background: var(--panel); backdrop-filter: blur(6px); }
.panel::before { content: ''; position: absolute; left: 14px; right: 14px; top: -9px; height: 10px; background: var(--lace-edge) repeat-x; opacity: 0.85; pointer-events: none; }

.btn { position: relative; display: inline-flex; align-items: center; gap: 0.5em; padding: 0.65em 1.4em; border: 1px solid var(--gold); border-radius: 999px; background: rgb(13 22 54 / 0.6); color: var(--gold-light); font-family: var(--font-display); font-size: 0.78rem; letter-spacing: 0.25em; text-transform: uppercase; text-decoration: none; cursor: pointer; }
.btn:hover { background: rgb(217 178 94 / 0.12); color: var(--lace); }
.icon-button { display: inline-grid; place-items: center; width: 2.6rem; height: 2.6rem; border: 1px solid rgb(217 178 94 / 0.5); border-radius: 50%; background: rgb(7 11 29 / 0.6); color: var(--gold-light); font-size: 1.05rem; cursor: pointer; }
.icon-button:hover { background: rgb(217 178 94 / 0.15); }
.icon-button[aria-pressed='false'] { opacity: 0.55; }
.chips { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-block: 0.8rem; }
.chip { padding: 0.3em 0.9em; border: 1px solid rgb(217 178 94 / 0.5); border-radius: 999px; background: transparent; color: var(--ivory); font: inherit; font-size: 0.8rem; cursor: pointer; }
.chip[aria-pressed='true'] { border-color: var(--gold); background: var(--gold); color: var(--night); }

.lace-divider { position: relative; display: flex; align-items: center; justify-content: center; max-width: 420px; margin: 1.2rem auto 2rem; color: var(--lace); }
.lace-divider svg { width: 100%; height: 18px; overflow: visible; }
.lace-divider path { fill: none; stroke: currentColor; stroke-width: 1.2; vector-effect: non-scaling-stroke; opacity: 0.8; }
.lace-glyph { position: absolute; color: var(--gold); font-size: 0.9rem; text-shadow: 0 0 10px var(--night); }

.site-header { position: fixed; inset: 0 0 auto; z-index: 50; display: flex; align-items: center; gap: 1rem; height: var(--header-h); padding: 0 clamp(1rem, 3vw, 2rem); border-bottom: 1px solid rgb(217 178 94 / 0.2); background: linear-gradient(180deg, rgb(7 11 29 / 0.92), rgb(7 11 29 / 0.6)); backdrop-filter: blur(8px); transition: transform 0.35s ease; }
.site-header[data-state='hidden'] { transform: translateY(-100%); }
.brand { color: var(--gold-light); font-family: var(--font-display); font-size: 1.15rem; letter-spacing: 0.08em; text-decoration: none; white-space: nowrap; }
.site-nav ul { display: flex; gap: 1.1rem; margin: 0; padding: 0; list-style: none; }
.site-nav a { color: var(--ivory); font-family: var(--font-display); font-size: 0.72rem; letter-spacing: 0.18em; text-transform: uppercase; text-decoration: none; }
.site-nav a[aria-current='page'], .site-nav a:hover { color: var(--gold-light); }
.header-tools { display: flex; align-items: center; gap: 0.5rem; margin-left: auto; }
.menu-button { display: none; }
.menu-icon, .menu-icon::before, .menu-icon::after { display: block; width: 18px; height: 2px; background: currentColor; content: ''; }
.menu-icon::before { transform: translateY(-6px); }
.menu-icon::after { transform: translateY(4px); }
@media (max-width: 1099px) {
  .menu-button { display: inline-grid; }
  .site-nav { position: fixed; inset: var(--header-h) 0 0; display: none; padding: 2rem; overflow-y: auto; background: rgb(7 11 29 / 0.97); }
  html.menu-open .site-nav { display: block; }
  .site-nav ul { flex-direction: column; gap: 1.4rem; }
  .site-nav a { font-size: 1rem; }
}
@media (min-width: 1100px) {
  .site-nav { margin-left: auto; }
  .header-tools { margin-left: 0; }
}

.site-footer { border-top: 1px solid rgb(217 178 94 / 0.2); background: rgb(7 11 29 / 0.85); }
.footer-inner { display: grid; gap: 0.6rem; justify-items: center; width: var(--container); margin: 0 auto; padding: 2.5rem 0; text-align: center; }
.footer-socials { display: flex; flex-wrap: wrap; justify-content: center; gap: 1rem; margin: 0; padding: 0; list-style: none; }
```

- [ ] **Step 4: Стили `src/styles/components.css`**

```css
.page-header { margin-bottom: 1rem; text-align: center; }
.page-header .lead { margin-inline: auto; }
.breadcrumbs ol { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0 0 1.2rem; padding: 0; color: var(--muted); font-size: 0.8rem; list-style: none; }
.page-header .breadcrumbs ol { justify-content: center; }
.breadcrumbs li + li::before { content: '→'; margin-right: 0.4rem; color: var(--gold); }
.breadcrumbs a { color: var(--ivory); }

.hero { display: grid; gap: 1rem; justify-items: center; place-content: center; min-height: calc(100svh - var(--header-h)); padding: 2rem 0 6rem; text-align: center; }
.hero-title { margin: 0; color: var(--gold-light); font-size: clamp(3rem, 9vw, 6.5rem); text-shadow: 0 0 30px rgb(217 178 94 / 0.35), 0 4px 24px rgb(0 0 0 / 0.8); }
.hero-tagline { max-width: 34em; font-style: italic; text-shadow: 0 2px 12px #000; }
.hero-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 1rem; }

.book-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr)); gap: 2rem 1.5rem; }
.book-card-link { display: block; color: inherit; text-decoration: none; }
.book-card .kicker { display: block; margin-top: 1rem; }
.book-cover { position: relative; overflow: hidden; border-radius: 6px; box-shadow: 0 18px 40px rgb(0 0 0 / 0.5), 0 0 0 1px rgb(217 178 94 / 0.35); }
.book-cover img { width: 100%; aspect-ratio: 2 / 3; object-fit: cover; }
.book-title { margin: 0.4rem 0 0.2rem; font-size: 1.2rem; }
.progress { margin: 0.3rem 0 0; padding: 0; color: var(--muted); font-size: 0.85rem; list-style: none; }
.progress li::before { content: '✦ '; color: var(--gold); }
.book-hero { display: grid; gap: 2rem; }
@media (min-width: 820px) { .book-hero { grid-template-columns: minmax(220px, 360px) minmax(0, 1fr); align-items: start; } }
.book-cover-large { width: 100%; max-width: 360px; margin-inline: auto; }
.plans ul { columns: 2 220px; padding-left: 1.1rem; }

.character-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(170px, 100%), 1fr)); gap: 1.2rem; }
.character-card-link { display: block; height: 100%; color: inherit; text-decoration: none; }
.card-inner { display: grid; gap: 0.6rem; height: 100%; }
.card-face { padding: 0.8rem; border: 1px solid rgb(217 178 94 / 0.35); border-radius: 10px; background: var(--velvet); text-align: center; }
.card-front img { width: 100%; aspect-ratio: 3 / 4; object-fit: cover; border-radius: 6px; }
.monogram { display: grid; place-items: center; aspect-ratio: 3 / 4; border-radius: 6px; background: radial-gradient(circle at 50% 35%, var(--velvet-light), var(--night)); color: var(--gold); font-family: var(--font-display); font-size: 3.4rem; }
.monogram-large { font-size: 7rem; }
.card-name { margin: 0.6rem 0 0; color: var(--gold-light); font-family: var(--font-display); font-size: 1.05rem; }
.card-back { font-size: 0.85rem; }
.card-back p { margin: 0.3rem 0; }
.card-more { color: var(--gold); font-size: 0.8rem; letter-spacing: 0.1em; }

.dossier { display: grid; gap: 2rem; }
@media (min-width: 820px) { .dossier { grid-template-columns: minmax(220px, 380px) 1fr; align-items: start; } }
.dossier-portrait img { border-radius: 10px; box-shadow: 0 0 0 1px rgb(217 178 94 / 0.4), 0 20px 50px rgb(0 0 0 / 0.5); }
.dossier-meta { color: var(--lace); font-size: 1.15rem; }
.dossier-nav { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1rem; margin-top: 2rem; }

.art-grid { margin: 0; padding: 0; columns: 3 240px; column-gap: 1.2rem; list-style: none; }
.art-item { margin: 0 0 1.4rem; break-inside: avoid; }
.art-item img { width: 100%; border-radius: 8px; box-shadow: 0 0 0 1px rgb(217 178 94 / 0.3); }
.art-caption { margin: 0.5rem 0 0; font-size: 0.85rem; }

.shoot-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr)); gap: 1.5rem; }
.shoot-card-link { color: inherit; text-decoration: none; }
.shoot-card img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 8px; }
.shoot-card h3 { margin: 0.7rem 0 0.2rem; }
.credits { font-size: 0.88rem; }
.credits .anon { color: var(--muted); font-style: italic; }

.news-grid { display: grid; gap: 1.5rem; }
.news-card { display: grid; gap: 1.2rem; }
@media (min-width: 760px) { .news-card:has(figure) { grid-template-columns: minmax(0, 300px) 1fr; } }
.news-card figure { margin: 0; }
.news-card img { border-radius: 8px; }
.news-card figcaption { margin-top: 0.4rem; font-size: 0.8rem; }

.story-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(200px, 100%), 1fr)); gap: 1.5rem; padding: 0; list-style: none; }
.story-card img { width: 100%; aspect-ratio: 3 / 4; object-fit: cover; border-radius: 8px; }
.story-title { margin: 0.6rem 0 0; font-size: 1.05rem; }

.teaser { display: grid; gap: 1.5rem; }
@media (min-width: 820px) { .teaser { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; } }
.teaser img { border-radius: 10px; }

.platform-links { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr)); gap: 0.8rem; margin: 0; padding: 0; list-style: none; }
.platform-links a { display: flex; align-items: center; gap: 0.6rem; padding: 0.8rem 1rem; border: 1px solid rgb(217 178 94 / 0.35); border-radius: 10px; background: rgb(7 11 29 / 0.5); text-decoration: none; }
.platform-glyph { color: var(--gold); }
.platform-label { color: var(--gold-light); font-family: var(--font-display); }
.platform-host { margin-left: auto; font-size: 0.75rem; }

.about { display: grid; gap: 2rem; }
@media (min-width: 820px) { .about { grid-template-columns: 300px 1fr; align-items: start; } }
.about-portrait img { border-radius: 50%; box-shadow: 0 0 0 2px var(--gold), 0 0 40px rgb(217 178 94 / 0.25); }
.contact-list { display: grid; gap: 0.6rem; padding: 0; list-style: none; }
.not-found { text-align: center; }
```

- [ ] **Step 5: Компоненты макета**

`src/components/LaceDivider.astro`:
```astro
<div class="lace-divider" aria-hidden="true">
  <svg viewBox="0 0 240 18" preserveAspectRatio="none" focusable="false">
    <path pathLength="1" d="M0 3 H240"></path>
    <path pathLength="1" d="M0 3 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0"></path>
  </svg>
  <span class="lace-glyph">✦</span>
</div>
```

`src/components/Breadcrumbs.astro`:
```astro
---
import type { Crumb } from '../lib/types';

interface Props {
  items: Crumb[];
}

const { items } = Astro.props;
---

<nav class="breadcrumbs" aria-label="Навигационная цепочка">
  <ol>
    {
      items.map((item, i) => (
        <li>
          {item.href && i < items.length - 1 ? <a href={item.href}>{item.label}</a> : <span aria-current="page">{item.label}</span>}
        </li>
      ))
    }
  </ol>
</nav>
```

`src/components/PageHeader.astro`:
```astro
---
import type { Crumb } from '../lib/types';
import Breadcrumbs from './Breadcrumbs.astro';
import LaceDivider from './LaceDivider.astro';

interface Props {
  title: string;
  lead?: string;
  crumbs: Crumb[];
}

const { title, lead, crumbs } = Astro.props;
---

<header class="page-header">
  <Breadcrumbs items={crumbs} />
  <h1 data-reveal="lines">{title}</h1>
  {lead && <p class="lead" data-reveal>{lead}</p>}
  <LaceDivider />
</header>
```

`src/components/PlatformLinks.astro`:
```astro
---
import type { LinkItem } from '../lib/types';

interface Props {
  items: readonly LinkItem[];
}

const { items } = Astro.props;
---

<ul class="platform-links">
  {
    items.map((item) => (
      <li>
        <a href={item.href} target="_blank" rel="noopener">
          <span class="platform-glyph" aria-hidden="true">❖</span>
          <span class="platform-label">{item.label}</span>
          {item.host && <span class="muted platform-host">{item.host}</span>}
          <span aria-hidden="true">→</span>
        </a>
      </li>
    ))
  }
</ul>
```

`src/components/Header.astro`:
```astro
---
import { site } from '../data/site';
import { routes } from '../lib/paths';

const items = [
  { href: routes.about(), label: 'Об авторе' },
  { href: routes.books(), label: 'Книги' },
  { href: routes.characters(), label: 'Персонажи' },
  { href: routes.stories(), label: 'Рассказы' },
  { href: routes.gallery(), label: 'Галерея' },
  { href: routes.cosplay(), label: 'Косплей' },
  { href: routes.news(), label: 'Новости' },
  { href: routes.contacts(), label: 'Контакты' },
];
const current = Astro.url.pathname;
---

<header class="site-header" data-header>
  <a class="brand" href={routes.home()}>{site.author}</a>
  <nav class="site-nav" id="site-nav" aria-label="Основное меню">
    <ul>
      {
        items.map((item) => (
          <li>
            <a href={item.href} aria-current={current.startsWith(item.href) ? 'page' : undefined}>
              {item.label}
            </a>
          </li>
        ))
      }
    </ul>
  </nav>
  <div class="header-tools">
    <button class="icon-button menu-button" type="button" aria-expanded="false" aria-controls="site-nav" data-menu-button>
      <span class="visually-hidden">Меню</span>
      <span class="menu-icon" aria-hidden="true"></span>
    </button>
  </div>
</header>
```

`src/components/Footer.astro`:
```astro
---
import { site } from '../data/site';
import { routes } from '../lib/paths';

const year = new Date().getFullYear();
---

<footer class="site-footer">
  <div class="footer-inner">
    <a class="brand" href={routes.home()}>{site.author}</a>
    <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
    <ul class="footer-socials">
      {
        site.socials.map((s) => (
          <li>
            <a href={s.href} target="_blank" rel="noopener">{s.label}</a>
          </li>
        ))
      }
    </ul>
    <p class="muted">© {year} {site.author}</p>
  </div>
</footer>
```

- [ ] **Step 6: `src/layouts/BaseLayout.astro` и временная главная**

```astro
---
import '@fontsource/old-standard-tt/400.css';
import '@fontsource/old-standard-tt/400-italic.css';
import '@fontsource/old-standard-tt/700.css';
import '@fontsource/pt-serif/400.css';
import '@fontsource/pt-serif/400-italic.css';
import '@fontsource/pt-serif/700.css';
import '../styles/global.css';
import '../styles/components.css';
import { ClientRouter } from 'astro:transitions';
import Footer from '../components/Footer.astro';
import Header from '../components/Header.astro';
import { site } from '../data/site';
import { ensureValidContent } from '../lib/data';
import { url } from '../lib/paths';

interface Props {
  title?: string;
  description?: string;
  page?: 'home' | 'inner';
}

const { title, description = site.tagline, page = 'inner' } = Astro.props;
const fullTitle = title ? `${title} — ${site.author}` : `${site.author} — готические романы`;
const canonical = new URL(Astro.url.pathname, Astro.site);
await ensureValidContent();
---

<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{fullTitle}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonical} />
    <link rel="icon" type="image/svg+xml" href={url('/favicon.svg')} />
    <meta property="og:type" content="website" />
    <meta property="og:title" content={fullTitle} />
    <meta property="og:description" content={description} />
    <meta name="theme-color" content="#070b1d" />
    <ClientRouter />
  </head>
  <body data-page={page}>
    <a class="skip-link" href="#main">К содержанию</a>
    <Header />
    <main id="main" class="page">
      <slot />
    </main>
    <Footer />
    <script>
      import '../scripts/main';
    </script>
  </body>
</html>
```

`src/pages/index.astro` (временная, полноценная главная — в Task 6):
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import { site } from '../data/site';
---

<BaseLayout page="home">
  <section class="hero">
    <h1 class="hero-title">{site.author}</h1>
    <p class="hero-tagline">{site.tagline}</p>
  </section>
</BaseLayout>
```

- [ ] **Step 7: Playwright и падающий e2e-тест макета**

```bash
fnm exec --using=24 npx.cmd playwright install chromium
```

`playwright.config.ts`:
```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4321', trace: 'retain-on-failure' },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4321',
    url: 'http://127.0.0.1:4321/',
    timeout: 240_000,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
```

`tests/e2e/layout.spec.ts`:
```ts
import { expect, test } from '@playwright/test';

const SECTIONS = ['Об авторе', 'Книги', 'Персонажи', 'Рассказы', 'Галерея', 'Косплей', 'Новости', 'Контакты'];

test('header lists every section; phones open it with the menu button', async ({ page, isMobile }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Основное меню' });
  if (isMobile) {
    await expect(nav).toBeHidden();
    await page.getByRole('button', { name: 'Меню', exact: true }).click();
  }
  await expect(nav).toBeVisible();
  for (const label of SECTIONS) await expect(nav.getByRole('link', { name: label })).toBeVisible();
});

test('the skip link is the first thing in tab order', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard navigation is a desktop scenario');
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'К содержанию' })).toBeFocused();
});
```

- [ ] **Step 8: Запустить e2e**

Run: `fnm exec --using=24 npx.cmd playwright test tests/e2e/layout.spec.ts`
Expected: PASS — 4 прогона (2 теста × desktop/mobile, один из них пропущен на mobile). Сборка внутри `webServer` проходит, значит и `ensureValidContent` не нашёл битых ссылок.

- [ ] **Step 9: Commit**

```bash
git add src/styles src/layouts src/components src/scripts src/pages/index.astro playwright.config.ts tests package.json package-lock.json
git commit -m "feat: night-velvet design system, base layout, header and footer" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Книги, страницы книг, досье персонажей и фильтр

**Files:**
- Create: `src/components/{BookCard,CharacterCard,ArtworkGrid,ShootCard,Credits,FilterChips}.astro`, `src/scripts/filter.ts`, `src/pages/books/index.astro`, `src/pages/books/[book]/index.astro`, `src/pages/books/[book]/[character].astro`, `src/pages/characters.astro`
- Modify: `src/scripts/main.ts`
- Test: `tests/unit/filter.test.ts`, `tests/e2e/books.spec.ts`

**Interfaces:**
- Consumes: `data.ts`, `content.ts`, `routes`, `PageHeader`, `Breadcrumbs`, `PlatformLinks`.
- Produces:
  - **Компоненты:**
    - `BookCard { book; headingLevel?: 'h2' | 'h3' }` — у обложки `transition:name="cover-<id>"`, на `[data-tilt]` ссылка `data-transition="morph"`;
    - `CharacterCard { character; portrait?; bookTitle? }` с лицевой и оборотной стороной;
    - `ArtworkGrid { artworks; group; filterable? }` — ссылки `a[data-lightbox=<group>][data-caption]` ведут на полноразмерную webp;
    - `ShootCard { shoot }`, `Credits { shoot }`;
    - `FilterChips { group; label; options: { value; label }[] }`.
  - **Разметка фильтра:**
    - область: `[data-filter-scope]`;
    - группа кнопок: `[data-filter-group=<g>]` с кнопками `[data-filter-value]` (значение `all` — сброс);
    - элементы: `[data-filter-item]` с атрибутом `data-filter-<g>="v1 v2"`;
    - заглушка пустого результата: `[data-filter-empty]`.
  - **События** (всплывают до `document`): `ada:filter-before`, `ada:filter-after` с `detail.items: HTMLElement[]`.
  - **`isVisible(values, selected)`.**

- [ ] **Step 1: Падающий тест фильтра**

`tests/unit/filter.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { isVisible } from '../../src/scripts/filter';

describe('isVisible', () => {
  it('shows everything when every group is "all"', () => {
    expect(isVisible({ book: ['a'], artist: ['x'] }, { book: 'all', artist: 'all' })).toBe(true);
  });
  it('requires a match in every group', () => {
    expect(isVisible({ book: ['a'], artist: ['x'] }, { book: 'a', artist: 'y' })).toBe(false);
    expect(isVisible({ book: ['a'], artist: ['x'] }, { book: 'a', artist: 'x' })).toBe(true);
  });
  it('matches any of several values of an item', () => {
    expect(isVisible({ book: ['a', 'b'] }, { book: 'b' })).toBe(true);
  });
  it('hides items that have no value for a filtered group', () => {
    expect(isVisible({}, { book: 'a' })).toBe(false);
  });
});
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/filter.test.ts`
Expected: FAIL — нет модуля.

- [ ] **Step 2: `src/scripts/filter.ts`**

```ts
export function isVisible(values: Record<string, string[]>, selected: Record<string, string>): boolean {
  return Object.entries(selected).every(([group, value]) => value === 'all' || (values[group] ?? []).includes(value));
}

export function initFilters(): () => void {
  const ac = new AbortController();
  for (const scope of document.querySelectorAll<HTMLElement>('[data-filter-scope]')) {
    const groups = [...scope.querySelectorAll<HTMLElement>('[data-filter-group]')];
    const items = [...scope.querySelectorAll<HTMLElement>('[data-filter-item]')];
    const names = groups.map((g) => g.dataset.filterGroup ?? '');
    const selected: Record<string, string> = Object.fromEntries(names.map((n) => [n, 'all']));

    const apply = () => {
      scope.dispatchEvent(new CustomEvent('ada:filter-before', { bubbles: true, detail: { items } }));
      for (const item of items) {
        const values = Object.fromEntries(
          names.map((n) => [n, (item.getAttribute(`data-filter-${n}`) ?? '').split(' ').filter(Boolean)]),
        );
        item.hidden = !isVisible(values, selected);
      }
      const empty = scope.querySelector<HTMLElement>('[data-filter-empty]');
      if (empty) empty.hidden = items.some((i) => !i.hidden);
      scope.dispatchEvent(new CustomEvent('ada:filter-after', { bubbles: true, detail: { items } }));
    };

    scope.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('[data-filter-value]');
      const group = button?.closest<HTMLElement>('[data-filter-group]');
      if (!button || !group || !scope.contains(group)) return;
      selected[group.dataset.filterGroup ?? ''] = button.dataset.filterValue ?? 'all';
      for (const b of group.querySelectorAll('[data-filter-value]')) b.setAttribute('aria-pressed', String(b === button));
      apply();
    }, { signal: ac.signal });
  }
  return () => ac.abort();
}
```

`src/scripts/main.ts` — добавить:
```ts
import { initFilters } from './filter';
onPage(initFilters);
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/filter.test.ts`
Expected: PASS, 4 теста.

- [ ] **Step 3: Компоненты карточек**

`src/components/FilterChips.astro`:
```astro
---
interface Props {
  group: string;
  label: string;
  options: { value: string; label: string }[];
}

const { group, label, options } = Astro.props;
---

<div class="chips" role="group" aria-label={label} data-filter-group={group}>
  <button type="button" class="chip" data-filter-value="all" aria-pressed="true">Все</button>
  {
    options.map((o) => (
      <button type="button" class="chip" data-filter-value={o.value} aria-pressed="false">
        {o.label}
      </button>
    ))
  }
</div>
```

`src/components/BookCard.astro`:
```astro
---
import { Image } from 'astro:assets';
import { KIND_TEXT, progressText } from '../lib/content';
import type { Book } from '../lib/data';
import { routes } from '../lib/paths';

interface Props {
  book: Book;
  headingLevel?: 'h2' | 'h3';
}

const { book, headingLevel = 'h2' } = Astro.props;
const Heading = headingLevel;
---

<article class="book-card" data-reveal>
  <a class="book-card-link" href={routes.book(book.id)} data-transition="morph">
    <div class="book-cover" data-tilt transition:name={`cover-${book.id}`}>
      <Image src={book.data.cover} alt={book.data.coverAlt} width={420} />
      <span class="book-glint" aria-hidden="true"></span>
    </div>
    <span class="kicker">{KIND_TEXT[book.data.kind]}</span>
    <Heading class="book-title">{book.data.title}</Heading>
  </a>
  <ul class="progress">{book.data.progress.map((p) => <li>{progressText(p)}</li>)}</ul>
</article>
```

`src/components/CharacterCard.astro`:
```astro
---
import { Image } from 'astro:assets';
import { characterMeta } from '../lib/content';
import type { Artwork, Character } from '../lib/data';
import { routes } from '../lib/paths';

interface Props {
  character: Character;
  portrait?: Artwork;
  bookTitle?: string;
}

const { character, portrait, bookTitle } = Astro.props;
const meta = characterMeta(character.data);
---

<article class="character-card" data-reveal>
  <a class="character-card-link" href={routes.character(character.id)}>
    <div class="card-inner">
      <div class="card-face card-front">
        {
          portrait ? (
            <Image src={portrait.data.image} alt="" width={360} height={480} fit="cover" />
          ) : (
            <span class="monogram" aria-hidden="true">{character.data.name.charAt(0)}</span>
          )
        }
        <h3 class="card-name">{character.data.name}</h3>
      </div>
      <div class="card-face card-back">
        <p class="card-name" aria-hidden="true">{character.data.name}</p>
        {meta && <p>{meta}</p>}
        {bookTitle && <p class="muted">{bookTitle}</p>}
        <span class="card-more">Досье →</span>
      </div>
    </div>
  </a>
</article>
```

`src/components/ArtworkGrid.astro`:
```astro
---
import { getImage, Image } from 'astro:assets';
import { type Artwork, getPeople } from '../lib/data';
import { routes } from '../lib/paths';

interface Props {
  artworks: Artwork[];
  group: string;
  filterable?: boolean;
}

const { artworks, group, filterable = false } = Astro.props;
const people = await getPeople();
const items = await Promise.all(
  artworks.map(async (art) => {
    const full = await getImage({ src: art.data.image, width: 1600, format: 'webp' });
    return { art, full: full.src, artist: people.get(art.data.artist.id)?.data.name ?? art.data.artist.id };
  }),
);
---

<ul class="art-grid">
  {
    items.map(({ art, full, artist }) => (
      <li
        class="art-item"
        data-reveal
        data-filter-item={filterable ? '' : undefined}
        data-filter-kind={art.data.kind}
        data-filter-book={art.data.book.id}
        data-filter-artist={art.data.artist.id}
      >
        <a href={full} data-lightbox={group} data-caption={`${art.data.title} — художник: ${artist}`}>
          <Image src={art.data.image} alt={art.data.title} width={480} />
        </a>
        <p class="art-caption">
          {art.data.title}
          <br />
          <span class="muted">
            Художник:{" "}
            <a href={routes.person(art.data.artist.id)}>{artist}</a>
          </span>
        </p>
      </li>
    ))
  }
</ul>
```

`src/components/Credits.astro`:
```astro
---
import { cosplayerCredits, cosplayerHeading } from '../lib/content';
import { getPeople, type Shoot } from '../lib/data';
import { routes } from '../lib/paths';

interface Props {
  shoot: Shoot;
}

const { shoot } = Astro.props;
const people = await getPeople();
const named = shoot.data.cosplayers.map((ref) => {
  const person = people.get(ref.id);
  if (!person) throw new Error(`Unknown cosplayer ${ref.id}`);
  return { id: person.id, name: person.data.name };
});
const credits = cosplayerCredits(named, shoot.data.anonymousCosplayers);
const photographer = people.get(shoot.data.photographer.id);
---

<p class="credits">
  <span>
    {cosplayerHeading(credits.length)}:{" "}
    {
      credits.map((c, i) => (
        <Fragment>
          {i > 0 && (i === credits.length - 1 ? ' и ' : ', ')}
          {c.personId ? <a href={routes.person(c.personId)}>{c.label}</a> : <span class="anon">{c.label}</span>}
        </Fragment>
      ))
    }
  </span>
  {
    photographer && (
      <Fragment>
        <br />
        <span>
          Фото:{" "}
          <a href={routes.person(photographer.id)}>{photographer.data.name}</a>
        </span>
      </Fragment>
    )
  }
</p>
```

`src/components/ShootCard.astro`:
```astro
---
import { Image } from 'astro:assets';
import type { Shoot } from '../lib/data';
import { routes } from '../lib/paths';
import Credits from './Credits.astro';

interface Props {
  shoot: Shoot;
}

const { shoot } = Astro.props;
const cover = shoot.data.photos[0];
---

<article class="shoot-card" data-reveal>
  <a class="shoot-card-link" href={routes.shoot(shoot.id)}>
    <Image src={cover.src} alt={cover.alt} width={520} />
    <h3>{shoot.data.title}</h3>
  </a>
  <Credits shoot={shoot} />
</article>
```

- [ ] **Step 4: Страница «Книги» `src/pages/books/index.astro`**

```astro
---
import BookCard from '../../components/BookCard.astro';
import PageHeader from '../../components/PageHeader.astro';
import BaseLayout from '../../layouts/BaseLayout.astro';
import { getBooks, getPlans } from '../../lib/data';
import { routes } from '../../lib/paths';

const [books, plans] = await Promise.all([getBooks(), getPlans()]);
const groups = [
  { key: 'series', label: 'Серии' },
  { key: 'standalone', label: 'Однотомники' },
  { key: 'story', label: 'Рассказы' },
] as const;
---

<BaseLayout title="Книги" description="Книги Ады Астарты: циклы и однотомники, прогресс и планы.">
  <PageHeader title="Книги" crumbs={[{ label: 'Главная', href: routes.home() }, { label: 'Книги' }]} />
  <div class="book-grid">{books.map((book) => <BookCard book={book} />)}</div>
  <section class="panel plans" id="plans" aria-labelledby="plans-title">
    <h2 id="plans-title">Планы</h2>
    {
      groups.map(({ key, label }) => {
        const items = plans.filter((p) => p.data.group === key);
        return (
          items.length > 0 && (
            <div>
              <h3>{label}</h3>
              <ul>
                {items.map((p) => (
                  <li>
                    {p.data.title}
                    {p.data.note && <span class="muted"> ({p.data.note})</span>}
                  </li>
                ))}
              </ul>
            </div>
          )
        );
      })
    }
  </section>
</BaseLayout>
```

- [ ] **Step 5: Страница книги `src/pages/books/[book]/index.astro`**

```astro
---
import { Image } from 'astro:assets';
import { render } from 'astro:content';
import ArtworkGrid from '../../../components/ArtworkGrid.astro';
import Breadcrumbs from '../../../components/Breadcrumbs.astro';
import CharacterCard from '../../../components/CharacterCard.astro';
import PlatformLinks from '../../../components/PlatformLinks.astro';
import ShootCard from '../../../components/ShootCard.astro';
import { site } from '../../../data/site';
import BaseLayout from '../../../layouts/BaseLayout.astro';
import { KIND_TEXT, portraitFor, progressText } from '../../../lib/content';
import { type Book, getArtworks, getBooks, getCharacters, getPeople, getShoots, shootsOfBook } from '../../../lib/data';
import { routes } from '../../../lib/paths';

export async function getStaticPaths() {
  const books = await getBooks();
  return books.map((book) => ({ params: { book: book.id }, props: { book } }));
}

interface Props {
  book: Book;
}

const { book } = Astro.props;
const { Content } = await render(book);
const [characters, artworks, shoots, people] = await Promise.all([
  getCharacters(book.id), getArtworks(), getShoots(), getPeople(),
]);
const illustrations = artworks.filter((a) => a.data.book.id === book.id && a.data.kind === 'illustration');
const merch = artworks.filter((a) => a.data.book.id === book.id && a.data.kind === 'merch');
const bookShoots = shootsOfBook(shoots, book.id);
const coverArtist = people.get(book.data.coverArtist.id);
const readLinks = book.data.readLinks.length > 0 ? book.data.readLinks : site.readPlatforms;
---

<BaseLayout title={book.data.title} description={book.body?.slice(0, 160)}>
  <Breadcrumbs items={[{ label: 'Главная', href: routes.home() }, { label: 'Книги', href: routes.books() }, { label: book.data.title }]} />
  <article class="panel book-hero">
    <div class="book-cover book-cover-large" transition:name={`cover-${book.id}`}>
      <Image src={book.data.cover} alt={book.data.coverAlt} width={560} loading="eager" />
    </div>
    <div>
      <span class="kicker">{KIND_TEXT[book.data.kind]}</span>
      <h1 data-reveal="lines">{book.data.title}</h1>
      {
        coverArtist && (
          <p class="muted">
            Художник обложки:{" "}
            <a href={routes.person(coverArtist.id)}>{coverArtist.data.name}</a>
          </p>
        )
      }
      <div class="prose"><Content /></div>
      <h2 class="h3">Прогресс</h2>
      <ul class="progress">{book.data.progress.map((p) => <li>{progressText(p)}</li>)}</ul>
    </div>
  </article>
  {
    characters.length > 0 && (
      <section class="panel" aria-labelledby="characters-title">
        <h2 id="characters-title">Персонажи</h2>
        {book.data.characterNote && <p class="muted">{book.data.characterNote}</p>}
        <div class="character-grid">
          {characters.map((c) => <CharacterCard character={c} portrait={portraitFor(c.id, artworks)} />)}
        </div>
      </section>
    )
  }
  {
    illustrations.length > 0 && (
      <section class="panel" aria-labelledby="art-title">
        <h2 id="art-title">Иллюстрации</h2>
        <ArtworkGrid artworks={illustrations} group={`book-${book.id}`} />
      </section>
    )
  }
  {
    bookShoots.length > 0 && (
      <section class="panel" aria-labelledby="cosplay-title">
        <h2 id="cosplay-title">Косплей</h2>
        <div class="shoot-grid">{bookShoots.map((s) => <ShootCard shoot={s} />)}</div>
      </section>
    )
  }
  {
    merch.length > 0 && (
      <section class="panel" aria-labelledby="merch-title">
        <h2 id="merch-title">Мерч</h2>
        <ArtworkGrid artworks={merch} group={`merch-${book.id}`} />
      </section>
    )
  }
  <section class="panel" aria-labelledby="read-title">
    <h2 id="read-title">Читать</h2>
    <PlatformLinks items={readLinks} />
  </section>
</BaseLayout>
```

- [ ] **Step 6: Досье `src/pages/books/[book]/[character].astro`**

```astro
---
import { Image } from 'astro:assets';
import ArtworkGrid from '../../../components/ArtworkGrid.astro';
import Breadcrumbs from '../../../components/Breadcrumbs.astro';
import ShootCard from '../../../components/ShootCard.astro';
import BaseLayout from '../../../layouts/BaseLayout.astro';
import { characterBookId, characterMeta, characterSlug, neighbors, portraitFor } from '../../../lib/content';
import { artworksOf, type Character, getArtworks, getBook, getCharacters, getShoots, shootsOf } from '../../../lib/data';
import { routes } from '../../../lib/paths';

export async function getStaticPaths() {
  const characters = await getCharacters();
  return characters.map((character) => {
    const sameBook = characters.filter((c) => c.data.book.id === character.data.book.id);
    const { prev, next } = neighbors(sameBook, character.id);
    return {
      params: { book: characterBookId(character.id), character: characterSlug(character.id) },
      props: { character, prev, next },
    };
  });
}

interface Props {
  character: Character;
  prev?: Character;
  next?: Character;
}

const { character, prev, next } = Astro.props;
const [book, artworks, shoots] = await Promise.all([getBook(character.data.book.id), getArtworks(), getShoots()]);
const portrait = portraitFor(character.id, artworks);
const art = artworksOf(artworks, character.id);
const characterShoots = shootsOf(shoots, character.id);
const meta = characterMeta(character.data);
---

<BaseLayout title={`${character.data.name} — ${book.data.title}`} description={`Досье персонажа ${character.data.name} из книги «${book.data.title}».`}>
  <Breadcrumbs
    items={[
      { label: 'Главная', href: routes.home() },
      { label: 'Книги', href: routes.books() },
      { label: book.data.title, href: routes.book(book.id) },
      { label: character.data.name },
    ]}
  />
  <article class="panel dossier">
    <div class="dossier-portrait">
      {
        portrait ? (
          <Image src={portrait.data.image} alt={portrait.data.title} width={520} loading="eager" />
        ) : (
          <span class="monogram monogram-large" aria-hidden="true">{character.data.name.charAt(0)}</span>
        )
      }
    </div>
    <div>
      <span class="kicker">Досье персонажа</span>
      <h1 data-reveal="lines">{character.data.name}</h1>
      {meta && <p class="dossier-meta">{meta}</p>}
      <p>
        Книга:{" "}
        <a href={routes.book(book.id)}>{book.data.title}</a>
      </p>
      {book.data.characterNote && <p class="muted">{book.data.characterNote}</p>}
    </div>
  </article>
  {
    art.length > 0 && (
      <section class="panel" aria-labelledby="dossier-art-title">
        <h2 id="dossier-art-title">Иллюстрации и мерч</h2>
        <ArtworkGrid artworks={art} group={`character-${characterSlug(character.id)}`} />
      </section>
    )
  }
  {
    characterShoots.length > 0 && (
      <section class="panel" aria-labelledby="dossier-cosplay-title">
        <h2 id="dossier-cosplay-title">Косплей</h2>
        <div class="shoot-grid">{characterShoots.map((s) => <ShootCard shoot={s} />)}</div>
      </section>
    )
  }
  <nav class="dossier-nav" aria-label="Другие персонажи книги">
    {prev ? <a href={routes.character(prev.id)} rel="prev">← {prev.data.name}</a> : <span></span>}
    <a href={routes.book(book.id)}>Все персонажи книги</a>
    {next ? <a href={routes.character(next.id)} rel="next">{next.data.name} →</a> : <span></span>}
  </nav>
</BaseLayout>
```

- [ ] **Step 7: Страница «Персонажи» `src/pages/characters.astro`**

```astro
---
import CharacterCard from '../components/CharacterCard.astro';
import FilterChips from '../components/FilterChips.astro';
import PageHeader from '../components/PageHeader.astro';
import BaseLayout from '../layouts/BaseLayout.astro';
import { portraitFor } from '../lib/content';
import { getArtworks, getBooks, getCharacters } from '../lib/data';
import { routes } from '../lib/paths';

const [books, characters, artworks] = await Promise.all([getBooks(), getCharacters(), getArtworks()]);
const withCharacters = books.filter((b) => characters.some((c) => c.data.book.id === b.id));
---

<BaseLayout title="Персонажи" description="Персонажи книг Ады Астарты.">
  <PageHeader title="Персонажи" lead="Герои всех книг — откройте карточку, чтобы прочитать досье." crumbs={[{ label: 'Главная', href: routes.home() }, { label: 'Персонажи' }]} />
  <div data-filter-scope>
    <FilterChips group="book" label="Книга" options={withCharacters.map((b) => ({ value: b.id, label: b.data.title }))} />
    {
      withCharacters.map((book) => (
        <section class="panel" data-filter-item data-filter-book={book.id} aria-labelledby={`chars-${book.id}`}>
          <h2 id={`chars-${book.id}`}>
            <a href={routes.book(book.id)}>{book.data.title}</a>
          </h2>
          {book.data.characterNote && <p class="muted">{book.data.characterNote}</p>}
          <div class="character-grid">
            {characters
              .filter((c) => c.data.book.id === book.id)
              .map((c) => <CharacterCard character={c} portrait={portraitFor(c.id, artworks)} />)}
          </div>
        </section>
      ))
    }
  </div>
</BaseLayout>
```

- [ ] **Step 8: e2e-тест книг и персонажей**

`tests/e2e/books.spec.ts`:
```ts
import { expect, test } from '@playwright/test';

test('books → book → dossier → back to the book', async ({ page }) => {
  await page.goto('/books/');
  await page.getByRole('link', { name: /Повелитель Смерти/ }).first().click();
  await expect(page).toHaveURL(/\/books\/povelitel-smerti\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Повелитель Смерти');

  await page.locator('.character-grid').getByRole('link', { name: /Леонхард/ }).click();
  await expect(page).toHaveURL(/\/books\/povelitel-smerti\/leonhard\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Леонхард');
  await expect(page.getByText('21 год · Повелитель Смерти')).toBeVisible();

  await page.getByRole('navigation', { name: 'Навигационная цепочка' }).getByRole('link', { name: 'Повелитель Смерти' }).click();
  await expect(page).toHaveURL(/\/books\/povelitel-smerti\/$/);
});

test('a dossier links to the next character of the same book', async ({ page }) => {
  await page.goto('/books/povelitel-smerti/leonhard/');
  await page.getByRole('link', { name: 'Доминик →' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Доминик');
});

test('characters with the same name in two books get two dossiers', async ({ page }) => {
  for (const book of ['povelitel-smerti', 'razorvat-okovy']) {
    const res = await page.goto(`/books/${book}/avgust/`);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Август');
  }
});

test('the characters page filters by book', async ({ page }) => {
  await page.goto('/characters/');
  const chips = page.getByRole('group', { name: 'Книга' });
  await chips.getByRole('button', { name: 'Призрачная Симфония' }).click();
  await expect(page.getByRole('link', { name: /Шанталь/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Леонхард/ })).toBeHidden();
  await chips.getByRole('button', { name: 'Все' }).click();
  await expect(page.getByRole('link', { name: /Леонхард/ })).toBeVisible();
});
```

- [ ] **Step 9: Прогон**

Run: `fnm exec --using=24 npx.cmd vitest run && fnm exec --using=24 npx.cmd playwright test`
Expected: все юнит-тесты PASS; e2e PASS на desktop и mobile.

- [ ] **Step 10: Commit**

```bash
git add src tests
git commit -m "feat: books, book pages, character dossiers and the book filter" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Главная, «Об авторе», рассказы, новости, галерея, люди, контакты, 404

**Files:**
- Create: `src/components/NewsCard.astro`, `src/pages/{about,stories,news,gallery,contacts,404}.astro`, `src/pages/people/[person].astro`
- Modify: `src/pages/index.astro` (полноценная главная)
- Test: `tests/e2e/pages.spec.ts`

**Interfaces:**
- Consumes: компоненты Task 4–5, `data.ts`, `site`.
- Produces:
  - `NewsCard { entry; headingLevel? }` с якорем `id=<id новости>`;
  - на главной: `[data-intro-title]` у `h1`, `[data-intro-fade]` у подзаголовка, девиза и кнопок (нужно для Task 12);
  - якоря рассказов `id=<id>` на `/stories/`;
  - на 404 — кнопка `[data-search-open]`.

- [ ] **Step 1: Падающий e2e-тест страниц**

`tests/e2e/pages.spec.ts`:
```ts
import { expect, test } from '@playwright/test';

const PAGES: [string, string][] = [
  ['/', 'Ада Астарта'],
  ['/about/', 'Об авторе'],
  ['/stories/', 'Рассказы'],
  ['/news/', 'Новости'],
  ['/gallery/', 'Галерея'],
  ['/contacts/', 'Контакты'],
  ['/people/yoma/', 'Yoma (Yaamoori)'],
  ['/people/aristel/', 'Aristel'],
];

for (const [path, heading] of PAGES) {
  test(`${path} renders its heading`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
  });
}

test('an unknown address shows the 404 page', async ({ page }) => {
  const res = await page.goto('/net-takoy-stranicy/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Страница не найдена');
});

test('the gallery filters by artist', async ({ page }) => {
  await page.goto('/gallery/');
  await page.getByRole('group', { name: 'Художник' }).getByRole('button', { name: 'Lexiconic' }).click();
  await expect(page.getByRole('img', { name: 'Леонхард ч/б' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Меридиас' })).toBeHidden();
});

test('contacts offer e-mail and Telegram links', async ({ page }) => {
  await page.goto('/contacts/');
  await expect(page.getByRole('link', { name: 'adaastarta21@gmail.com' }).first()).toHaveAttribute('href', 'mailto:adaastarta21@gmail.com');
  await expect(page.getByRole('link', { name: 'Хроники Ады Астарты' })).toHaveAttribute('href', 'https://t.me/adaastartabooks');
});

test('the home page shows news, books and the cosplay teaser', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Новости' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Призрачная Симфония/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Смотреть фотосет' })).toBeVisible();
});
```

Run: `fnm exec --using=24 npx.cmd playwright test tests/e2e/pages.spec.ts --project=desktop`
Expected: FAIL — страниц ещё нет (404 вместо 200).

- [ ] **Step 2: `src/components/NewsCard.astro`**

```astro
---
import { Image } from 'astro:assets';
import { render } from 'astro:content';
import { getPeople, type News } from '../lib/data';
import { routes } from '../lib/paths';

interface Props {
  entry: News;
  headingLevel?: 'h2' | 'h3';
}

const { entry, headingLevel = 'h3' } = Astro.props;
const Heading = headingLevel;
const { Content } = await render(entry);
const artist = entry.data.imageArtist ? (await getPeople()).get(entry.data.imageArtist.id) : undefined;
---

<article class="news-card" id={entry.id} data-reveal>
  {
    entry.data.image && (
      <figure>
        <Image src={entry.data.image} alt={entry.data.imageAlt ?? ''} width={720} />
        {artist && (
          <figcaption class="muted">
            Художник иллюстрации:{" "}
            <a href={routes.person(artist.id)}>{artist.data.name}</a>
          </figcaption>
        )}
      </figure>
    )
  }
  <div>
    <span class="kicker">Новость</span>
    <Heading>{entry.data.title}</Heading>
    <Content />
  </div>
</article>
```

- [ ] **Step 3: Главная `src/pages/index.astro`**

```astro
---
import { Image } from 'astro:assets';
import BookCard from '../components/BookCard.astro';
import Credits from '../components/Credits.astro';
import NewsCard from '../components/NewsCard.astro';
import PlatformLinks from '../components/PlatformLinks.astro';
import { site } from '../data/site';
import BaseLayout from '../layouts/BaseLayout.astro';
import { getBooks, getNews, getShoots } from '../lib/data';
import { routes } from '../lib/paths';

const [books, news, shoots] = await Promise.all([getBooks(), getNews(), getShoots()]);
const latestNews = news.slice(0, 2);
const featured = shoots[0];
---

<BaseLayout page="home">
  <section class="hero" aria-labelledby="hero-title">
    <p class="kicker" data-intro-fade>{site.kicker}</p>
    <h1 id="hero-title" class="hero-title" data-intro-title>{site.author}</h1>
    <p class="hero-tagline" data-intro-fade>{site.tagline}</p>
    <div class="hero-actions" data-intro-fade>
      <a class="btn" href={routes.books()}>Книги</a>
      <a class="btn" href={site.telegram.href} target="_blank" rel="noopener">Telegram-канал</a>
    </div>
  </section>

  <section class="panel" aria-labelledby="news-title">
    <h2 id="news-title">Новости</h2>
    <div class="news-grid">{latestNews.map((n) => <NewsCard entry={n} />)}</div>
    <p><a href={routes.news()}>Все новости →</a></p>
  </section>

  <section class="panel" aria-labelledby="books-title">
    <h2 id="books-title">Книги</h2>
    <div class="book-grid">{books.map((b) => <BookCard book={b} headingLevel="h3" />)}</div>
  </section>

  {
    featured && (
      <section class="panel teaser" aria-labelledby="teaser-title">
        <Image src={featured.data.photos[0].src} alt={featured.data.photos[0].alt} width={640} data-parallax />
        <div>
          <span class="kicker">Косплей</span>
          <h2 id="teaser-title">{featured.data.title}</h2>
          <Credits shoot={featured} />
          <a class="btn" href={routes.shoot(featured.id)}>Смотреть фотосет</a>
        </div>
      </section>
    )
  }

  <section class="panel" aria-labelledby="read-title">
    <h2 id="read-title">Где читать</h2>
    <PlatformLinks items={site.readPlatforms} />
  </section>
</BaseLayout>
```

- [ ] **Step 4: «Об авторе», «Рассказы», «Новости», «Контакты», 404**

`src/pages/about.astro`:
```astro
---
import { Image } from 'astro:assets';
import portrait from '../assets/author/author_portrait.png';
import PageHeader from '../components/PageHeader.astro';
import { site } from '../data/site';
import BaseLayout from '../layouts/BaseLayout.astro';
import { routes } from '../lib/paths';
---

<BaseLayout title="Об авторе" description={site.about[0]}>
  <PageHeader title="Об авторе" crumbs={[{ label: 'Главная', href: routes.home() }, { label: 'Об авторе' }]} />
  <article class="panel about">
    <div class="about-portrait">
      <Image src={portrait} alt="Портрет Ады Астарты" width={300} loading="eager" />
    </div>
    <div class="prose">{site.about.map((p) => <p data-reveal>{p}</p>)}</div>
  </article>
  <section class="panel" aria-labelledby="collab-title">
    <h2 id="collab-title">Сотрудничество</h2>
    <p>{site.collaboration}</p>
    <a class="btn" href={routes.contacts()}>Связаться</a>
  </section>
</BaseLayout>
```

`src/pages/stories.astro`:
```astro
---
import { Image } from 'astro:assets';
import PageHeader from '../components/PageHeader.astro';
import { site } from '../data/site';
import BaseLayout from '../layouts/BaseLayout.astro';
import { getPlans, getStories } from '../lib/data';
import { routes } from '../lib/paths';

const [stories, plans] = await Promise.all([getStories(), getPlans()]);
const planned = plans.filter((p) => p.data.group === 'story');
---

<BaseLayout title="Рассказы" description="Рассказы Ады Астарты.">
  <PageHeader title="Рассказы" lead={site.storiesNote} crumbs={[{ label: 'Главная', href: routes.home() }, { label: 'Рассказы' }]} />
  <section class="panel" aria-labelledby="written-title">
    <h2 id="written-title">Написанные</h2>
    <ul class="story-grid">
      {
        stories.map((s) => (
          <li id={s.id} class="story-card" data-reveal>
            <Image src={s.data.cover} alt={s.data.coverAlt} width={400} />
            <h3 class="story-title">{s.data.title}</h3>
          </li>
        ))
      }
    </ul>
  </section>
  {
    planned.length > 0 && (
      <section class="panel" aria-labelledby="planned-title">
        <h2 id="planned-title">Задуманные</h2>
        <ul>{planned.map((p) => <li>{p.data.title}</li>)}</ul>
      </section>
    )
  }
</BaseLayout>
```

`src/pages/news.astro`:
```astro
---
import NewsCard from '../components/NewsCard.astro';
import PageHeader from '../components/PageHeader.astro';
import BaseLayout from '../layouts/BaseLayout.astro';
import { getNews } from '../lib/data';
import { routes } from '../lib/paths';

const news = await getNews();
---

<BaseLayout title="Новости" description="Новости Ады Астарты.">
  <PageHeader title="Новости" crumbs={[{ label: 'Главная', href: routes.home() }, { label: 'Новости' }]} />
  <div class="news-grid">
    {
      news.map((n) => (
        <div class="panel">
          <NewsCard entry={n} headingLevel="h2" />
        </div>
      ))
    }
  </div>
</BaseLayout>
```

`src/pages/contacts.astro`:
```astro
---
import PageHeader from '../components/PageHeader.astro';
import PlatformLinks from '../components/PlatformLinks.astro';
import { site } from '../data/site';
import BaseLayout from '../layouts/BaseLayout.astro';
import { routes } from '../lib/paths';
---

<BaseLayout title="Контакты" description="Почта, Telegram и соцсети Ады Астарты.">
  <PageHeader title="Контакты" lead="Почта, Telegram и соцсети." crumbs={[{ label: 'Главная', href: routes.home() }, { label: 'Контакты' }]} />
  <section class="panel" aria-labelledby="write-title">
    <h2 id="write-title">Написать</h2>
    <ul class="contact-list">
      <li>
        Почта:{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a>
      </li>
      <li>
        Telegram-канал:{" "}
        <a href={site.telegram.href} target="_blank" rel="noopener">{site.telegram.label}</a>
      </li>
    </ul>
  </section>
  <section class="panel" aria-labelledby="collab-title">
    <h2 id="collab-title">Сотрудничество</h2>
    <p>{site.collaboration}</p>
    <p>
      Косплеерам: если хотите воплотить кого-то из моих персонажей — напишите, расскажу о героях и помогу с референсами.{" "}
      <a href={routes.cosplay()}>Косплей на сайте →</a>
    </p>
  </section>
  <section class="panel" aria-labelledby="social-title">
    <h2 id="social-title">Социальные сети</h2>
    <PlatformLinks items={site.socials} />
  </section>
  <section class="panel" aria-labelledby="read-title">
    <h2 id="read-title">Где читать</h2>
    <PlatformLinks items={site.readPlatforms} />
  </section>
</BaseLayout>
```

`src/pages/404.astro`:
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import { routes } from '../lib/paths';
---

<BaseLayout title="Страница не найдена">
  <section class="panel not-found">
    <h1>Страница не найдена</h1>
    <p>Похоже, эта страница затерялась за занавесом.</p>
    <p>
      <a class="btn" href={routes.home()}>На главную</a>{" "}
      <button type="button" class="btn" data-search-open>Поиск по сайту</button>
    </p>
  </section>
</BaseLayout>
```

- [ ] **Step 5: Галерея и страницы людей**

`src/pages/gallery.astro`:
```astro
---
import ArtworkGrid from '../components/ArtworkGrid.astro';
import FilterChips from '../components/FilterChips.astro';
import PageHeader from '../components/PageHeader.astro';
import { site } from '../data/site';
import BaseLayout from '../layouts/BaseLayout.astro';
import { getArtworks, getBooks, getPeople } from '../lib/data';
import { routes } from '../lib/paths';

const [artworks, books, people] = await Promise.all([getArtworks(), getBooks(), getPeople()]);
const bookOptions = books
  .filter((b) => artworks.some((a) => a.data.book.id === b.id))
  .map((b) => ({ value: b.id, label: b.data.title }));
const artistOptions = [...new Set(artworks.map((a) => a.data.artist.id))].map((id) => ({
  value: id,
  label: people.get(id)?.data.name ?? id,
}));
---

<BaseLayout title="Галерея" description="Иллюстрации и мерч по книгам Ады Астарты.">
  <PageHeader title="Галерея" lead={site.galleryNote} crumbs={[{ label: 'Главная', href: routes.home() }, { label: 'Галерея' }]} />
  <section class="panel" data-filter-scope aria-label="Иллюстрации и мерч">
    <FilterChips group="kind" label="Тип" options={[{ value: 'illustration', label: 'Иллюстрации' }, { value: 'merch', label: 'Мерч' }]} />
    <FilterChips group="book" label="Книга" options={bookOptions} />
    <FilterChips group="artist" label="Художник" options={artistOptions} />
    <ArtworkGrid artworks={artworks} group="gallery" filterable />
    <p class="muted" data-filter-empty hidden>Ничего не нашлось — попробуйте другой фильтр.</p>
  </section>
</BaseLayout>
```

`src/pages/people/[person].astro`:
```astro
---
import ArtworkGrid from '../../components/ArtworkGrid.astro';
import BookCard from '../../components/BookCard.astro';
import NewsCard from '../../components/NewsCard.astro';
import PageHeader from '../../components/PageHeader.astro';
import PlatformLinks from '../../components/PlatformLinks.astro';
import ShootCard from '../../components/ShootCard.astro';
import BaseLayout from '../../layouts/BaseLayout.astro';
import { joinRu, ROLE_TEXT } from '../../lib/content';
import { getArtworks, getBooks, getNews, getPeopleList, getShoots, type Person } from '../../lib/data';
import { routes } from '../../lib/paths';

export async function getStaticPaths() {
  const people = await getPeopleList();
  return people.map((person) => ({ params: { person: person.id }, props: { person } }));
}

interface Props {
  person: Person;
}

const { person } = Astro.props;
const [books, artworks, shoots, news] = await Promise.all([getBooks(), getArtworks(), getShoots(), getNews()]);
const covers = books.filter((b) => b.data.coverArtist.id === person.id);
const art = artworks.filter((a) => a.data.artist.id === person.id);
const cosplayed = shoots.filter((s) => s.data.cosplayers.some((c) => c.id === person.id));
const photographed = shoots.filter((s) => s.data.photographer.id === person.id);
const newsArt = news.filter((n) => n.data.imageArtist?.id === person.id);
const roles = joinRu(person.data.roles.map((r) => ROLE_TEXT[r]));
---

<BaseLayout title={person.data.name} description={`${roles}: работы ${person.data.name} на сайте Ады Астарты.`}>
  <PageHeader title={person.data.name} lead={roles} crumbs={[{ label: 'Главная', href: routes.home() }, { label: person.data.name }]} />
  {person.data.links.length > 0 && (<section class="panel"><h2>Ссылки</h2><PlatformLinks items={person.data.links} /></section>)}
  {covers.length > 0 && (<section class="panel"><h2>Обложки книг</h2><div class="book-grid">{covers.map((b) => <BookCard book={b} headingLevel="h3" />)}</div></section>)}
  {art.length > 0 && (<section class="panel"><h2>Иллюстрации и мерч</h2><ArtworkGrid artworks={art} group={`person-${person.id}`} /></section>)}
  {newsArt.length > 0 && (<section class="panel"><h2>Иллюстрации к новостям</h2><div class="news-grid">{newsArt.map((n) => <NewsCard entry={n} />)}</div></section>)}
  {cosplayed.length > 0 && (<section class="panel"><h2>Косплей</h2><div class="shoot-grid">{cosplayed.map((s) => <ShootCard shoot={s} />)}</div></section>)}
  {photographed.length > 0 && (<section class="panel"><h2>Фотосъёмки</h2><div class="shoot-grid">{photographed.map((s) => <ShootCard shoot={s} />)}</div></section>)}
</BaseLayout>
```

- [ ] **Step 6: Прогон**

Run: `fnm exec --using=24 npx.cmd playwright test`
Expected: PASS на обоих проектах, включая тесты Task 4–5.

- [ ] **Step 7: Commit**

```bash
git add src tests
git commit -m "feat: home, about, stories, news, gallery, people, contacts and 404 pages" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Просмотр изображений на весь экран

**Files:**
- Create: `src/components/Lightbox.astro`, `src/scripts/lightbox.ts`, `src/styles/lightbox.css`
- Modify: `src/layouts/BaseLayout.astro`, `src/scripts/main.ts`
- Test: `tests/unit/lightbox.test.ts`, `tests/e2e/lightbox.spec.ts`

**Interfaces:**
- Consumes: ссылки `a[data-lightbox=<group>][data-caption]` из `ArtworkGrid` (а с Task 8 — и из витрины).
- Produces: `stepIndex(index, count, dir: 1 | -1): number`, `initLightbox()`.

- [ ] **Step 1: Падающий тест**

`tests/unit/lightbox.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { stepIndex } from '../../src/scripts/lightbox';

describe('stepIndex', () => {
  it('moves forward and wraps around', () => {
    expect(stepIndex(0, 3, 1)).toBe(1);
    expect(stepIndex(2, 3, 1)).toBe(0);
  });
  it('moves backward and wraps around', () => {
    expect(stepIndex(0, 3, -1)).toBe(2);
  });
});
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/lightbox.test.ts`
Expected: FAIL — нет модуля.

- [ ] **Step 2: Компонент, скрипт, стили**

`src/components/Lightbox.astro`:
```astro
<dialog class="lightbox" aria-label="Просмотр изображения" data-lightbox-dialog data-lenis-prevent>
  <figure class="lightbox-figure">
    <img data-lightbox-image alt="" />
    <figcaption data-lightbox-caption></figcaption>
  </figure>
  <p class="lightbox-counter" data-lightbox-counter aria-live="polite"></p>
  <button type="button" class="icon-button lightbox-prev" data-lightbox-prev aria-label="Предыдущее изображение">‹</button>
  <button type="button" class="icon-button lightbox-next" data-lightbox-next aria-label="Следующее изображение">›</button>
  <button type="button" class="icon-button lightbox-close" data-lightbox-close aria-label="Закрыть">✕</button>
</dialog>
```

`src/scripts/lightbox.ts`:
```ts
export function stepIndex(index: number, count: number, dir: 1 | -1): number {
  return (index + dir + count) % count;
}

export function initLightbox(): () => void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox-dialog]');
  if (!dialog) return () => {};
  const img = dialog.querySelector<HTMLImageElement>('[data-lightbox-image]')!;
  const caption = dialog.querySelector<HTMLElement>('[data-lightbox-caption]')!;
  const counter = dialog.querySelector<HTMLElement>('[data-lightbox-counter]')!;
  const prev = dialog.querySelector<HTMLButtonElement>('[data-lightbox-prev]')!;
  const next = dialog.querySelector<HTMLButtonElement>('[data-lightbox-next]')!;
  const close = dialog.querySelector<HTMLButtonElement>('[data-lightbox-close]')!;
  const ac = new AbortController();
  const opts = { signal: ac.signal };
  let items: HTMLAnchorElement[] = [];
  let index = 0;
  let startX = 0;

  const show = (i: number) => {
    index = i;
    const link = items[i];
    img.src = link.href;
    img.alt = link.querySelector('img')?.alt ?? '';
    caption.textContent = link.dataset.caption ?? '';
    counter.textContent = `${i + 1} / ${items.length}`;
    prev.hidden = next.hidden = items.length < 2;
  };
  const step = (dir: 1 | -1) => {
    if (items.length > 1) show(stepIndex(index, items.length, dir));
  };

  // Capture phase: runs before ClientRouter, so the router never tries to "navigate" to an image file.
  document.addEventListener('click', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-lightbox]');
    if (!link) return;
    event.preventDefault();
    const group = link.dataset.lightbox ?? '';
    items = [...document.querySelectorAll<HTMLAnchorElement>('a[data-lightbox]')].filter(
      (a) => a.dataset.lightbox === group && (a === link || a.offsetParent !== null),
    );
    show(items.indexOf(link));
    dialog.showModal();
  }, { capture: true, signal: ac.signal });

  prev.addEventListener('click', () => step(-1), opts);
  next.addEventListener('click', () => step(1), opts);
  close.addEventListener('click', () => dialog.close(), opts);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  }, opts);
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  }, opts);
  img.addEventListener('pointerdown', (e) => {
    startX = e.clientX;
  }, opts);
  img.addEventListener('pointerup', (e) => {
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  }, opts);
  dialog.addEventListener('close', () => img.removeAttribute('src'), opts);

  return () => {
    ac.abort();
    if (dialog.open) dialog.close();
  };
}
```

`src/styles/lightbox.css`:
```css
.lightbox { width: 100vw; max-width: none; height: 100dvh; max-height: none; margin: 0; padding: 0; border: 0; background: rgb(4 6 16 / 0.94); color: var(--ivory); }
.lightbox[open] { display: grid; grid-template: 1fr auto / 1fr; place-items: center; }
.lightbox::backdrop { background: rgb(0 0 0 / 0.6); }
.lightbox-figure { display: grid; gap: 0.8rem; justify-items: center; max-height: 100%; margin: 0; padding: 3.5rem 4rem 1rem; }
.lightbox-figure img { max-width: min(92vw, 1400px); max-height: calc(100dvh - 9rem); object-fit: contain; border-radius: 6px; box-shadow: 0 0 0 1px rgb(217 178 94 / 0.4); touch-action: pan-y; user-select: none; }
.lightbox-figure figcaption { max-width: 40em; font-size: 0.9rem; text-align: center; }
.lightbox-counter { margin: 0 0 1rem; color: var(--muted); font-size: 0.8rem; }
.lightbox .icon-button { position: absolute; }
.lightbox-close { top: 1rem; right: 1rem; }
.lightbox-prev { top: 50%; left: 1rem; translate: 0 -50%; }
.lightbox-next { top: 50%; right: 1rem; translate: 0 -50%; }
```

`src/layouts/BaseLayout.astro` — добавить импорты и компонент:
```astro
import '../styles/lightbox.css';
import Lightbox from '../components/Lightbox.astro';
```
и строку `<Lightbox />` сразу после `<Footer />`.

`src/scripts/main.ts` — добавить:
```ts
import { initLightbox } from './lightbox';
onPage(initLightbox);
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/lightbox.test.ts`
Expected: PASS.

- [ ] **Step 3: e2e-тест**

`tests/e2e/lightbox.spec.ts`:
```ts
import { expect, test } from '@playwright/test';

test('gallery images open full screen, step with arrows and close with Escape', async ({ page, isMobile }) => {
  test.skip(isMobile, 'arrow keys are a desktop scenario');
  await page.goto('/gallery/');
  await page.locator('a[data-lightbox="gallery"]').first().click();
  const dialog = page.getByRole('dialog', { name: 'Просмотр изображения' });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/gallery\/$/);
  await expect(dialog.locator('[data-lightbox-counter]')).toHaveText('1 / 17');
  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('[data-lightbox-counter]')).toHaveText('2 / 17');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('the close button works on phones', async ({ page }) => {
  await page.goto('/books/povelitel-smerti/');
  await page.locator('a[data-lightbox]').first().click();
  await page.getByRole('button', { name: 'Закрыть', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Просмотр изображения' })).toBeHidden();
});
```

Run: `fnm exec --using=24 npx.cmd playwright test tests/e2e/lightbox.spec.ts`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src tests
git commit -m "feat: full-screen image viewer with keyboard and swipe" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Раздел «Косплей» — витрина фотосета

**Files:**
- Create: `src/components/CosplayVitrine.astro`, `src/pages/cosplay/index.astro`, `src/pages/cosplay/[shoot].astro`, `src/styles/cosplay.css`
- Modify: `src/layouts/BaseLayout.astro` (импорт стилей)
- Test: `tests/e2e/cosplay.spec.ts`

**Interfaces:**
- Consumes: `Credits`, `FilterChips`, механизм фильтров из Task 5, лайтбокс из Task 7, `data.ts`.
- Produces:
  - `CosplayVitrine { shoots: Shoot[]; currentId: string }`;
  - у секции витрины `transition:name="vitrine"`;
  - ссылки ленты помечены `data-transition="morph"`, у текущей — `aria-current="page"`.

- [ ] **Step 1: Падающий e2e-тест**

`tests/e2e/cosplay.spec.ts`:
```ts
import { expect, test } from '@playwright/test';

test('cosplay opens on the newest shoot and switches shoots from the strip', async ({ page }) => {
  await page.goto('/cosplay/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Косплей');
  await expect(page.locator('#vitrine-title')).toHaveText('Леонхард');

  await page.locator('.strip').getByRole('link', { name: 'Айзек', exact: true }).click();
  await expect(page).toHaveURL(/\/cosplay\/ayzek\/$/);
  await expect(page.locator('#vitrine-title')).toHaveText('Айзек');

  const credits = page.locator('.vitrine .credits');
  await expect(credits).toContainText('участник, пожелавший остаться анонимным');
  await expect(credits.getByRole('link', { name: /анонимн/ })).toHaveCount(0);
  await expect(credits.getByRole('link', { name: 'Prostoknopka' })).toBeVisible();
});

test('the strip filters shoots by cosplayer', async ({ page }) => {
  await page.goto('/cosplay/');
  await page.getByRole('group', { name: 'Косплеер' }).getByRole('button', { name: 'Aristel' }).click();
  const strip = page.locator('.strip');
  await expect(strip.getByRole('link', { name: 'Леонхард и Айзек', exact: true })).toBeVisible();
  await expect(strip.getByRole('link', { name: 'Айзек', exact: true })).toBeHidden();
});

test('the dossier link leads to the character', async ({ page }) => {
  await page.goto('/cosplay/leonhard/');
  await page.getByRole('link', { name: 'Досье персонажа →' }).click();
  await expect(page).toHaveURL(/\/books\/povelitel-smerti\/leonhard\/$/);
});
```

Run: `fnm exec --using=24 npx.cmd playwright test tests/e2e/cosplay.spec.ts --project=desktop`
Expected: FAIL — страницы `/cosplay/` нет.

- [ ] **Step 2: `src/components/CosplayVitrine.astro`**

```astro
---
import { getImage, Image } from 'astro:assets';
import { site } from '../data/site';
import { characterBookId, characterMeta } from '../lib/content';
import { getBooks, getCharacters, getPeople, type Shoot } from '../lib/data';
import { routes } from '../lib/paths';
import Credits from './Credits.astro';
import FilterChips from './FilterChips.astro';

interface Props {
  shoots: Shoot[];
  currentId: string;
}

const { shoots, currentId } = Astro.props;
const current = shoots.find((s) => s.id === currentId);
if (!current) throw new Error(`Unknown shoot: ${currentId}`);

const [books, characters, people] = await Promise.all([getBooks(), getCharacters(), getPeople()]);
const characterById = new Map(characters.map((c) => [c.id, c]));
const bookById = new Map(books.map((b) => [b.id, b]));
const shootCharacters = current.data.characters.map((ref) => characterById.get(ref.id)!);
const photos = await Promise.all(
  current.data.photos.map(async (p) => ({ ...p, full: (await getImage({ src: p.src, width: 1800, format: 'webp' })).src })),
);
const [main, ...rest] = photos;

const unique = (ids: string[]) => [...new Set(ids)];
const characterIds = unique(shoots.flatMap((s) => s.data.characters.map((c) => c.id)));
const bookIds = unique(characterIds.map(characterBookId));
const cosplayerIds = unique(shoots.flatMap((s) => s.data.cosplayers.map((c) => c.id)));
---

<section class="panel vitrine" transition:name="vitrine" aria-labelledby="vitrine-title">
  <div class="vitrine-main">
    <a href={main.full} data-lightbox="shoot" data-caption={main.alt}>
      <Image src={main.src} alt={main.alt} width={1100} loading="eager" />
    </a>
  </div>
  <div class="vitrine-side">
    <p class="kicker">Фотосет</p>
    <h2 id="vitrine-title">{current.data.title}</h2>
    <ul class="vitrine-characters">
      {
        shootCharacters.map((c) => (
          <li>
            <a href={routes.character(c.id)}>{c.data.name}</a>
            <span class="muted">
              {[bookById.get(characterBookId(c.id))?.data.title, characterMeta(c.data)].filter(Boolean).join(' · ')}
            </span>
          </li>
        ))
      }
    </ul>
    {current.data.description && <p>{current.data.description}</p>}
    <Credits shoot={current} />
    {
      rest.length > 0 && (
        <ul class="vitrine-thumbs">
          {rest.map((p) => (
            <li>
              <a href={p.full} data-lightbox="shoot" data-caption={p.alt}>
                <Image src={p.src} alt={p.alt} width={200} height={200} fit="cover" />
              </a>
            </li>
          ))}
        </ul>
      )
    }
    {
      shootCharacters.length === 1 && (
        <p>
          <a href={routes.character(shootCharacters[0].id)}>Досье персонажа →</a>
        </p>
      )
    }
  </div>
</section>

<section class="strip-section" data-filter-scope aria-labelledby="strip-title">
  <h2 id="strip-title">Все фотосеты</h2>
  <FilterChips group="book" label="Книга" options={bookIds.map((id) => ({ value: id, label: bookById.get(id)?.data.title ?? id }))} />
  <FilterChips group="character" label="Персонаж" options={characterIds.map((id) => ({ value: id, label: characterById.get(id)?.data.name ?? id }))} />
  <FilterChips group="cosplayer" label="Косплеер" options={cosplayerIds.map((id) => ({ value: id, label: people.get(id)?.data.name ?? id }))} />
  <ul class="strip">
    {
      shoots.map((s) => (
        <li
          data-filter-item
          data-filter-book={unique(s.data.characters.map((c) => characterBookId(c.id))).join(' ')}
          data-filter-character={s.data.characters.map((c) => c.id).join(' ')}
          data-filter-cosplayer={s.data.cosplayers.map((c) => c.id).join(' ')}
        >
          <a href={routes.shoot(s.id)} data-transition="morph" aria-current={s.id === currentId ? 'page' : undefined}>
            <Image src={s.data.photos[0].src} alt="" width={240} height={300} fit="cover" />
            <span>{s.data.title}</span>
          </a>
        </li>
      ))
    }
  </ul>
  <p class="muted" data-filter-empty hidden>Ничего не нашлось.</p>
</section>

<section class="panel cta" aria-labelledby="cta-title">
  <h2 id="cta-title">Хотите воплотить персонажа?</h2>
  <p>Напишите мне — расскажу о героях и помогу с референсами.</p>
  <p>
    <a class="btn" href={`mailto:${site.email}`}>Написать на почту</a>{" "}
    <a class="btn" href={site.telegram.href} target="_blank" rel="noopener">Telegram</a>
  </p>
</section>
```

- [ ] **Step 3: Страницы и стили**

`src/pages/cosplay/index.astro`:
```astro
---
import CosplayVitrine from '../../components/CosplayVitrine.astro';
import PageHeader from '../../components/PageHeader.astro';
import BaseLayout from '../../layouts/BaseLayout.astro';
import { getShoots } from '../../lib/data';
import { routes } from '../../lib/paths';

const shoots = await getShoots();
---

<BaseLayout title="Косплей" description="Персонажи Ады Астарты в косплее.">
  <PageHeader title="Косплей" lead="Мои персонажи, ожившие благодаря косплеерам и фотографам." crumbs={[{ label: 'Главная', href: routes.home() }, { label: 'Косплей' }]} />
  <CosplayVitrine shoots={shoots} currentId={shoots[0].id} />
</BaseLayout>
```

`src/pages/cosplay/[shoot].astro`:
```astro
---
import CosplayVitrine from '../../components/CosplayVitrine.astro';
import PageHeader from '../../components/PageHeader.astro';
import BaseLayout from '../../layouts/BaseLayout.astro';
import { getShoots, type Shoot } from '../../lib/data';
import { routes } from '../../lib/paths';

export async function getStaticPaths() {
  const shoots = await getShoots();
  return shoots.map((shoot) => ({ params: { shoot: shoot.id }, props: { shoot, shoots } }));
}

interface Props {
  shoot: Shoot;
  shoots: Shoot[];
}

const { shoot, shoots } = Astro.props;
---

<BaseLayout title={`${shoot.data.title} — косплей`} description={`Фотосет «${shoot.data.title}».`}>
  <PageHeader title="Косплей" lead="Мои персонажи, ожившие благодаря косплеерам и фотографам." crumbs={[{ label: 'Главная', href: routes.home() }, { label: 'Косплей', href: routes.cosplay() }, { label: shoot.data.title }]} />
  <CosplayVitrine shoots={shoots} currentId={shoot.id} />
</BaseLayout>
```

`src/styles/cosplay.css`:
```css
.vitrine { display: grid; gap: 2rem; }
@media (min-width: 900px) { .vitrine { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); align-items: start; } }
.vitrine-main img { width: 100%; border-radius: 10px; box-shadow: 0 0 0 1px rgb(217 178 94 / 0.45), 0 24px 60px rgb(0 0 0 / 0.55); }
.vitrine-side h2 { font-size: clamp(1.8rem, 3.5vw, 2.6rem); }
.vitrine-characters { display: grid; gap: 0.4rem; margin: 0 0 1rem; padding: 0; list-style: none; }
.vitrine-characters a { font-family: var(--font-display); font-size: 1.15rem; }
.vitrine-characters .muted { display: block; font-size: 0.85rem; }
.vitrine-thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 0.5rem; margin: 1rem 0; padding: 0; list-style: none; }
.vitrine-thumbs img { aspect-ratio: 1; object-fit: cover; border-radius: 6px; }
.strip-section { margin-block: 2.5rem; }
.strip { display: flex; gap: 1rem; margin: 0; padding: 0 0 0.8rem; overflow-x: auto; list-style: none; scroll-snap-type: x mandatory; }
.strip li { flex: 0 0 min(200px, 42vw); scroll-snap-align: start; }
.strip a { display: grid; gap: 0.5rem; color: var(--ivory); text-decoration: none; }
.strip img { aspect-ratio: 4 / 5; object-fit: cover; border-radius: 8px; box-shadow: 0 0 0 1px rgb(217 178 94 / 0.3); transition: box-shadow 0.3s; }
.strip a[aria-current='page'] img { box-shadow: 0 0 0 2px var(--gold-light), 0 0 24px rgb(243 214 138 / 0.35); }
.strip a[aria-current='page'] span { color: var(--gold-light); }
.cta { text-align: center; }
```

`src/layouts/BaseLayout.astro` — добавить `import '../styles/cosplay.css';`.

- [ ] **Step 4: Прогон**

Run: `fnm exec --using=24 npx.cmd playwright test`
Expected: PASS на обоих проектах.

- [ ] **Step 5: Commit**

```bash
git add src tests
git commit -m "feat: cosplay showcase with shoot strip, filters and credits" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Поиск по всему сайту

**Files:**
- Create: `src/lib/search.ts`, `src/pages/search-index.json.ts`, `src/components/SearchDialog.astro`, `src/scripts/search-ui.ts`, `src/styles/search.css`
- Modify: `src/components/Header.astro`, `src/layouts/BaseLayout.astro`, `src/scripts/main.ts`
- Test: `tests/unit/search.test.ts`, `tests/e2e/search.spec.ts`

**Interfaces:**
- Consumes: `data.ts`, `content.ts`, `routes.searchIndex()`.
- Produces:
  - `type SearchType = 'book' | 'character' | 'story' | 'cosplay' | 'person' | 'news'`;
  - `SearchRecord { type; title; subtitle; url; titleNorm; terms }`;
  - `normalize(s)`, `makeRecord(type, title, subtitle, url, extra?)`, `createSearcher(records) => (query) => SearchRecord[]`;
  - `groupResults(items) => { type; label; items }[]` — группы идут в порядке первого появления;
  - `TYPE_LABELS`;
  - `openSearch()`, `initSearch()`;
  - кнопки `[data-search-open]` открывают поиск.

- [ ] **Step 1: Падающий тест поиска**

`tests/unit/search.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { createSearcher, groupResults, makeRecord, normalize } from '../../src/lib/search';

const records = [
  makeRecord('book', 'Повелитель Смерти', 'Цикл', '/books/povelitel-smerti/'),
  makeRecord('character', 'Леонхард', 'Повелитель Смерти · 21 год', '/books/povelitel-smerti/leonhard/'),
  makeRecord('character', 'Розария', 'Повелитель Смерти · 19 лет', '/books/povelitel-smerti/rozariya/'),
  makeRecord('person', 'Yoma (Yaamoori)', 'Художник', '/people/yoma/'),
  makeRecord('story', 'Когда падали звёзды', 'Рассказ', '/stories/#kogda-padali-zvezdy'),
];
const search = createSearcher(records);

describe('normalize', () => {
  it('lowercases, maps ё to е and strips punctuation', () => {
    expect(normalize("  «Ёлка», Д'Аборд!  ")).toBe('елка д аборд');
  });
});

describe('createSearcher', () => {
  it('finds a character by name regardless of case', () => {
    expect(search('леонхард')[0].url).toBe('/books/povelitel-smerti/leonhard/');
  });
  it('tolerates a typo', () => {
    expect(search('леонгард')[0].title).toBe('Леонхард');
  });
  it('treats ё and е as the same letter', () => {
    expect(search('звезды')[0].title).toBe('Когда падали звёзды');
  });
  it('finds people by pseudonym', () => {
    expect(search('yoma')[0].type).toBe('person');
  });
  it('ignores one-letter queries', () => {
    expect(search('л')).toEqual([]);
  });
});

describe('groupResults', () => {
  it('groups by type in order of first appearance, with Russian labels', () => {
    const groups = groupResults([records[3], records[1], records[0], records[2]]);
    expect(groups.map((g) => g.label)).toEqual(['Люди', 'Персонажи', 'Книги']);
    expect(groups[1].items.map((i) => i.title)).toEqual(['Леонхард', 'Розария']);
  });
});
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/search.test.ts`
Expected: FAIL — нет модуля.

- [ ] **Step 2: `src/lib/search.ts`**

```ts
import Fuse from 'fuse.js';

export type SearchType = 'book' | 'character' | 'story' | 'cosplay' | 'person' | 'news';

export interface SearchRecord {
  type: SearchType;
  title: string;
  subtitle: string;
  url: string;
  titleNorm: string;
  terms: string;
}

export const TYPE_LABELS: Record<SearchType, string> = {
  book: 'Книги',
  character: 'Персонажи',
  story: 'Рассказы',
  cosplay: 'Косплей',
  person: 'Люди',
  news: 'Новости',
};

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"'’.,:;!?()…—–-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function makeRecord(type: SearchType, title: string, subtitle: string, url: string, extra: string[] = []): SearchRecord {
  return { type, title, subtitle, url, titleNorm: normalize(title), terms: normalize([subtitle, ...extra].join(' ')) };
}

export function createSearcher(records: SearchRecord[]): (query: string, limit?: number) => SearchRecord[] {
  const fuse = new Fuse(records, {
    keys: [
      { name: 'titleNorm', weight: 2 },
      { name: 'terms', weight: 1 },
    ],
    threshold: 0.34,
    ignoreLocation: true,
    minMatchCharLength: 2,
  });
  return (query, limit = 24) => {
    const q = normalize(query);
    if (q.length < 2) return [];
    return fuse.search(q, { limit }).map((r) => r.item);
  };
}

export function groupResults(items: SearchRecord[]): { type: SearchType; label: string; items: SearchRecord[] }[] {
  const groups = new Map<SearchType, SearchRecord[]>();
  for (const item of items) {
    const list = groups.get(item.type) ?? [];
    list.push(item);
    groups.set(item.type, list);
  }
  return [...groups].map(([type, list]) => ({ type, label: TYPE_LABELS[type], items: list }));
}
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/search.test.ts`
Expected: PASS, 7 тестов.

- [ ] **Step 3: Индекс `src/pages/search-index.json.ts`**

```ts
import type { APIRoute } from 'astro';
import { characterMeta, joinRu, KIND_TEXT, ROLE_TEXT } from '../lib/content';
import { getBooks, getCharacters, getNews, getPeopleList, getPlans, getShoots, getStories } from '../lib/data';
import { routes } from '../lib/paths';
import { makeRecord, type SearchRecord } from '../lib/search';

export const GET = (async () => {
  const [books, characters, stories, plans, shoots, people, news] = await Promise.all([
    getBooks(), getCharacters(), getStories(), getPlans(), getShoots(), getPeopleList(), getNews(),
  ]);
  const bookTitle = new Map(books.map((b) => [b.id, b.data.title]));
  const characterName = new Map(characters.map((c) => [c.id, c.data.name]));
  const personName = new Map(people.map((p) => [p.id, p.data.name]));

  const records: SearchRecord[] = [
    ...books.map((b) => makeRecord('book', b.data.title, KIND_TEXT[b.data.kind], routes.book(b.id))),
    ...characters.map((c) =>
      makeRecord('character', c.data.name, [bookTitle.get(c.data.book.id), characterMeta(c.data)].filter(Boolean).join(' · '), routes.character(c.id)),
    ),
    ...stories.map((s) => makeRecord('story', s.data.title, 'Рассказ', `${routes.stories()}#${s.id}`)),
    ...plans.map((p) =>
      makeRecord(p.data.group === 'story' ? 'story' : 'book', p.data.title, 'В планах', `${routes.books()}#plans`),
    ),
    ...shoots.map((s) => {
      const cosplayers = joinRu(s.data.cosplayers.map((c) => personName.get(c.id) ?? c.id));
      return makeRecord(
        'cosplay',
        s.data.title,
        cosplayers ? `Фотосет · ${cosplayers}` : 'Фотосет',
        routes.shoot(s.id),
        s.data.characters.map((c) => characterName.get(c.id) ?? ''),
      );
    }),
    ...people.map((p) => makeRecord('person', p.data.name, joinRu(p.data.roles.map((r) => ROLE_TEXT[r])), routes.person(p.id))),
    ...news.map((n) => makeRecord('news', n.data.title, 'Новость', `${routes.news()}#${n.id}`)),
  ];

  return new Response(JSON.stringify(records), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}) satisfies APIRoute;
```

- [ ] **Step 4: Окно поиска, клиентский скрипт, кнопка в шапке, стили**

`src/components/SearchDialog.astro`:
```astro
<dialog class="search-dialog" aria-labelledby="search-title" data-search-dialog data-lenis-prevent>
  <form method="dialog" class="search-form" role="search">
    <h2 id="search-title" class="visually-hidden">Поиск по сайту</h2>
    <label class="visually-hidden" for="search-input">Что ищем?</label>
    <input
      id="search-input"
      type="search"
      role="combobox"
      aria-expanded="false"
      aria-controls="search-results"
      aria-autocomplete="list"
      autocomplete="off"
      placeholder="Книга, персонаж, художник…"
      data-search-input
    />
    <button type="submit" class="icon-button" value="close" aria-label="Закрыть поиск">✕</button>
  </form>
  <div id="search-results" class="search-results" role="listbox" aria-label="Результаты поиска" data-search-results></div>
  <p class="search-hint muted" data-search-status>Начните вводить — например, «Леонхард» или «Yoma».</p>
</dialog>
```

`src/scripts/search-ui.ts`:
```ts
import { navigate } from 'astro:transitions/client';
import { routes } from '../lib/paths';
import { createSearcher, groupResults, normalize, type SearchRecord } from '../lib/search';

const HINT = 'Начните вводить — например, «Леонхард» или «Yoma».';
let searcher: ((q: string) => SearchRecord[]) | null = null;
let loading: Promise<void> | null = null;
let options: HTMLAnchorElement[] = [];
let active = 0;

const dialog = () => document.querySelector<HTMLDialogElement>('[data-search-dialog]');

function load(): Promise<void> {
  loading ??= fetch(routes.searchIndex())
    .then((r) => r.json() as Promise<SearchRecord[]>)
    .then((records) => {
      searcher = createSearcher(records);
    });
  return loading;
}

function setActive(i: number): void {
  const input = dialog()?.querySelector<HTMLInputElement>('[data-search-input]');
  if (!input || options.length === 0) return;
  active = (i + options.length) % options.length;
  options.forEach((o, k) => o.setAttribute('aria-selected', String(k === active)));
  input.setAttribute('aria-activedescendant', options[active].id);
  options[active].scrollIntoView({ block: 'nearest' });
}

function render(): void {
  const d = dialog();
  if (!d) return;
  const input = d.querySelector<HTMLInputElement>('[data-search-input]')!;
  const list = d.querySelector<HTMLElement>('[data-search-results]')!;
  const status = d.querySelector<HTMLElement>('[data-search-status]')!;
  list.replaceChildren();
  options = [];
  input.removeAttribute('aria-activedescendant');
  input.setAttribute('aria-expanded', 'false');

  if (!searcher) {
    status.textContent = 'Загружаю указатель…';
    return;
  }
  if (normalize(input.value).length < 2) {
    status.textContent = HINT;
    return;
  }
  const results = searcher(input.value);
  if (results.length === 0) {
    status.textContent = 'Ничего не нашлось.';
    return;
  }
  status.textContent = `Найдено: ${results.length}`;
  for (const group of groupResults(results)) {
    const box = document.createElement('div');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-labelledby', `search-group-${group.type}`);
    const label = document.createElement('p');
    label.id = `search-group-${group.type}`;
    label.className = 'search-group-label';
    label.textContent = group.label;
    box.append(label);
    for (const item of group.items) {
      const a = document.createElement('a');
      a.href = item.url;
      a.id = `search-option-${options.length}`;
      a.className = 'search-option';
      a.setAttribute('role', 'option');
      const title = document.createElement('span');
      title.className = 'search-option-title';
      title.textContent = item.title;
      const subtitle = document.createElement('span');
      subtitle.className = 'search-option-subtitle';
      subtitle.textContent = item.subtitle;
      a.append(title, subtitle);
      box.append(a);
      options.push(a);
    }
    list.append(box);
  }
  input.setAttribute('aria-expanded', 'true');
  setActive(0);
}

export function openSearch(): void {
  const d = dialog();
  if (!d || d.open) return;
  d.showModal();
  d.querySelector<HTMLInputElement>('[data-search-input]')?.focus();
  render();
  void load().then(render);
}

// Global shortcuts: registered once for the whole session.
document.addEventListener('keydown', (e) => {
  const typing = !!(e.target as Element | null)?.closest('input, textarea, [contenteditable="true"]');
  if (e.code === 'KeyK' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    openSearch();
  } else if (e.key === '/' && !typing) {
    e.preventDefault();
    openSearch();
  }
});

export function initSearch(): () => void {
  const d = dialog();
  const ac = new AbortController();
  const opts = { signal: ac.signal };
  document.querySelectorAll('[data-search-open]').forEach((b) => b.addEventListener('click', openSearch, opts));
  if (!d) return () => ac.abort();
  const input = d.querySelector<HTMLInputElement>('[data-search-input]')!;
  const list = d.querySelector<HTMLElement>('[data-search-results]')!;

  input.addEventListener('input', render, opts);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(active + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(active - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = options[active];
      if (target) {
        d.close();
        void navigate(target.href);
      }
    }
  }, opts);
  list.addEventListener('click', (e) => {
    if ((e.target as Element).closest('[role="option"]')) d.close();
  }, opts);
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close();
  }, opts);
  d.addEventListener('close', () => {
    input.value = '';
    render();
  }, opts);

  return () => {
    ac.abort();
    if (d.open) d.close();
  };
}
```

`src/components/Header.astro` — в `.header-tools` перед кнопкой меню вставить:
```astro
<button class="icon-button" type="button" aria-haspopup="dialog" data-search-open>
  <span class="visually-hidden">Поиск</span>
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">
    <circle cx="11" cy="11" r="7"></circle>
    <path d="m20 20-3.5-3.5"></path>
  </svg>
</button>
```

`src/styles/search.css`:
```css
.search-dialog { width: min(640px, 100vw - 2rem); max-height: min(80dvh, 720px); margin: 10dvh auto auto; padding: 0; overflow: hidden; border: 1px solid rgb(217 178 94 / 0.5); border-radius: 16px; background: var(--velvet); color: var(--ivory); box-shadow: 0 30px 80px rgb(0 0 0 / 0.6); }
.search-dialog[open] { display: flex; flex-direction: column; }
.search-dialog::backdrop { background: rgb(4 6 16 / 0.7); backdrop-filter: blur(4px); }
.search-form { display: flex; gap: 0.6rem; padding: 0.9rem; border-bottom: 1px solid rgb(217 178 94 / 0.3); }
.search-form input { flex: 1; border: 0; outline: none; background: transparent; color: var(--lace); font: inherit; font-size: 1.05rem; }
.search-results { overflow-y: auto; padding: 0.5rem; }
.search-group-label { margin: 0.8rem 0.6rem 0.3rem; color: var(--gold); font-family: var(--font-display); font-size: 0.7rem; letter-spacing: 0.3em; text-transform: uppercase; }
.search-option { display: grid; padding: 0.55rem 0.7rem; border-radius: 8px; color: var(--ivory); text-decoration: none; }
.search-option[aria-selected='true'], .search-option:hover { background: rgb(217 178 94 / 0.14); }
.search-option-title { color: var(--gold-light); }
.search-option-subtitle { color: var(--muted); font-size: 0.8rem; }
.search-hint { margin: 0; padding: 0.8rem 1rem 1rem; font-size: 0.85rem; }
```

`src/layouts/BaseLayout.astro` — добавить `import '../styles/search.css';`, `import SearchDialog from '../components/SearchDialog.astro';` и `<SearchDialog />` после `<Lightbox />`.

`src/scripts/main.ts` — добавить:
```ts
import { initSearch } from './search-ui';
onPage(initSearch);
```

- [ ] **Step 5: e2e-тест поиска**

`tests/e2e/search.spec.ts`:
```ts
import { expect, test } from '@playwright/test';

test('Ctrl+K opens search and Enter opens the dossier', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard shortcut is a desktop feature');
  await page.goto('/');
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Поиск по сайту' });
  await expect(dialog).toBeVisible();
  await page.getByRole('combobox', { name: 'Что ищем?' }).fill('Леонхард');
  await expect(dialog.getByRole('option', { name: /Леонхард/ }).first()).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/books\/povelitel-smerti\/leonhard\/$/);
});

test('the header search button works on phones and groups results', async ({ page }) => {
  await page.goto('/books/');
  await page.getByRole('button', { name: 'Поиск', exact: true }).click();
  await page.getByRole('combobox', { name: 'Что ищем?' }).fill('yoma');
  await expect(page.getByRole('group', { name: 'Люди' })).toBeVisible();
  await page.getByRole('option', { name: /Yoma/ }).click();
  await expect(page).toHaveURL(/\/people\/yoma\/$/);
});

test('the search index is served as JSON', async ({ request }) => {
  const res = await request.get('/search-index.json');
  expect(res.ok()).toBe(true);
  const records = await res.json();
  expect(records.some((r: { title: string }) => r.title === 'Шанталь')).toBe(true);
});
```

Run: `fnm exec --using=24 npx.cmd vitest run && fnm exec --using=24 npx.cmd playwright test`
Expected: PASS везде.

- [ ] **Step 6: Commit**

```bash
git add src tests
git commit -m "feat: site-wide fuzzy search with Ctrl+K dialog" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: Настройка анимаций и интерактивный фон «Занавес»

**Files:**
- Create: `src/lib/motion.ts`, `src/components/MotionToggle.astro`, `src/scripts/motion-toggle.ts`, `src/background/{layout,heat,tier,curtain-gl,star-layer,index}.ts`, `src/components/Background.astro`, `src/styles/background.css`, `public/bg/curtain.webp`, `public/bg/curtain-stars.json`, `design/tools/find-stars.py`
- Modify: `src/components/Header.astro`, `src/layouts/BaseLayout.astro`, `src/scripts/main.ts`
- Test: `tests/unit/motion.test.ts`, `tests/unit/background.test.ts`, `tests/e2e/background.spec.ts`

**Interfaces:**
- Consumes: `joinBase`, `onPage`, `body[data-page]`.
- Produces:
  - **`src/lib/motion.ts`:** `MOTION_KEY = 'ada-motion'`, `resolveMotion(systemReduced, stored)`, `motionAllowed()`, `userDisabledMotion()`, `applyMotionAttr()`, `setMotion(on)`, `onMotionChange(cb) => off` (событие `ada:motion` на `window`).
  - **Фон, чистые функции:**
    - `coverLayout(viewW, viewH, imgW, imgH): CoverLayout`, `toScreen(layout, nx, ny): [x, y]`;
    - `targetHeat(distancePx, starRadiusPx, hoverRadiusPx?)`, `stepHeat(current, target)`;
    - `pickTier({ motion, deviceMemory?, cores? }): 'off' | 'low' | 'full'`, `fxOptions(tier, userDisabled): FxOptions`, `fpsTooLow(frameMs, minFps?)`.
  - **Фон, управление:** `mountBackground()`, `getBackground(): BackgroundController | null`, `whenBackgroundReady(): Promise<BackgroundController>`. У `BackgroundController` есть `igniteSequence(totalSec?)` и `tier`.
  - **Атрибуты для тестов:** `[data-bg][data-tier]`, `html[data-motion="on" | "off"]`.

- [ ] **Step 1: Падающие тесты**

`tests/unit/motion.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { resolveMotion } from '../../src/lib/motion';

describe('resolveMotion', () => {
  it('follows the system setting when the visitor chose nothing', () => {
    expect(resolveMotion(false, null)).toBe(true);
    expect(resolveMotion(true, null)).toBe(false);
  });
  it('lets an explicit choice win over the system setting', () => {
    expect(resolveMotion(true, 'on')).toBe(true);
    expect(resolveMotion(false, 'off')).toBe(false);
  });
});
```

`tests/unit/background.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { stepHeat, targetHeat } from '../../src/background/heat';
import { coverLayout, toScreen } from '../../src/background/layout';
import { fpsTooLow, fxOptions, pickTier } from '../../src/background/tier';

describe('coverLayout', () => {
  it('fills a matching viewport exactly', () => {
    const l = coverLayout(1000, 500, 2000, 1000);
    expect(l.scale).toBe(0.5);
    expect(toScreen(l, 0.25, 0.5)).toEqual([250, 250]);
  });
  it('crops the sides on a portrait screen and keeps the centre centred', () => {
    const l = coverLayout(500, 1000, 1672, 941);
    expect(l.offX).toBeLessThan(0);
    const [x, y] = toScreen(l, 0.5, 0.5);
    expect(x).toBeCloseTo(250);
    expect(y).toBeCloseTo(500);
  });
});

describe('heat', () => {
  it('is full under the cursor and zero outside the reach', () => {
    expect(targetHeat(0, 2)).toBe(1);
    expect(targetHeat(74, 2)).toBe(0);
    expect(targetHeat(37, 2)).toBeCloseTo(0.5);
  });
  it('rises fast and fades slowly, snapping tiny values to zero', () => {
    expect(stepHeat(0, 1)).toBeCloseTo(0.18);
    expect(stepHeat(1, 0)).toBeCloseTo(0.96);
    expect(stepHeat(0.001, 0)).toBe(0);
  });
});

describe('tiers', () => {
  it('turns effects off without motion and lowers them on weak devices', () => {
    expect(pickTier({ motion: false })).toBe('off');
    expect(pickTier({ motion: true, deviceMemory: 2 })).toBe('low');
    expect(pickTier({ motion: true, cores: 2 })).toBe('low');
    expect(pickTier({ motion: true, deviceMemory: 8, cores: 8 })).toBe('full');
    expect(pickTier({ motion: true })).toBe('full');
  });
  it('keeps the hover glow for reduced motion but not when the visitor switched effects off', () => {
    expect(fxOptions('off', false).glow).toBe(true);
    expect(fxOptions('off', true).glow).toBe(false);
    expect(fxOptions('off', false).particleRate).toBe(0);
  });
  it('drops sway and light on the low tier and keeps only big stars', () => {
    const low = fxOptions('low', false);
    expect(low.sway).toBe(false);
    expect(low.light).toBe(false);
    expect(low.minStarRadius).toBeGreaterThan(0);
  });
  it('detects frame rates below 40 fps', () => {
    expect(fpsTooLow(Array(90).fill(16.7))).toBe(false);
    expect(fpsTooLow(Array(90).fill(33))).toBe(true);
    expect(fpsTooLow([])).toBe(false);
  });
});
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/motion.test.ts tests/unit/background.test.ts`
Expected: FAIL — нет модулей.

- [ ] **Step 2: Чистые модули**

`src/lib/motion.ts`:
```ts
export const MOTION_KEY = 'ada-motion';
export type StoredMotion = 'on' | 'off' | null;

export function resolveMotion(systemReduced: boolean, stored: StoredMotion): boolean {
  if (stored === 'on') return true;
  if (stored === 'off') return false;
  return !systemReduced;
}

function readStored(): StoredMotion {
  try {
    const v = localStorage.getItem(MOTION_KEY);
    return v === 'on' || v === 'off' ? v : null;
  } catch {
    return null;
  }
}

const reducedQuery = () => window.matchMedia('(prefers-reduced-motion: reduce)');

export function motionAllowed(): boolean {
  return resolveMotion(reducedQuery().matches, readStored());
}

export function userDisabledMotion(): boolean {
  return readStored() === 'off';
}

export function applyMotionAttr(): void {
  document.documentElement.dataset.motion = motionAllowed() ? 'on' : 'off';
}

export function setMotion(on: boolean): void {
  try {
    localStorage.setItem(MOTION_KEY, on ? 'on' : 'off');
  } catch {
    // private mode: the choice lasts until reload
  }
  applyMotionAttr();
  window.dispatchEvent(new CustomEvent('ada:motion'));
}

export function onMotionChange(cb: () => void): () => void {
  const handler = () => cb();
  const mq = reducedQuery();
  window.addEventListener('ada:motion', handler);
  mq.addEventListener('change', handler);
  return () => {
    window.removeEventListener('ada:motion', handler);
    mq.removeEventListener('change', handler);
  };
}
```

`src/background/layout.ts`:
```ts
export interface CoverLayout {
  scale: number;
  offX: number;
  offY: number;
  imgW: number;
  imgH: number;
}

/** Same maths as CSS `object-fit: cover; object-position: center`. */
export function coverLayout(viewW: number, viewH: number, imgW: number, imgH: number): CoverLayout {
  const scale = Math.max(viewW / imgW, viewH / imgH);
  return { scale, offX: (viewW - imgW * scale) / 2, offY: (viewH - imgH * scale) / 2, imgW, imgH };
}

export function toScreen(l: CoverLayout, nx: number, ny: number): [number, number] {
  return [l.offX + nx * l.imgW * l.scale, l.offY + ny * l.imgH * l.scale];
}
```

`src/background/heat.ts`:
```ts
/** How strongly a star should glow for a cursor `distancePx` away (smoothstep, 0..1). */
export function targetHeat(distancePx: number, starRadiusPx: number, hoverRadiusPx = 70): number {
  const reach = hoverRadiusPx + starRadiusPx * 2;
  const t = Math.max(0, 1 - distancePx / reach);
  return t * t * (3 - 2 * t);
}

/** Eases heat toward the target: quick to light up, slow to fade. */
export function stepHeat(current: number, target: number): number {
  const next = current + (target - current) * (target > current ? 0.18 : 0.04);
  return next < 0.002 ? 0 : next;
}
```

`src/background/tier.ts`:
```ts
export type Tier = 'off' | 'low' | 'full';

export interface TierInput {
  motion: boolean;
  deviceMemory?: number;
  cores?: number;
}

export function pickTier({ motion, deviceMemory, cores }: TierInput): Tier {
  if (!motion) return 'off';
  if ((deviceMemory !== undefined && deviceMemory < 4) || (cores !== undefined && cores < 4)) return 'low';
  return 'full';
}

export interface FxOptions {
  sway: boolean;
  light: boolean;
  glow: boolean;
  moonPulse: boolean;
  particleRate: number;
  minStarRadius: number;
}

export function fxOptions(tier: Tier, userDisabled: boolean): FxOptions {
  if (tier === 'full') return { sway: true, light: true, glow: true, moonPulse: true, particleRate: 9, minStarRadius: 0 };
  if (tier === 'low') return { sway: false, light: false, glow: true, moonPulse: true, particleRate: 3, minStarRadius: 0.004 };
  return { sway: false, light: false, glow: !userDisabled, moonPulse: false, particleRate: 0, minStarRadius: 0 };
}

export function fpsTooLow(frameMs: number[], minFps = 40): boolean {
  if (frameMs.length === 0) return false;
  const avg = frameMs.reduce((a, b) => a + b, 0) / frameMs.length;
  return 1000 / avg < minFps;
}
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/motion.test.ts tests/unit/background.test.ts`
Expected: PASS, 10 тестов.

- [ ] **Step 3: Ассеты фона и инструмент пересчёта звёзд**

```bash
mkdir -p public/bg design/tools
cp design/backgrounds/curtain.webp public/bg/curtain.webp
cp design/backgrounds/curtain-stars.json public/bg/curtain-stars.json
```

`design/tools/find-stars.py`. Запуск: `python design/tools/find-stars.py <фон.png> <stars.json> <debug.png>`. Нужны Pillow и numpy. Запускать при каждой замене фона, например на версию высокого разрешения:
```python
"""Find gold stars and moons on the curtain background and write their positions as JSON."""
import json
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageDraw

src, out_json, out_dbg = sys.argv[1], sys.argv[2], sys.argv[3]
img = Image.open(src).convert("RGB")
W, H = img.size
a = np.asarray(img).astype(np.float32)
R, G, B = a[..., 0], a[..., 1], a[..., 2]

row_r, row_b = R.mean(axis=1), B.mean(axis=1)
band_top = H
for y in range(int(H * 0.5), H):
    if row_r[y] > row_b[y] * 1.15 and row_r[y] > 60:
        band_top = y
        break

bright = (R + G + B) / 3
mask = (((R + G) / 2 - B) > 55) & (bright > 120)
mask[band_top - int(H * 0.012):, :] = False

seen = np.zeros_like(mask)
items = []
for y0, x0 in zip(*np.nonzero(mask)):
    if seen[y0, x0]:
        continue
    queue, pts = deque([(y0, x0)]), []
    seen[y0, x0] = True
    while queue:
        y, x = queue.popleft()
        pts.append((y, x))
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True
                queue.append((ny, nx))
    if len(pts) < 4:
        continue
    p = np.array(pts)
    cy, cx = p.mean(axis=0)
    radius = max(np.ptp(p[:, 0]) + 1, np.ptp(p[:, 1]) + 1) / 2
    items.append({
        "x": round(float(cx) / W, 4), "y": round(float(cy) / H, 4), "r": round(float(radius) / W, 4),
        "peak": round(float(bright[p[:, 0], p[:, 1]].max()) / 255, 3),
        "type": "moon" if radius > W * 0.011 else "star",
    })

items.sort(key=lambda i: -i["r"])
with open(out_json, "w", encoding="utf-8") as f:
    json.dump({"width": W, "height": H, "bandTop": round(band_top / H, 4), "count": len(items), "items": items}, f)

dbg = img.copy()
draw = ImageDraw.Draw(dbg)
for it in items:
    x, y, r = it["x"] * W, it["y"] * H, max(it["r"] * W, 3)
    draw.ellipse([x - r - 2, y - r - 2, x + r + 2, y + r + 2], outline=(255, 0, 0) if it["type"] == "moon" else (0, 255, 0), width=2)
draw.line([0, band_top, W, band_top], fill=(255, 0, 255), width=2)
dbg.save(out_dbg)
print(f"{W}x{H} bandTop={band_top / H:.3f} stars={sum(i['type'] == 'star' for i in items)} moons={sum(i['type'] == 'moon' for i in items)}")
```

- [ ] **Step 4: WebGL-слой `src/background/curtain-gl.ts`**

```ts
const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}`;

const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D uImage;
uniform vec2 uView, uImg, uMouse;
uniform float uTime, uSway, uLight, uBand;
void main() {
  float s = max(uView.x / uImg.x, uView.y / uImg.y);
  vec2 px = v * uView;
  vec2 uv = (px - (uView - uImg * s) * .5) / (uImg * s);
  float above = smoothstep(uBand, uBand - .08, uv.y);
  float depth = smoothstep(0., uBand, uv.y);
  float wave = sin(uv.x * 38. - uTime * .9 + sin(uTime * .31) * 2.) * .0016 + sin(uv.x * 11. + uTime * .55) * .0022;
  uv.x += wave * depth * above * uSway;
  vec3 c = texture2D(uImage, uv).rgb;
  float sheen = pow(.5 + .5 * sin(uv.x * 76. - uTime * .9 + sin(uv.y * 3.) * 1.2), 6.) * .05 * above * uSway;
  c += vec3(.35, .4, .7) * sheen;
  vec2 d = (px - uMouse) / uView.y;
  float L = exp(-dot(d, d) * 7.) * uLight;
  c *= 1. + L * .55;
  c += vec3(.25, .22, .12) * L * .12;
  vec2 q = v - .5;
  c *= 1. - .56 * dot(q, q);
  gl_FragColor = vec4(c, 1.);
}`;

export interface GlFrame {
  time: number;
  sway: number;
  light: number;
  mouseX: number;
  mouseY: number;
}

export class CurtainGL {
  private readonly uniforms: Record<string, WebGLUniformLocation | null> = {};

  private constructor(
    private readonly gl: WebGLRenderingContext,
    image: HTMLImageElement,
    private readonly bandTop: number,
  ) {
    const compile = (type: number, src: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link');
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    for (const name of ['uView', 'uImg', 'uMouse', 'uTime', 'uSway', 'uLight', 'uBand']) {
      this.uniforms[name] = gl.getUniformLocation(program, name);
    }
    gl.uniform2f(this.uniforms.uImg, image.naturalWidth, image.naturalHeight);
  }

  static create(canvas: HTMLCanvasElement, image: HTMLImageElement, bandTop: number): CurtainGL | null {
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) return null;
    try {
      return new CurtainGL(gl, image, bandTop);
    } catch (error) {
      console.warn('Curtain shader disabled:', error);
      return null;
    }
  }

  resize(width: number, height: number): void {
    const canvas = this.gl.canvas as HTMLCanvasElement;
    canvas.width = width;
    canvas.height = height;
    this.gl.viewport(0, 0, width, height);
  }

  render(f: GlFrame): void {
    const { gl, uniforms: u } = this;
    gl.uniform2f(u.uView, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform1f(u.uTime, f.time);
    gl.uniform1f(u.uSway, f.sway);
    gl.uniform1f(u.uLight, f.light);
    gl.uniform1f(u.uBand, this.bandTop);
    gl.uniform2f(u.uMouse, f.mouseX, f.mouseY);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  destroy(): void {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
```

- [ ] **Step 5: Слой звёзд `src/background/star-layer.ts`**

```ts
import { stepHeat, targetHeat } from './heat';
import { type CoverLayout, coverLayout, toScreen } from './layout';
import type { FxOptions } from './tier';

export interface StarItem {
  x: number;
  y: number;
  r: number;
  peak: number;
  type: 'star' | 'moon';
}

export interface StarData {
  width: number;
  height: number;
  bandTop: number;
  items: StarItem[];
}

interface Star extends StarItem {
  phase: number;
  spin: number;
  heat: number;
  igniteAt: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  kind: 'fall' | 'burst';
}

function sprite(size: number, draw: (g: CanvasRenderingContext2D, h: number) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d')!, size / 2);
  return c;
}

const FLARE = () =>
  sprite(256, (g, h) => {
    const rg = g.createRadialGradient(h, h, 0, h, h, h);
    rg.addColorStop(0, 'rgba(255,248,220,1)');
    rg.addColorStop(0.08, 'rgba(255,226,150,.9)');
    rg.addColorStop(0.3, 'rgba(230,180,80,.25)');
    rg.addColorStop(1, 'rgba(230,180,80,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, h * 2, h * 2);
    g.globalCompositeOperation = 'lighter';
    for (const [w, hh] of [[h * 0.07, h], [h, h * 0.07]]) {
      const lg = g.createRadialGradient(h, h, 0, h, h, h);
      lg.addColorStop(0, 'rgba(255,250,230,1)');
      lg.addColorStop(1, 'rgba(255,220,140,0)');
      g.fillStyle = lg;
      g.beginPath();
      g.ellipse(h, h, w, hh, 0, 0, Math.PI * 2);
      g.fill();
    }
  });

const HALO = () =>
  sprite(256, (g, h) => {
    const rg = g.createRadialGradient(h, h, 0, h, h, h);
    rg.addColorStop(0, 'rgba(255,236,180,.55)');
    rg.addColorStop(0.45, 'rgba(240,200,120,.18)');
    rg.addColorStop(1, 'rgba(240,200,120,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, h * 2, h * 2);
  });

export class StarLayer {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly stars: Star[];
  private readonly parts: Particle[] = [];
  private readonly flare = FLARE();
  private readonly halo = HALO();
  private layout: CoverLayout;
  private viewW = 0;
  private viewH = 0;
  private dpr = 1;
  private fallAcc = 0;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly data: StarData) {
    this.ctx = canvas.getContext('2d')!;
    this.stars = data.items.map((s) => ({ ...s, phase: Math.random() * Math.PI * 2, spin: Math.random() * Math.PI, heat: 0, igniteAt: 0 }));
    this.layout = coverLayout(1, 1, data.width, data.height);
  }

  resize(viewW: number, viewH: number, dpr: number): void {
    this.viewW = viewW;
    this.viewH = viewH;
    this.dpr = dpr;
    this.canvas.width = Math.round(viewW * dpr);
    this.canvas.height = Math.round(viewH * dpr);
    this.layout = coverLayout(viewW, viewH, this.data.width, this.data.height);
  }

  /** Stars light up stream by stream from top to bottom (intro). */
  igniteSequence(now: number, totalSec: number): void {
    for (const s of this.stars) s.igniteAt = now + (s.y / this.data.bandTop) * totalSec;
  }

  burstAt(x: number, y: number): void {
    let best: Star | null = null;
    let bestD = 60;
    for (const s of this.stars) {
      const [sx, sy] = toScreen(this.layout, s.x, s.y);
      const d = Math.hypot(sx - x, sy - y);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    const nx = best ? best.x : (x - this.layout.offX) / (this.layout.imgW * this.layout.scale);
    const ny = best ? best.y : (y - this.layout.offY) / (this.layout.imgH * this.layout.scale);
    if (best) best.heat = 1.4;
    const n = best?.type === 'moon' ? 44 : best ? 26 : 16;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.03 + Math.random() * 0.09;
      this.parts.push({ x: nx, y: ny, vx: Math.cos(a) * sp * 0.6, vy: Math.sin(a) * sp - 0.02, life: 0, max: 0.8 + Math.random(), size: 1.2 + Math.random() * 2.2, kind: 'burst' });
    }
  }

  /** Draws one frame. Returns true while something is still animating. */
  frame(dt: number, now: number, mouse: { x: number; y: number } | null, o: FxOptions): boolean {
    const { ctx, layout } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.viewW, this.viewH);
    ctx.globalCompositeOperation = 'lighter';
    let busy = o.moonPulse;

    for (const s of this.stars) {
      if (s.type === 'star' && s.r < o.minStarRadius) continue;
      const [sx, sy] = toScreen(layout, s.x, s.y);
      if (sx < -40 || sy < -40 || sx > this.viewW + 40 || sy > this.viewH + 40) continue;
      const rpx = Math.max(s.r * layout.imgW * layout.scale, 1.5);
      let target = o.glow && mouse ? targetHeat(Math.hypot(sx - mouse.x, sy - mouse.y), rpx) : 0;
      if (s.igniteAt > 0) {
        const k = (now - s.igniteAt) / 0.6;
        if (k < 0) busy = true;
        else if (k <= 1) target = Math.max(target, 1 - k);
        else s.igniteAt = 0;
      }
      s.heat = stepHeat(s.heat, target);
      if (s.heat > 0 || target > 0) busy = true;

      if (s.type === 'moon') {
        const pulse = o.moonPulse ? 0.15 * Math.sin(now * 0.8 + s.phase) : 0;
        const size = rpx * (3.2 + s.heat * 2.2);
        ctx.globalAlpha = Math.min(1, 0.35 + pulse + s.heat * 0.9);
        ctx.drawImage(this.halo, sx - size, sy - size, size * 2, size * 2);
        continue;
      }
      if (s.heat <= 0) continue;
      const big = Math.min(1, rpx / 8);
      const glow = rpx * (2.4 + s.heat * 4);
      ctx.globalAlpha = Math.min(1, s.heat * 0.8);
      ctx.drawImage(this.halo, sx - glow, sy - glow, glow * 2, glow * 2);
      const f = rpx * (3 + s.heat * 7) * (0.6 + 0.4 * big);
      ctx.globalAlpha = Math.min(1, s.heat);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(s.spin + now * 0.15 + s.heat * 0.6);
      ctx.drawImage(this.flare, -f, -f, f * 2, f * 2);
      ctx.restore();
    }

    if (o.particleRate > 0) {
      this.fallAcc += dt * o.particleRate;
      while (this.fallAcc > 1) {
        this.fallAcc -= 1;
        const s = this.stars[(Math.random() * this.stars.length) | 0];
        if (s.type === 'star' && s.y < this.data.bandTop - 0.06) {
          this.parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 0.002, vy: 0.012 + Math.random() * 0.02, life: 0, max: 2.5 + Math.random() * 2.5, size: 1 + Math.random() * 1.6, kind: 'fall' });
        }
      }
    }
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.life += dt;
      if (p.life > p.max || (p.kind === 'fall' && p.y > this.data.bandTop - 0.01)) {
        this.parts.splice(i, 1);
        continue;
      }
      if (p.kind === 'burst') {
        p.vy += 0.06 * dt;
        p.vx *= 0.985;
        p.vy *= 0.985;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const [px, py] = toScreen(layout, p.x, p.y);
      const k = p.life / p.max;
      const alpha = (p.kind === 'burst' ? 1 - k : Math.sin(k * Math.PI)) * (0.6 + 0.4 * Math.sin(p.life * 14));
      const size = p.size * (p.kind === 'burst' ? 3.2 : 2.6);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.drawImage(this.flare, px - size * 2, py - size * 2, size * 4, size * 4);
    }
    ctx.globalAlpha = 1;
    return busy || this.parts.length > 0;
  }
}
```

- [ ] **Step 6: Управление фоном `src/background/index.ts`**

```ts
import { motionAllowed, onMotionChange, userDisabledMotion } from '../lib/motion';
import { joinBase } from '../lib/paths';
import { CurtainGL } from './curtain-gl';
import { type StarData, StarLayer } from './star-layer';
import { type FxOptions, fpsTooLow, fxOptions, pickTier, type Tier } from './tier';

export interface BackgroundController {
  readonly tier: Tier;
  igniteSequence(totalSec?: number): void;
}

let controller: BackgroundController | null = null;
let resolveReady: (c: BackgroundController) => void = () => {};
const ready = new Promise<BackgroundController>((resolve) => {
  resolveReady = resolve;
});

export const getBackground = (): BackgroundController | null => controller;
export const whenBackgroundReady = (): Promise<BackgroundController> => ready;

const NO_BURST = 'a, button, input, textarea, select, label, summary, dialog, .panel, [data-no-burst]';

export function mountBackground(): void {
  const root = document.querySelector<HTMLElement>('[data-bg]');
  if (!root || root.dataset.mounted === 'true') return;
  root.dataset.mounted = 'true';
  const stage = root.querySelector<HTMLElement>('[data-bg-stage]')!;
  const img = root.querySelector<HTMLImageElement>('.bg-image')!;
  const glCanvas = root.querySelector<HTMLCanvasElement>('[data-bg-gl]')!;
  const fxCanvas = root.querySelector<HTMLCanvasElement>('[data-bg-fx]')!;
  const starsUrl = joinBase(import.meta.env.BASE_URL, 'bg/curtain-stars.json');

  Promise.all([img.decode().catch(() => undefined), fetch(starsUrl).then((r) => r.json() as Promise<StarData>)])
    .then(([, data]) => start(root, stage, img, glCanvas, fxCanvas, data))
    .catch((error) => {
      console.warn('Background disabled:', error);
      root.dataset.tier = 'off';
    });
}

function start(root: HTMLElement, stage: HTMLElement, img: HTMLImageElement, glCanvas: HTMLCanvasElement, fxCanvas: HTMLCanvasElement, data: StarData): void {
  const stars = new StarLayer(fxCanvas, data);
  const nav = navigator as Navigator & { deviceMemory?: number };
  const t0 = performance.now();
  let gl: CurtainGL | null = null;
  let tier: Tier = 'off';
  let opts: FxOptions = fxOptions('off', false);
  let downgraded = false;
  let mouse: { x: number; y: number } | null = null;
  let dpr = 1;
  let raf = 0;
  let last = t0;
  const probe: number[] = [];

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    stars.resize(w, h, dpr);
    gl?.resize(Math.round(w * dpr), Math.round(h * dpr));
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = (now - t0) / 1000;
    gl?.render({ time: t, sway: opts.sway ? 1 : 0, light: opts.light && mouse ? 1 : 0, mouseX: (mouse?.x ?? 0) * dpr, mouseY: (mouse?.y ?? 0) * dpr });
    const busy = stars.frame(dt, t, mouse, opts);
    if (tier === 'full' && probe.length < 90) {
      probe.push(dt * 1000);
      if (probe.length === 90 && fpsTooLow(probe)) {
        downgraded = true;
        apply();
      }
    }
    if (gl || busy) kick();
  };

  const kick = () => {
    if (raf || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const apply = () => {
    let next = pickTier({ motion: motionAllowed(), deviceMemory: nav.deviceMemory, cores: navigator.hardwareConcurrency });
    if (downgraded && next === 'full') next = 'low';
    if (next === 'full' && !gl) {
      gl = CurtainGL.create(glCanvas, img, data.bandTop);
      if (!gl) next = 'low';
    }
    if (next !== 'full' && gl) {
      gl.destroy();
      gl = null;
    }
    tier = next;
    opts = fxOptions(tier, userDisabledMotion());
    root.dataset.tier = tier;
    glCanvas.hidden = gl === null;
    resize();
    kick();
  };

  const updateShift = () => {
    const inner = document.body.dataset.page !== 'home';
    const shift = inner && motionAllowed() ? -Math.min(window.scrollY * 0.04, 40) : 0;
    stage.style.setProperty('--bg-shift', `${shift}px`);
  };

  const local = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    mouse = local(e);
    kick();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    mouse = null;
    kick();
  });
  window.addEventListener('pointerdown', (e) => {
    const p = local(e);
    if (e.pointerType === 'touch') {
      mouse = p;
      window.setTimeout(() => {
        mouse = null;
        kick();
      }, 700);
    }
    if (opts.particleRate > 0 && !(e.target as Element | null)?.closest(NO_BURST)) stars.burstAt(p.x, p.y);
    kick();
  });
  window.addEventListener('resize', () => {
    resize();
    kick();
  });
  window.addEventListener('scroll', updateShift, { passive: true });
  document.addEventListener('visibilitychange', kick);
  document.addEventListener('astro:page-load', () => {
    updateShift();
    kick();
  });
  onMotionChange(apply);

  controller = {
    get tier() {
      return tier;
    },
    igniteSequence(totalSec = 1.6) {
      stars.igniteSequence((performance.now() - t0) / 1000, totalSec);
      kick();
    },
  };
  apply();
  updateShift();
  resolveReady(controller);
}
```

- [ ] **Step 7: Компоненты, стили, подключение**

`src/components/Background.astro`:
```astro
---
import { url } from '../lib/paths';
---

<div class="bg" aria-hidden="true" data-bg transition:persist="site-background">
  <div class="bg-stage" data-bg-stage>
    <img class="bg-image" src={url('/bg/curtain.webp')} alt="" width="1672" height="941" decoding="async" fetchpriority="high" />
    <canvas class="bg-gl" data-bg-gl hidden></canvas>
    <canvas class="bg-fx" data-bg-fx></canvas>
  </div>
  <div class="bg-dim"></div>
</div>
```

`src/components/MotionToggle.astro`:
```astro
<button class="icon-button" type="button" aria-pressed="true" data-motion-toggle>
  <span class="visually-hidden">Анимации</span>
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M12 2c.6 4.8 2.4 7.2 8 8-5.6.8-7.4 3.2-8 8-.6-4.8-2.4-7.2-8-8 5.6-.8 7.4-3.2 8-8Z"></path>
  </svg>
</button>
```

`src/scripts/motion-toggle.ts`:
```ts
import { motionAllowed, onMotionChange, setMotion } from '../lib/motion';

export function initMotionToggle(): () => void {
  const ac = new AbortController();
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]')];
  const sync = () => buttons.forEach((b) => b.setAttribute('aria-pressed', String(motionAllowed())));
  buttons.forEach((b) => b.addEventListener('click', () => setMotion(!motionAllowed()), { signal: ac.signal }));
  sync();
  const off = onMotionChange(sync);
  return () => {
    ac.abort();
    off();
  };
}
```

`src/styles/background.css`:
```css
.bg { position: fixed; inset: 0; z-index: -1; overflow: hidden; background: var(--night); pointer-events: none; }
.bg-stage { position: absolute; top: -40px; right: 0; bottom: -40px; left: 0; transform: translate3d(0, var(--bg-shift, 0px), 0); }
.bg-image, .bg-gl, .bg-fx { position: absolute; inset: 0; width: 100%; height: 100%; }
.bg-image { object-fit: cover; }
.bg-fx { mix-blend-mode: screen; }
.bg-dim { position: absolute; inset: 0; background: var(--night); opacity: 0; transition: opacity 0.6s ease; }
body[data-page='inner'] .bg-dim { opacity: 0.6; }
```

`src/components/Header.astro` — в `.header-tools` перед кнопкой поиска вставить `<MotionToggle />` и добавить в frontmatter `import MotionToggle from './MotionToggle.astro';`.

`src/layouts/BaseLayout.astro`:
- импорты `import '../styles/background.css';` и `import Background from '../components/Background.astro';`;
- первым элементом `<body>` — `<Background />`;
- в `<head>` перед `<ClientRouter />` — скрипт, который ставит атрибут до первой отрисовки:
```astro
<script is:inline>
  (function () {
    var stored = null;
    try { stored = localStorage.getItem('ada-motion'); } catch (e) {}
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.dataset.motion = stored === 'off' || (stored !== 'on' && reduced) ? 'off' : 'on';
  })();
</script>
```

`src/scripts/main.ts` — добавить:
```ts
import { mountBackground } from '../background';
import { applyMotionAttr, onMotionChange } from '../lib/motion';
import { initMotionToggle } from './motion-toggle';

mountBackground();
onMotionChange(applyMotionAttr);
document.addEventListener('astro:after-swap', applyMotionAttr);
onPage(initMotionToggle);
```

- [ ] **Step 8: e2e-тест фона**

`tests/e2e/background.spec.ts`:
```ts
import { expect, test } from '@playwright/test';

test('the background is animated and survives page navigation', async ({ page, isMobile }) => {
  test.skip(isMobile, 'navigation through the desktop menu');
  await page.goto('/');
  const bg = page.locator('[data-bg]');
  await expect(bg).toHaveAttribute('data-tier', /full|low/);
  await bg.evaluate((el) => {
    (el as HTMLElement).dataset.probe = 'kept';
  });
  await page.getByRole('navigation', { name: 'Основное меню' }).getByRole('link', { name: 'Книги' }).click();
  await expect(page).toHaveURL(/\/books\/$/);
  await expect(page.locator('[data-bg]')).toHaveAttribute('data-probe', 'kept');
});

test('the animation toggle switches effects off and remembers it', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Анимации' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-bg]')).toHaveAttribute('data-tier', 'off');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Анимации' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shows a still background', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-bg]')).toHaveAttribute('data-tier', 'off');
    await expect(page.locator('[data-bg-gl]')).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  });
});
```

Run: `fnm exec --using=24 npx.cmd vitest run && fnm exec --using=24 npx.cmd playwright test`
Expected: PASS везде.

- [ ] **Step 9: Проверка глазами**

Run: `fnm exec --using=24 npm.cmd run dev`, затем открыть `http://localhost:4321/` во встроенном браузере. Проверить по эталону `.superpowers/brainstorm/…/content/curtain-demo.html`:
- звезда под курсором разгорается, соседние подхватывают слабее;
- искры стекают по потокам звёзд;
- складки колышутся, кайма неподвижна;
- клик по звезде даёт россыпь искр;
- на `/books/` фон затемнён.

Остановить dev-сервер.

- [ ] **Step 10: Commit**

```bash
git add src tests public/bg design/tools
git commit -m "feat: interactive curtain background with hover-lit stars and motion toggle" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: Анимации прокрутки, наклон обложек, переворот карточек, курсор-звезда

**Files:**
- Create: `src/scripts/{scroll,tilt,flip,cursor}.ts`, `src/styles/motion.css`
- Modify: `src/layouts/BaseLayout.astro`, `src/scripts/main.ts`
- Test: `tests/unit/tilt.test.ts`, `tests/e2e/motion.spec.ts`

**Interfaces:**
- Consumes:
  - `motionAllowed`, `onMotionChange`;
  - атрибуты `[data-reveal]`, `[data-reveal="lines"]`, `[data-parallax]`, `[data-tilt]`;
  - пути `.lace-divider path`;
  - события `ada:filter-before` / `ada:filter-after`.
- Produces:
  - `tiltFromPointer(rect, x, y, max?) => { rx, ry, gx, gy }`, `initScroll()`, `initTilt()`, `initCursor()`;
  - класс `html.reveal-armed`;
  - класс `html.star-cursor`;
  - элемент `[data-cursor]` в макете.

- [ ] **Step 1: Падающий тест наклона**

`tests/unit/tilt.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { tiltFromPointer } from '../../src/scripts/tilt';

const rect = { left: 100, top: 100, width: 200, height: 300 };

describe('tiltFromPointer', () => {
  it('is flat in the centre with the glint in the middle', () => {
    expect(tiltFromPointer(rect, 200, 250)).toEqual({ rx: 0, ry: 0, gx: 50, gy: 50 });
  });
  it('tilts fully at the top-left corner', () => {
    expect(tiltFromPointer(rect, 100, 100)).toEqual({ rx: 8, ry: -8, gx: 0, gy: 0 });
  });
  it('clamps pointers outside the element', () => {
    expect(tiltFromPointer(rect, 1000, 1000)).toEqual({ rx: -8, ry: 8, gx: 100, gy: 100 });
  });
});
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/tilt.test.ts`
Expected: FAIL — нет модуля.

- [ ] **Step 2: Модули**

`src/scripts/tilt.ts`:
```ts
import { motionAllowed } from '../lib/motion';

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function tiltFromPointer(rect: Rect, x: number, y: number, max = 8): { rx: number; ry: number; gx: number; gy: number } {
  const px = Math.min(1, Math.max(0, (x - rect.left) / rect.width));
  const py = Math.min(1, Math.max(0, (y - rect.top) / rect.height));
  return {
    rx: Number(((0.5 - py) * 2 * max).toFixed(2)),
    ry: Number(((px - 0.5) * 2 * max).toFixed(2)),
    gx: Math.round(px * 100),
    gy: Math.round(py * 100),
  };
}

export function initTilt(): () => void {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  const ac = new AbortController();
  for (const el of document.querySelectorAll<HTMLElement>('[data-tilt]')) {
    el.addEventListener('pointermove', (e) => {
      if (!motionAllowed()) return;
      const t = tiltFromPointer(el.getBoundingClientRect(), e.clientX, e.clientY);
      el.style.setProperty('--rx', String(t.rx));
      el.style.setProperty('--ry', String(t.ry));
      el.style.setProperty('--gx', String(t.gx));
      el.style.setProperty('--gy', String(t.gy));
    }, { signal: ac.signal });
    el.addEventListener('pointerleave', () => {
      for (const v of ['--rx', '--ry', '--gx', '--gy']) el.style.removeProperty(v);
    }, { signal: ac.signal });
  }
  return () => ac.abort();
}
```

`src/scripts/scroll.ts`:
```ts
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { motionAllowed, onMotionChange } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger, SplitText);

let lenis: Lenis | null = null;

function setLenis(on: boolean): void {
  if (on && !lenis) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
  } else if (!on && lenis) {
    lenis.destroy();
    lenis = null;
  }
}

gsap.ticker.add((time) => lenis?.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

onMotionChange(() => {
  const on = motionAllowed();
  setLenis(on);
  if (!on) {
    ScrollTrigger.getAll().forEach((t) => t.kill());
    gsap.set('[data-reveal], .lace-divider path', { clearProps: 'opacity,transform,strokeDashoffset' });
  }
});

export function initScroll(): () => void {
  const allowed = motionAllowed();
  setLenis(allowed);
  document.documentElement.classList.add('reveal-armed');
  lenis?.resize();
  const main = document.querySelector<HTMLElement>('main');
  if (!allowed || !main) return () => {};

  const ctx = gsap.context(() => {
    for (const el of main.querySelectorAll<HTMLElement>('[data-reveal]')) {
      if (el.dataset.reveal === 'lines') {
        gsap.set(el, { opacity: 1 });
        const split = SplitText.create(el, { type: 'lines', mask: 'lines' });
        gsap.from(split.lines, { yPercent: 100, duration: 0.9, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
      } else {
        gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
      }
    }
    for (const path of main.querySelectorAll<SVGPathElement>('.lace-divider path')) {
      gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: path, start: 'top 95%', once: true } });
    }
    for (const el of main.querySelectorAll<HTMLElement>('[data-parallax]')) {
      gsap.fromTo(el, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: el, scrub: true } });
    }
  }, main);
  requestAnimationFrame(() => ScrollTrigger.refresh());
  return () => ctx.revert();
}
```

`src/scripts/flip.ts`:
```ts
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { motionAllowed } from '../lib/motion';

gsap.registerPlugin(Flip);
let state: ReturnType<typeof Flip.getState> | null = null;

document.addEventListener('ada:filter-before', (event) => {
  if (!motionAllowed()) return;
  state = Flip.getState((event as CustomEvent<{ items: HTMLElement[] }>).detail.items);
});

document.addEventListener('ada:filter-after', () => {
  if (!state) return;
  Flip.from(state, {
    duration: 0.5,
    ease: 'power2.inOut',
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.4 }),
  });
  state = null;
});
```

`src/scripts/cursor.ts`:
```ts
import { motionAllowed, onMotionChange } from '../lib/motion';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export function initCursor(): void {
  const root = document.querySelector<HTMLElement>('[data-cursor]');
  if (!root || root.dataset.ready === 'true') return;
  root.dataset.ready = 'true';
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const star = root.querySelector<HTMLElement>('.cursor-star')!;
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const sparks: Spark[] = [];
  let raf = 0;
  let last = performance.now();
  let lastX = -1;
  let lastY = -1;

  const enabled = () => fine.matches && motionAllowed();
  const applyClass = () => document.documentElement.classList.toggle('star-cursor', enabled());
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 30 * dt;
      const a = s.life / 0.6;
      ctx.globalAlpha = a;
      ctx.fillStyle = '#f3d68a';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 1.6 * a + 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (sparks.length > 0) raf = requestAnimationFrame(tick);
  };

  window.addEventListener('pointermove', (e) => {
    if (!enabled() || e.pointerType !== 'mouse') return;
    star.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    const target = e.target as Element | null;
    root.classList.toggle('is-hover', !!target?.closest('a, button, [role="button"], [data-tilt], label, summary'));
    root.classList.toggle('is-text', !!target?.closest('input, textarea, [contenteditable="true"]'));
    if (lastX < 0) {
      lastX = e.clientX;
      lastY = e.clientY;
    } else if (Math.hypot(e.clientX - lastX, e.clientY - lastY) > 14 && sparks.length < 60) {
      sparks.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40, life: 0.6 });
      lastX = e.clientX;
      lastY = e.clientY;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }
  }, { passive: true });
  document.addEventListener('mouseleave', () => root.classList.add('is-away'));
  document.addEventListener('mouseenter', () => root.classList.remove('is-away'));
  window.addEventListener('resize', resize);
  fine.addEventListener('change', applyClass);
  onMotionChange(applyClass);
  document.addEventListener('astro:after-swap', applyClass);
  resize();
  applyClass();
}
```

- [ ] **Step 3: Стили `src/styles/motion.css`**

```css
html[data-motion='on'] [data-reveal] { opacity: 0; }
html[data-motion='on']:not(.reveal-armed) [data-reveal] { animation: reveal-fallback 0s 2.5s forwards; }
@keyframes reveal-fallback { to { opacity: 1; } }
html[data-motion='on'].reveal-armed .lace-divider path { stroke-dasharray: 1; stroke-dashoffset: 1; }
html[data-motion='off'] *, html[data-motion='off'] *::before, html[data-motion='off'] *::after { transition-duration: 0s !important; animation-duration: 0s !important; scroll-behavior: auto !important; }

[data-tilt] { transform: perspective(900px) rotateX(calc(var(--rx, 0) * 1deg)) rotateY(calc(var(--ry, 0) * 1deg)); transition: transform 0.25s ease; transform-style: preserve-3d; }
.book-glint { position: absolute; inset: 0; background: radial-gradient(circle at calc(var(--gx, 50) * 1%) calc(var(--gy, 50) * 1%), rgb(255 240 200 / 0.35), transparent 45%); mix-blend-mode: screen; opacity: 0; transition: opacity 0.3s; pointer-events: none; }
.book-cover:hover .book-glint { opacity: 1; }

@media (hover: hover) and (pointer: fine) {
  .character-card .card-inner { display: grid; gap: 0; transform-style: preserve-3d; transition: transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1); }
  .character-card .card-face { grid-area: 1 / 1; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
  .character-card .card-back { display: grid; align-content: center; transform: rotateY(180deg); }
  .character-card:hover .card-inner, .character-card:focus-within .card-inner { transform: rotateY(180deg); }
}

.btn::after { content: ''; position: absolute; right: 12%; bottom: -8px; left: 12%; height: 8px; background: var(--lace-edge) repeat-x center / 16px 8px; clip-path: inset(0 100% 0 0); transition: clip-path 0.5s ease; }
.btn:hover::after, .btn:focus-visible::after { clip-path: inset(0 0 0 0); }

.cursor { display: none; }
html.star-cursor, html.star-cursor * { cursor: none; }
html.star-cursor input, html.star-cursor textarea { cursor: text; }
html.star-cursor .cursor { position: fixed; inset: 0; z-index: 200; display: block; pointer-events: none; }
.cursor canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.cursor-star { position: absolute; top: 0; left: 0; width: 22px; height: 22px; margin: -11px 0 0 -11px; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 1c.7 6 3.3 9 11 11-7.7 2-10.3 5-11 11-.7-6-3.3-9-11-11 7.7-2 10.3-5 11-11Z' fill='%23f3d68a'/%3E%3C/svg%3E") center / contain no-repeat; filter: drop-shadow(0 0 6px rgb(243 214 138 / 0.8)); transition: scale 0.2s ease, opacity 0.2s ease; }
.cursor.is-hover .cursor-star { scale: 1.6; }
.cursor.is-text .cursor-star, .cursor.is-away .cursor-star { opacity: 0; }
```

- [ ] **Step 4: Подключение**

`src/layouts/BaseLayout.astro`:
- импорт `import '../styles/motion.css';`;
- после `<Background />`:
```astro
<div class="cursor" aria-hidden="true" data-cursor transition:persist="cursor">
  <canvas></canvas>
  <span class="cursor-star"></span>
</div>
```

`src/scripts/main.ts` — добавить:
```ts
import './flip';
import { initCursor } from './cursor';
import { initScroll } from './scroll';
import { initTilt } from './tilt';

initCursor();
onPage(initScroll);
onPage(initTilt);
```

- [ ] **Step 5: e2e-тест анимаций**

`tests/e2e/motion.spec.ts`:
```ts
import { expect, test } from '@playwright/test';

test('content fades in and ends fully visible', async ({ page }) => {
  await page.goto('/books/');
  await expect(page.locator('.book-card').first()).toHaveCSS('opacity', '1');
});

test('book covers tilt toward the pointer', async ({ page, isMobile }) => {
  test.skip(isMobile, 'hover effect');
  await page.goto('/books/');
  const cover = page.locator('[data-tilt]').first();
  const box = (await cover.boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + 5);
  await expect.poll(() => cover.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--rx'))).not.toBe('');
});

test('the star cursor replaces the mouse pointer on desktop', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no mouse on phones');
  await page.goto('/');
  await page.mouse.move(200, 200);
  await expect(page.locator('html')).toHaveClass(/star-cursor/);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('everything is visible immediately and the cursor stays native', async ({ page }) => {
    await page.goto('/books/');
    await expect(page.locator('.book-card').last()).toHaveCSS('opacity', '1');
    await expect(page.locator('html')).not.toHaveClass(/star-cursor/);
  });
});
```

Run: `fnm exec --using=24 npx.cmd vitest run && fnm exec --using=24 npx.cmd playwright test`
Expected: PASS везде, включая тесты прошлых задач (фильтры теперь анимируются через Flip).

- [ ] **Step 6: Commit**

```bash
git add src tests
git commit -m "feat: scroll reveals, lace stitching, cover tilt, card flip and star cursor" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 12: Переход-занавес между страницами и заставка

**Files:**
- Create: `src/components/CurtainTransition.astro`, `src/styles/curtain.css`, `src/scripts/transition-rules.ts`, `src/scripts/transitions.ts`, `src/scripts/intro.ts`
- Modify: `src/layouts/BaseLayout.astro`, `src/scripts/main.ts`
- Test: `tests/unit/transitions.test.ts`, `tests/e2e/transitions.spec.ts`

Чистые правила лежат в `transition-rules.ts` отдельно: `transitions.ts` при импорте вешает слушатели на `document`, а `intro.ts` тянет GSAP. В Node-тестах ни то ни другое загружать нельзя.

**Interfaces:**
- Consumes:
  - `TransitionBeforePreparationEvent` с полями `loader` и `sourceElement`;
  - `data-transition="morph"` на ссылках;
  - `whenBackgroundReady()`;
  - `[data-intro-title]`, `[data-intro-fade]`.
- Produces:
  - `shouldUseCurtain({ motion, morph, samePage })`, `shouldPlayIntro({ isHome, motion, seen })`, `INTRO_KEY = 'ada-intro'` — всё в `transition-rules.ts`;
  - `initIntro()` в `intro.ts`;
  - атрибуты `html[data-curtain="closing" | "closed" | "open"]` и `html[data-intro="playing" | "played" | "skipped"]`.

- [ ] **Step 1: Падающий тест**

`tests/unit/transitions.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { shouldPlayIntro, shouldUseCurtain } from '../../src/scripts/transition-rules';

describe('shouldUseCurtain', () => {
  it('closes the curtain between sections when motion is allowed', () => {
    expect(shouldUseCurtain({ motion: true, morph: false, samePage: false })).toBe(true);
  });
  it('skips it for morph links, same-page jumps and reduced motion', () => {
    expect(shouldUseCurtain({ motion: true, morph: true, samePage: false })).toBe(false);
    expect(shouldUseCurtain({ motion: true, morph: false, samePage: true })).toBe(false);
    expect(shouldUseCurtain({ motion: false, morph: false, samePage: false })).toBe(false);
  });
});

describe('shouldPlayIntro', () => {
  it('plays once per session on the home page', () => {
    expect(shouldPlayIntro({ isHome: true, motion: true, seen: false })).toBe(true);
    expect(shouldPlayIntro({ isHome: true, motion: true, seen: true })).toBe(false);
    expect(shouldPlayIntro({ isHome: false, motion: true, seen: false })).toBe(false);
    expect(shouldPlayIntro({ isHome: true, motion: false, seen: false })).toBe(false);
  });
});
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/transitions.test.ts`
Expected: FAIL — нет модуля.

`src/scripts/transition-rules.ts`:
```ts
export const INTRO_KEY = 'ada-intro';

export function shouldUseCurtain(o: { motion: boolean; morph: boolean; samePage: boolean }): boolean {
  return o.motion && !o.morph && !o.samePage;
}

export function shouldPlayIntro(o: { isHome: boolean; motion: boolean; seen: boolean }): boolean {
  return o.isHome && o.motion && !o.seen;
}
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/transitions.test.ts`
Expected: PASS, 3 теста.

- [ ] **Step 2: Занавес**

`src/scripts/transitions.ts`:
```ts
import type { TransitionBeforePreparationEvent } from 'astro:transitions/client';
import { gsap } from 'gsap';
import { motionAllowed } from '../lib/motion';
import { shouldUseCurtain } from './transition-rules';

let closed = false;

function halves(): [Element, Element] | null {
  const root = document.querySelector('[data-curtain]');
  const left = root?.querySelector('.curtain-left');
  const right = root?.querySelector('.curtain-right');
  return left && right ? [left, right] : null;
}

function closeCurtain(): Promise<void> {
  const h = halves();
  if (!h) return Promise.resolve();
  closed = true;
  document.documentElement.dataset.curtain = 'closing';
  return new Promise((resolve) => {
    gsap
      .timeline({
        onComplete: () => {
          document.documentElement.dataset.curtain = 'closed';
          resolve();
        },
      })
      .to(h[0], { x: 0, xPercent: 0, duration: 0.45, ease: 'power3.in' }, 0)
      .to(h[1], { x: 0, xPercent: 0, duration: 0.45, ease: 'power3.in' }, 0);
  });
}

function openCurtain(): void {
  if (!closed) return;
  closed = false;
  const h = halves();
  if (!h) return;
  gsap
    .timeline({
      delay: 0.05,
      onComplete: () => {
        document.documentElement.dataset.curtain = 'open';
      },
    })
    .to(h[0], { xPercent: -101, duration: 0.6, ease: 'power3.out' }, 0)
    .to(h[1], { xPercent: 101, duration: 0.6, ease: 'power3.out' }, 0);
}

document.addEventListener('astro:before-preparation', (event) => {
  const e = event as TransitionBeforePreparationEvent;
  const morph = Boolean(e.sourceElement?.closest('[data-transition="morph"]'));
  if (!shouldUseCurtain({ motion: motionAllowed(), morph, samePage: e.from.pathname === e.to.pathname })) return;
  const originalLoader = e.loader;
  e.loader = async function () {
    await Promise.all([closeCurtain(), originalLoader()]);
  };
});

document.addEventListener('astro:page-load', openCurtain);
```

`src/components/CurtainTransition.astro`:
```astro
---
import { url } from '../lib/paths';
---

<div class="curtain" aria-hidden="true" data-curtain transition:persist="curtain" style={`--curtain-image: url('${url('/bg/curtain.webp')}')`}>
  <div class="curtain-half curtain-left"></div>
  <div class="curtain-half curtain-right"></div>
</div>
```

`src/styles/curtain.css`:
```css
.curtain { position: fixed; inset: 0; z-index: 90; display: flex; pointer-events: none; }
.curtain-half { flex: 1 1 50%; background-color: var(--velvet); background-image: var(--curtain-image); background-size: cover; box-shadow: 0 0 50px rgb(0 0 0 / 0.65); }
.curtain-left { border-right: 3px solid var(--gold); background-position: left center; transform: translateX(-101%); }
.curtain-right { border-left: 3px solid var(--gold); background-position: right center; transform: translateX(101%); }
html.intro-pending [data-intro-title], html.intro-pending [data-intro-fade] { opacity: 0; animation: reveal-fallback 0s 3s forwards; }
```

- [ ] **Step 3: Заставка `src/scripts/intro.ts`**

```ts
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { whenBackgroundReady } from '../background';
import { motionAllowed } from '../lib/motion';
import { INTRO_KEY, shouldPlayIntro } from './transition-rules';

gsap.registerPlugin(SplitText);

export function initIntro(): () => void {
  const root = document.documentElement;
  const isHome = document.body.dataset.page === 'home';
  let seen = false;
  try {
    seen = sessionStorage.getItem(INTRO_KEY) === 'seen';
  } catch {
    seen = true;
  }
  if (!shouldPlayIntro({ isHome, motion: motionAllowed(), seen })) {
    root.classList.remove('intro-pending');
    if (isHome) root.dataset.intro = 'skipped';
    return () => {};
  }
  try {
    sessionStorage.setItem(INTRO_KEY, 'seen');
  } catch {
    // ignore
  }
  root.dataset.intro = 'playing';
  const title = document.querySelector<HTMLElement>('[data-intro-title]');
  const fades = document.querySelectorAll<HTMLElement>('[data-intro-fade]');
  const split = title ? SplitText.create(title, { type: 'chars' }) : null;
  void whenBackgroundReady().then((bg) => bg.igniteSequence(1.6));

  const tl = gsap.timeline({
    onComplete: () => {
      root.dataset.intro = 'played';
      split?.revert();
    },
  });
  tl.set([title, ...fades].filter((el): el is HTMLElement => el !== null), { opacity: 1 });
  root.classList.remove('intro-pending');
  if (split) tl.from(split.chars, { opacity: 0, y: 18, duration: 0.6, stagger: 0.06, ease: 'power2.out' }, 0.3);
  tl.from(fades, { opacity: 0, y: 12, duration: 0.8, stagger: 0.15 }, 0.9);
  return () => {
    tl.kill();
    split?.revert();
  };
}
```

- [ ] **Step 4: Подключение**

`src/layouts/BaseLayout.astro`:
- импорты `import '../styles/curtain.css';` и `import CurtainTransition from '../components/CurtainTransition.astro';`;
- `<CurtainTransition />` сразу после элемента курсора;
- в `<head>` после inline-скрипта `data-motion` — второй скрипт, чтобы заставка не мигала до запуска JS:
```astro
<script is:inline define:vars={{ base: import.meta.env.BASE_URL }}>
  (function () {
    var seen = false;
    try { seen = sessionStorage.getItem('ada-intro') === 'seen'; } catch (e) { seen = true; }
    if (location.pathname === base && !seen && document.documentElement.dataset.motion === 'on') {
      document.documentElement.classList.add('intro-pending');
    }
  })();
</script>
```

`src/scripts/main.ts` — добавить:
```ts
import './transitions';
import { initIntro } from './intro';

onPage(initIntro);
```

- [ ] **Step 5: e2e-тест**

`tests/e2e/transitions.spec.ts`:
```ts
import { expect, test } from '@playwright/test';

async function recordCurtain(page: import('@playwright/test').Page) {
  await page.evaluate(() => {
    const log: string[] = [];
    (window as unknown as { __curtain: string[] }).__curtain = log;
    new MutationObserver(() => log.push(document.documentElement.dataset.curtain ?? '')).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-curtain'],
    });
  });
}
const curtainLog = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (window as unknown as { __curtain: string[] }).__curtain);

test('the curtain closes and opens when changing sections', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop menu');
  await page.goto('/about/');
  await recordCurtain(page);
  await page.getByRole('navigation', { name: 'Основное меню' }).getByRole('link', { name: 'Контакты' }).click();
  await expect(page).toHaveURL(/\/contacts\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-curtain', 'open');
  expect(await curtainLog(page)).toContain('closed');
});

test('opening a book morphs the cover without the curtain', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same behaviour, checked once');
  await page.goto('/books/');
  await recordCurtain(page);
  await page.getByRole('link', { name: /Разорвать Оковы/ }).first().click();
  await expect(page).toHaveURL(/\/books\/razorvat-okovy\/$/);
  expect(await curtainLog(page)).not.toContain('closing');
});

test('the intro plays once per session on the home page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'played', { timeout: 8000 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ада Астарта');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'skipped');
});
```

Run: `fnm exec --using=24 npx.cmd vitest run && fnm exec --using=24 npx.cmd playwright test`
Expected: PASS везде.

- [ ] **Step 6: Commit**

```bash
git add src tests
git commit -m "feat: curtain page transitions, cover morph and one-time intro" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 13: Проверка ссылок с base-путём, Lighthouse, README

**Files:**
- Create: `scripts/lib/links.mjs`, `scripts/check-links.mjs`, `README.md`
- Test: `tests/unit/links.test.ts`

**Interfaces:**
- Produces:
  - `extractLinks(html): string[]`;
  - `findBrokenLinks(pages: { file; html }[], base, exists: (distPath) => boolean): string[]`;
  - команда `npm run check:links`.

- [ ] **Step 1: Падающий тест**

`tests/unit/links.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { extractLinks, findBrokenLinks } from '../../scripts/lib/links.mjs';

describe('extractLinks', () => {
  it('collects href, src and every srcset candidate in document order', () => {
    expect(extractLinks('<a href="/b/x/">x</a><img src="/b/a.webp" srcset="/b/a-1.webp 1x, /b/a-2.webp 2x">')).toEqual([
      '/b/x/', '/b/a.webp', '/b/a-1.webp', '/b/a-2.webp',
    ]);
  });
});

describe('findBrokenLinks', () => {
  const exists = (p: string) => ['index.html', 'books/index.html', '_astro/a.css'].includes(p);

  it('accepts internal links inside the base and skips external ones', () => {
    const html = '<a href="/b/books/">x</a><link href="/b/_astro/a.css"><a href="https://x.y">e</a><a href="#top">t</a><a href="mailto:a@b.c">m</a>';
    expect(findBrokenLinks([{ file: 'index.html', html }], '/b/', exists)).toEqual([]);
  });

  it('reports missing pages and links that forgot the base', () => {
    const html = '<a href="/b/stories/">x</a><a href="/books/">y</a>';
    expect(findBrokenLinks([{ file: 'index.html', html }], '/b/', exists)).toEqual([
      'index.html: broken link /b/stories/',
      'index.html: link outside base /books/',
    ]);
  });
});
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/links.test.ts`
Expected: FAIL — нет модуля.

- [ ] **Step 2: Реализация**

`scripts/lib/links.mjs`:
```js
// @ts-check

/** @param {string} html @returns {string[]} */
export function extractLinks(html) {
  /** @type {string[]} */
  const out = [];
  const re = /\s(?:href|src)="([^"]+)"|\ssrcset="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[1]) out.push(m[1]);
    else for (const part of m[2].split(',')) {
      const candidate = part.trim().split(/\s+/)[0];
      if (candidate) out.push(candidate);
    }
  }
  return out;
}

/**
 * @param {{ file: string; html: string }[]} pages
 * @param {string} base  site base with a trailing slash, e.g. "/ada-test-base/"
 * @param {(distPath: string) => boolean} exists
 * @returns {string[]}
 */
export function findBrokenLinks(pages, base, exists) {
  /** @type {string[]} */
  const problems = [];
  for (const { file, html } of pages) {
    for (const raw of extractLinks(html)) {
      if (/^(https?:|mailto:|tel:|data:|#)/.test(raw)) continue;
      const path = raw.split(/[?#]/)[0];
      if (!path.startsWith('/')) {
        problems.push(`${file}: relative link ${raw}`);
        continue;
      }
      if (!path.startsWith(base)) {
        problems.push(`${file}: link outside base ${raw}`);
        continue;
      }
      const rel = path.slice(base.length);
      const target = rel === '' || rel.endsWith('/') ? `${rel}index.html` : rel;
      if (!exists(decodeURIComponent(target))) problems.push(`${file}: broken link ${raw}`);
    }
  }
  return problems;
}
```

`scripts/check-links.mjs`:
```js
// @ts-check
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { findBrokenLinks } from './lib/links.mjs';

const BASE = '/ada-test-base/';
execSync('npx astro build', {
  stdio: 'inherit',
  env: { ...process.env, BASE_PATH: BASE.slice(0, -1), SITE_URL: 'http://localhost' },
});

/** @param {string} dir @returns {string[]} */
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]));

const pages = walk('dist')
  .filter((f) => f.endsWith('.html'))
  .map((f) => ({ file: relative('dist', f).replaceAll('\\', '/'), html: readFileSync(f, 'utf8') }));
const problems = findBrokenLinks(pages, BASE, (p) => existsSync(join('dist', p)));

if (problems.length > 0) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} broken links`);
  process.exit(1);
}
console.log(`Checked ${pages.length} pages with base ${BASE}: no broken links. Run "npm run build" again before previewing.`);
```

Run: `fnm exec --using=24 npx.cmd vitest run tests/unit/links.test.ts && fnm exec --using=24 npm.cmd run check:links`
Expected: тесты PASS. Затем `Checked N pages with base /ada-test-base/: no broken links.` при N ≥ 45. Если в выводе есть `link outside base` — ссылку строят мимо `url()` или `routes`; исправить в указанном файле.

- [ ] **Step 3: Lighthouse (мобильный профиль)**

```bash
fnm exec --using=24 npm.cmd run build
fnm exec --using=24 npm.cmd run preview -- --host 127.0.0.1 --port 4321
```
В другой вкладке терминала:
```bash
mkdir -p .tmp
fnm exec --using=24 npx.cmd --yes lighthouse http://127.0.0.1:4321/ --form-factor=mobile --screenEmulation.mobile --only-categories=performance,accessibility --output=html --output-path=.tmp/lighthouse-home.html --chrome-flags="--headless=new"
fnm exec --using=24 npx.cmd --yes lighthouse http://127.0.0.1:4321/books/povelitel-smerti/ --form-factor=mobile --screenEmulation.mobile --only-categories=performance,accessibility --output=html --output-path=.tmp/lighthouse-book.html --chrome-flags="--headless=new"
```
Expected (цели спеки): Performance ≥ 85, LCP < 2.5 с, CLS < 0.1, Accessibility ≥ 95.

Если цель не достигнута, исправить и записать в коммит, что изменено:
- при низком LCP — ограничить `widths` у картинок и проверить `fetchpriority` фона;
- при низкой доступности — исправить замечания по контрасту и подписям.

Остановить preview.

- [ ] **Step 4: Ручная проверка**

Во встроенном браузере открыть `fnm exec --using=24 npm.cmd run preview` на ширине 375, 768 и 1440 px. Проверить:
- меню на телефоне;
- клавиатурную навигацию: Tab по шапке, Ctrl+K, стрелки в поиске, Esc в просмотре фото;
- режим «Анимации выкл»;
- что на 375 px фон кадрируется по центру.

Найденное оформить исправлениями или вписать в раздел «Известные ограничения» README.

- [ ] **Step 5: `README.md`**

```md
# Сайт Ады Астарты

Статический сайт на Astro 7. Публикуется на GitHub Pages.

## Запуск

Нужен Node 24 (через fnm). Все команды — из корня проекта:

- `fnm exec --using=24 npm.cmd install` — зависимости (публичный реестр задан в `.npmrc`);
- `fnm exec --using=24 npm.cmd run dev` — разработка на http://localhost:4321;
- `fnm exec --using=24 npm.cmd run build` — сборка в `dist/`;
- `fnm exec --using=24 npx.cmd vitest run` — юнит-тесты;
- `fnm exec --using=24 npx.cmd playwright test` — e2e-тесты (сами собирают сайт);
- `fnm exec --using=24 npm.cmd run check:links` — проверка ссылок с base-путём.

## Как добавить контент

Все тексты лежат в `src/content/`, картинки — в `src/assets/`. Путь к картинке пишется относительно файла записи. После правки достаточно собрать сайт: страницы, ссылки, фильтры и поиск обновятся сами.

- **Персонаж** — строка в `src/content/characters.yaml`. `id` строится как `<книга>/<латиница>`, например `povelitel-smerti/leonhard`. Страница появится по адресу `/books/povelitel-smerti/leonhard/`.
- **Иллюстрация или мерч** — запись в `src/content/artworks.yaml`. Укажите `kind`, `artist`, `book` и список `characters`.
- **Фотосет** — запись в `src/content/cosplay.yaml`. Если участник скрыл имя, не добавляйте его в `cosplayers`, а увеличьте `anonymousCosplayers`.
- **Человек** (художник, косплеер, фотограф) — `src/content/people.yaml`. Ссылки задаются в `links`.
- **Новость** — новый файл `.md` в `src/content/news/`. Меньший `order` показывается выше.
- **Книга** — новый файл `.md` в `src/content/books/`.

Если ссылка указывает на несуществующую запись, сборка остановится и покажет, где ошибка.

## Фон «Занавес»

Файлы фона: `public/bg/curtain.webp`, координаты звёзд — `public/bg/curtain-stars.json`. При замене картинки координаты нужно пересчитать:

`python design/tools/find-stars.py design/backgrounds/<новый>.png public/bg/curtain-stars.json .tmp/stars-debug.png`

Затем сохранить `<новый>.webp` как `public/bg/curtain.webp` и поправить `width`/`height` в `src/components/Background.astro`.

## Публикация

1. Создать публичный репозиторий на GitHub и отправить ветку `main`.
2. В Settings → Pages выбрать Source: **GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` сам подставит адрес вида `https://<аккаунт>.github.io/<репозиторий>/`.

**Свой домен:**
- в Settings → Variables задать `SITE_URL=https://<домен>` и `BASE_PATH=/`;
- добавить файл `public/CNAME` с доменом.
```

- [ ] **Step 6: Финальный прогон и commit**

Run: `fnm exec --using=24 npm.cmd run check && fnm exec --using=24 npx.cmd vitest run && fnm exec --using=24 npx.cmd playwright test && fnm exec --using=24 npm.cmd run build`
Expected: `0 errors`, все тесты PASS, сборка `Complete!` (с base `/` для локального preview).

```bash
git add scripts tests README.md
git commit -m "chore: base-path link checker, Lighthouse pass and README" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Вне плана (решения за пользователем, спека §13)

- **Фон высокого разрешения** (≥ 2560 px) и проверка кадрирования на телефоне. Инструмент пересчёта звёзд — Task 10, порядок замены — в README.
- **Прямые ссылки «читать» на каждую книгу.** Поле `readLinks` в книге уже есть; пока пусто, показываются общие площадки.
- **Подтверждение группировки фото косплея у Ады** (`src/content/cosplay.yaml`).
- **Аккаунт GitHub, репозиторий, свой домен и сама публикация** — push делает пользователь.
- **Биографии персонажей для досье** — сейчас досье показывают имя, возраст, роль, арт и косплей.
