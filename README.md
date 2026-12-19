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

Все тексты лежат в `src/content/`, картинки — в `src/assets/`. Путь к картинке пишется относительно файла записи. Проще всего скопировать существующую запись и поменять значения. После правки достаточно собрать сайт: страницы, ссылки, фильтры и поиск обновятся сами. Поля описаны в `src/content.config.ts`; обязательные перечислены ниже.

- **Книга** — новый файл `.md` в `src/content/books/`. Поля: `title`, `kind` (`cycle` или `standalone`), `order`, `cover`, `coverAlt`, `coverArtist`, `progress`. Необязательные: `readLinks` — свои ссылки блока «Читать» для этой книги, список `[{ label, href }]` (без него показываются общие площадки); `characterNote` — примечание над персонажами книги.
- **Персонаж** — запись в `src/content/characters.yaml`. Поля: `id` вида `<книга>/<латиница>` (например `povelitel-smerti/leonhard`), `name`, `book`, `order`. Страница появится по адресу `/books/povelitel-smerti/leonhard/`. Необязательные: `age`, `role`, `race` (раса — в досье в строке с возрастом и ролью), `bio` (биография — блок «Биография» в досье; абзацы разделяются пустой строкой).
- **Иллюстрация или мерч** — запись в `src/content/artworks.yaml`. Поля: `id`, `title`, `kind` (`illustration` или `merch`), `order`, `image`, `artist`, `book`; список `characters` необязателен.
- **Фотосет** — запись в `src/content/cosplay.yaml`. Поля: `id`, `title`, `order`, `characters` (минимум один), `photographer`, `photos` (минимум одно: `src` и `alt`); `cosplayers` и `anonymousCosplayers` по умолчанию пусты. Если участник скрыл имя, не добавляйте его в `cosplayers`, а увеличьте `anonymousCosplayers`. Необязательное `description` — описание фотосета.
- **Человек** (художник, косплеер, фотограф) — запись в `src/content/people.yaml`. Поля: `id`, `name`, `roles`; необязательные ссылки — `links`, список `[{ label, href }]`.
- **Новость** — новый файл `.md` в `src/content/news/`. Поля: `title`, `order`. Меньший `order` показывается выше. Необязательные: `image` (картинка), `imageAlt` (её описание), `imageArtist` (художник — `id` из `people.yaml`).
- **Рассказ** — запись в `src/content/stories.yaml`. Поля: `id`, `title`, `order`, `cover`, `coverAlt`.
- **План** (серия, однотомник, задуманный рассказ) — запись в `src/content/plans.yaml`. Поля: `id`, `title`, `group` (`series`, `standalone` или `story`), `order`; необязательное `note`. Задуманные рассказы (`story`) показываются и в списке «Задуманные» на `/stories/`, поиск ведёт туда.

Если ссылка указывает на несуществующую запись, сборка остановится и покажет, где ошибка.

## Фон «Занавес»

Файлы фона: `public/bg/curtain.webp`, координаты звёзд — `public/bg/curtain-stars.json`. При замене картинки координаты нужно пересчитать:

Нужен Python с Pillow и numpy.

`python design/tools/find-stars.py design/backgrounds/<новый>.png public/bg/curtain-stars.json .tmp/stars-debug.png`

Затем сохранить `<новый>.webp` как `public/bg/curtain.webp` и поправить `width`/`height` в `src/components/Background.astro`.

## Орнаменты с макета главной

Имя «Ада Астарта» с рамкой (`src/assets/ornaments/title.png`) и корона панелей — звезда с завитками (`src/assets/ornaments/crown.webp`) — вырезаны из макета `design/mockups/home.png`. Рамки кнопок, панелей и картинок — SVG в той же папке.

Если появится макет в большем разрешении с той же раскладкой, положите его вместо `design/mockups/home.png` и запустите (нужен Python с Pillow и numpy):

`python design/tools/cut-ornaments.py`

Скрипт печатает размер короны и высоту её линии. Если они отличаются от 381×121 и y=44, поправьте числа `381`, `121` и `44` в правилах `.panel` в `src/styles/ornaments.css` и в `tests/unit/ornaments.test.ts`.

## Публикация

1. Создать публичный репозиторий на GitHub и отправить ветку `main`.
2. В Settings → Pages выбрать Source: **GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` сам подставит адрес вида `https://<аккаунт>.github.io/<репозиторий>/`.

**Свой домен:**
- в Settings → Secrets and variables → Actions → Variables задать `SITE_URL=https://<домен>` и `BASE_PATH=/`;
- добавить файл `public/CNAME` с доменом.

## Известные ограничения

- Lighthouse 13.9 (мобильный профиль: симуляция медленной сети и 4-кратного замедления CPU, headless Chrome; медиана 3 прогонов, разброс ±6–8 пунктов): доступность 100, CLS ≈ 0. Главная: производительность 84, LCP 1,1 с (LCP — текст под именем) — цели достигнуты. Страница книги: производительность 81, LCP 2,8 с — цель LCP < 2,5 с не достигнута. LCP — обложка книги (`<img>`), задержка отрисовки ≈ 0,45 с. Опыт до редизайна: с подменённой крошечной обложкой LCP = FCP ≈ 1,1 с, а блокировка основного скрипта, фона `curtain.webp` или шрифтов LCP не улучшала — дело в загрузке самой обложки, не в скриптах.
- WebGL-занавес не включается на программном рендере (SwiftShader и подобные) и создаётся только после загрузки страницы; там остаётся 2D-слой со звёздами.
- Имя на первом экране — картинка из макета шириной 1754 px, поэтому на Retina-экранах оно чуть мягче живого текста. Лечится макетом в большем разрешении (см. «Орнаменты с макета главной»).
