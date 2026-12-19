# Сайт Ады Астарты

Статический сайт на Astro 7. Публикуется на GitHub Pages.

## Запуск

Нужен Node 24 (через fnm). Все команды — из корня проекта:

- `fnm exec --using=24 npm.cmd install` — зависимости (публичный реестр задан в `.npmrc`);
- `fnm exec --using=24 npm.cmd run dev -- --port 4400` — разработка на http://localhost:4400;
- `fnm exec --using=24 npm.cmd run build` — сборка в `dist/`;
- `fnm exec --using=24 npx.cmd vitest run` — юнит-тесты;
- `fnm exec --using=24 npx.cmd playwright test` — e2e-тесты (сами собирают сайт);
- `fnm exec --using=24 npm.cmd run check:links` — проверка ссылок с base-путём.

Порт 4400 вместо стандартного 4321: на этой машине Windows резервирует диапазон TCP-портов 4255–4354, и 4321 в него попадает.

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

## Известные ограничения

- Lighthouse (мобильный профиль, headless Chrome без GPU): доступность 100, CLS 0, но производительность ниже цели (главная ≈ 66, книга ≈ 80), LCP главной ≈ 5 с, книги ≈ 2,8 с. Основная причина — непрерывная WebGL-отрисовка занавеса на программном рендере под 4-кратным замедлением CPU; на устройствах с GPU нагрузка заметно ниже.
