# Readme. Спецификация проекта

«Readme» — headless-движок для блога, построенный на микросервисной архитектуре: Nest.js + Nx-монорепозиторий.

## Сервисы

| Сервис | Приложение | Порт | Swagger | База данных |
|---|---|---|---|---|
| Пользователи | `apps/user` | 3000 | http://localhost:3000/spec | MongoDB `readme` |
| Посты | `apps/blog` | 3001 | http://localhost:3001/spec | PostgreSQL `readme_blog` (Prisma) |
| Комментарии | `apps/comment` | 3002 | http://localhost:3002/spec | MongoDB `comment` |
| Лайки | `apps/like` | 3003 | http://localhost:3003/spec | MongoDB `like` |
| Файлы | `apps/file` | 3004 | http://localhost:3004/spec | MongoDB `file` |
| Уведомления | `apps/notify` | 3005 | http://localhost:3005/spec | MongoDB `readme-notify` |
| API Gateway | `apps/api` | 3006 | http://localhost:3006/spec | — (агрегация) |

## Требования

- Node.js LTS (18+)
- Docker Desktop

## Переменные окружения

У каждого сервиса есть файл-пример `apps/<service>/.env-example`. Для запуска создайте рядом файл `.env` с теми же значениями:

```bash
cp apps/user/.env-example apps/user/.env
```

Содержимое `.env` (пример для сервиса `user`):

```ini
MONGO_DB=readme
MONGO_HOST=localhost
MONGO_PORT=27020
MONGO_USER=admin
MONGO_PASSWORD=test
MONGO_AUTH_BASE=admin
JWT_ACCESS_TOKEN_SECRET=readme-access-secret
JWT_ACCESS_TOKEN_EXPIRES_IN=15m
JWT_REFRESH_TOKEN_SECRET=readme-refresh-secret
JWT_REFRESH_TOKEN_EXPIRES_IN=7d
PORT=3000
```

Содержимое `.env` (пример для сервиса `blog`):

```ini
POSTGRES_USER=admin
POSTGRES_PASSWORD=test
POSTGRES_DB=readme_blog
PGADMIN_DEFAULT_EMAIL=admin@readme.local
PGADMIN_DEFAULT_PASSWORD=test
DATABASE_URL=postgres://admin:test@localhost:5432/readme_blog
PORT=3001
```

- `MONGO_*` — параметры подключения к MongoDB (у каждого сервиса своё `MONGO_DB`, остальное одинаковое).
- `JWT_*` — секреты и время жизни access/refresh токенов сервиса `user`.
- `POSTGRES_*`, `PGADMIN_*` — параметры PostgreSQL и pgAdmin из `apps/blog/docker-compose.dev.yml`.
- `DATABASE_URL` — строка подключения Prisma к PostgreSQL.
- `PORT` — порт, на котором запускается сервис (чтобы все сервисы могли работать одновременно).
- Файлы `.env` в git **не** попадают (добавлены в `.gitignore`).

## Валидация, фильтрация и пагинация

- Во всех сервисах включён глобальный `ValidationPipe` с трансформацией типов
  (`transform: true`).
- Идентификаторы в параметрах маршрутов валидируются пайпами: `ParseUUIDPipe`
  для PostgreSQL-ресурсов сервиса `blog`, `MongoIdValidationPipe` для
  MongoDB-ресурсов (`user`, `comment`, `like`, `file`).
- Список публикаций `GET /api/posts` поддерживает фильтры и пагинацию
  (query string):
  - `limit` — количество публикаций на странице (по умолчанию 25);
  - `page` — номер страницы (по умолчанию 1);
  - `sortBy` — поле сортировки: `createdAt` или `publishedAt` (по умолчанию);
  - `sortDirection` — направление сортировки: `asc` или `desc` (по умолчанию);
  - `type` — тип публикации (`video`, `text`, `quote`, `photo`, `link`);
  - `status` — статус (`published` по умолчанию, `draft` — черновики);
  - `tag` — фильтр по тегу;
  - `userId` — публикации определённого пользователя;
  - `title` — поиск публикаций по названию.
  Ответ содержит пагинацию: `entities`, `totalPages`, `totalItems`,
  `currentPage`, `itemsPerPage`.
- Комментарии и лайки поддерживают фильтр `?postId=` для выборки по публикации.

## Авторизация (сервис user)

- `POST /api/auth/register` — регистрация пользователя;
- `POST /api/auth/login` — проверка логина и пароля, выдача пары токенов
  (`accessToken`, `refreshToken`);
- `GET /api/auth/:id` — детальная информация о пользователе, доступна только
  с заголовком `Authorization: Bearer <accessToken>` (guard `JwtAuthGuard`).

## Запуск MongoDB

Контейнеры MongoDB и mongo-express описаны в `apps/user/docker-compose.dev.yml`:

```bash
cd apps/user
docker compose -f docker-compose.dev.yml up -d
```

- MongoDB: `localhost:27020`
- mongo-express (веб-интерфейс): http://localhost:8082 — логин `admin`, пароль `test`
- У контейнера MongoDB настроен `healthcheck` (проверка `mongosh --eval "db.adminCommand('ping').ok"`).

Остановить контейнеры:

```bash
docker compose -f docker-compose.dev.yml down
```

## Запуск PostgreSQL и pgAdmin

Контейнеры PostgreSQL 14 и pgAdmin описаны в `apps/blog/docker-compose.dev.yml`:

```bash
cd apps/blog
docker compose -f docker-compose.dev.yml up -d
```

- PostgreSQL: `localhost:5432`, база `readme_blog`, пользователь `admin` / пароль `test`
- pgAdmin (веб-интерфейс): http://localhost:8083 — логин `admin@readme.dev`, пароль `test`
- У контейнера PostgreSQL настроен `healthcheck` (`pg_isready`).

Остановить контейнеры:

```bash
docker compose -f docker-compose.dev.yml down
```

## Работа с базой данных сервиса blog (Prisma)

Схема Prisma и сценарий начального заполнения находятся в `shared/blog/models/prisma`. Для команд Prisma создайте файл `shared/blog/models/prisma/.env` (пример — `.env-example` рядом).

Все команды выполняются из папки `project` (корень Nx-воркспейса):

```bash
npx nx run blog:db-validate   # проверка схемы Prisma
npx nx run blog:db-migrate    # создание и применение миграций
npx nx run blog:db-generate   # генерация Prisma Client
npx nx run blog:db-fill       # начальное заполнение базы (seed)
npx nx run blog:db-reset      # сброс базы данных
```

Prisma Client генерируется в `node_modules` монорепозитория (путь задан в `generator client.output` файла `schema.prisma`).

## Начальное заполнение баз данных

У каждого сервиса есть команда `db-fill` для наполнения базы тестовыми данными:

```bash
npx nx run blog:db-fill     # PostgreSQL через Prisma (3 поста)
npx nx run user:db-fill     # MongoDB (2 пользователя)
npx nx run comment:db-fill  # MongoDB (3 комментария)
npx nx run like:db-fill     # MongoDB (3 лайка)
npx nx run file:db-fill     # MongoDB (2 файла)
```

Сценарии заполнения идемпотентны (`upsert`): повторный запуск не создаёт дубликатов.

**Важно:** заполняйте **все** базы одновременно (или не заполняйте ни одну):
API Gateway собирает публикации вместе с данными об авторах, поэтому если
заполнена только база публикаций (`blog`), а база пользователей пуста,
запросы к `/api/posts` вернут ошибку (не удастся найти авторов публикаций).

## Сервис уведомлений (notify)

Контейнеры RabbitMQ и Fake SMTP описаны в `apps/notify/docker-compose.dev.yml`
(MongoDB используется общая, из `apps/user`):

```bash
cd apps/notify
docker compose -f docker-compose.dev.yml up -d
```

- RabbitMQ: `localhost:5672` (AMQP), веб-интерфейс http://localhost:1088
  (логин `admin`, пароль `test`);
- Fake SMTP: `localhost:8025`, веб-интерфейс http://localhost:1083.

Взаимодействие с сервисом — асинхронное, через брокер RabbitMQ
(обменник `readme.notify`):

- сервис `user` после регистрации публикует событие `notify.addSubscriber` —
  подписчик сохраняется в базе, ему отправляется приветственное письмо;
- сервис `blog` после создания публикации публикует событие `notify.newPost` —
  уведомление попадает в очередь запланированных писем.

Синхронный обработчик запускает процесс отправки накопленных уведомлений
(в продакшене его вызывает планировщик, например cron):

```bash
curl -X POST http://localhost:3005/api/notify/send
```

## API Gateway

Сервис `apps/api` — единая точка входа для фронтенда: слой представления
данных (агрегация, трансформация, аутентификация/авторизация, без
бизнес-логики). Адреса внутренних сервисов задаются в `apps/api/.env`.

Основные маршруты (все под префиксом `/api`):

- `GET /posts` — список публикаций с фильтрами и пагинацией (параметры
  передаются в сервис `blog`); каждая публикация дополняется информацией
  об авторе (`user`), количеством лайков (`like`) и комментариев (`comment`);
- `GET /posts/:id` — детальная информация о публикации вместе с комментариями;
- `POST /posts`, `PATCH /posts/:id`, `DELETE /posts/:id` — доступны только
  авторизованным пользователям (JWT), идентификатор автора подставляется
  из токена;
- `GET /posts/:postId/comments` — комментарии публикации;
- `POST /posts/:postId/comments` — добавление комментария (JWT);
- `POST /posts/:postId/likes` — лайк публикации (JWT);
- `POST /auth/register`, `POST /auth/login` — прокси в сервис `user`;
- `POST /auth/password` — смена пароля авторизованного пользователя (JWT);
- `GET /auth/:id` — информация о пользователе (JWT);
- `GET /users/:id` — публичный профиль пользователя (с количеством публикаций
  и подписчиков);
- `POST /users/:id/subscribe`, `DELETE /users/:id/subscribe` — подписка
  на обновления пользователя и отписка (JWT).

Дополнительные возможности сервисов:

- публикации: валидация полей по типу публикации (видео/текст/цитата/фото/
  ссылка), правила тегов (одно слово, от 3 до 10 символов, не более 8 штук,
  приводятся к нижнему регистру, дубликаты удаляются), редактирование даты
  публикации и перевод в черновик, репосты (`POST /posts/:id/repost`,
  один раз на публикацию);
- список публикаций: сортировка `sortBy` — `publishedAt`, `createdAt`,
  `likes` (по количеству лайков), `comments` (по количеству комментариев);
  черновики (`status=draft`) доступны только автору по токену; поиск по
  названию возвращает не более 20 публикаций;
- комментарии: пагинация по 50 штук, удаление только своих комментариев;
- лайки: один лайк на публикацию, возможность отозвать лайк; лайкать можно
  только опубликованные публикации;
- удаление публикации автоматически удаляет её комментарии;
- загрузка изображений: `POST /files/upload` (multipart, jpg/png, до 1 МБ),
  файлы раздаются по адресу `http://localhost:3004/static/<имя>`.

## Запуск сервисов

Все команды выполняются из папки `project` (корень Nx-воркспейса):

```bash
npx nx serve user     # http://localhost:3000/api
npx nx serve blog     # http://localhost:3001/api
npx nx serve comment  # http://localhost:3002/api
npx nx serve like     # http://localhost:3003/api
npx nx serve file     # http://localhost:3004/api
npx nx serve notify   # http://localhost:3005/api
npx nx serve api      # http://localhost:3006/api  (API Gateway, точка входа)
```

REST-маршруты доступны под префиксом `/api`, Swagger-документация — по адресу `/spec`.

Запросы для проверки CRUD сервиса `blog` находятся в `apps/blog/src/app/blog-post/blog-post.http`.

## Полезные команды

```bash
npx nx build <app>              # сборка одного сервиса
npx nx lint <app>               # проверка линтером
npx nx run-many --target=build  # сборка всех сервисов
npx nx run-many --target=lint   # линт всех проектов
```

## Структура

- `apps/` — микросервисы: `user`, `blog`, `comment`, `like`, `file`, `notify`.
- `shared/` — общие библиотеки:
  - `shared/app/types` — интерфейсы сущностей и перечисления;
  - `shared/blog/models` — Prisma-схема, миграции, `PrismaClientModule` и `PrismaClientService`;
  - `shared/core` — базовые репозитории (`BaseMemoryRepository`, `BaseMongoRepository`, `BasePostgresRepository`);
  - `shared/helpers` — хелперы (`fillDto`, `getMongoConnectionString`);
  - `shared/config/mongo` — конфигурация подключения к MongoDB (`getMongooseOptions`).
