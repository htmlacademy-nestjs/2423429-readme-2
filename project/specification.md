# Readme. Спецификация проекта

«Readme» — headless-движок для блога, построенный на микросервисной архитектуре: Nest.js + Nx-монорепозиторий, база данных MongoDB.

## Сервисы

| Сервис | Приложение | Порт | Swagger | База данных (MongoDB) |
|---|---|---|---|---|
| Пользователи | `apps/user` | 3000 | http://localhost:3000/spec | `readme` |
| Посты | `apps/blog` | 3001 | http://localhost:3001/spec | `blog` |
| Комментарии | `apps/comment` | 3002 | http://localhost:3002/spec | `comment` |
| Лайки | `apps/like` | 3003 | http://localhost:3003/spec | `like` |
| Файлы | `apps/file` | 3004 | http://localhost:3004/spec | `file` |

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
PORT=3000
```

- `MONGO_*` — параметры подключения к MongoDB (у каждого сервиса своё `MONGO_DB`, остальное одинаковое).
- `PORT` — порт, на котором запускается сервис (чтобы все сервисы могли работать одновременно).
- Файлы `.env` в git **не** попадают (добавлены в `.gitignore`).

## Запуск MongoDB

Контейнеры MongoDB и mongo-express описаны в `apps/user/docker-compose.dev.yml`:

```bash
cd apps/user
docker compose -f docker-compose.dev.yml up -d
```

- MongoDB: `localhost:27020`
- mongo-express (веб-интерфейс): http://localhost:8082 — логин `admin`, пароль `test`

Остановить контейнеры:

```bash
docker compose -f docker-compose.dev.yml down
```

## Запуск сервисов

Все команды выполняются из папки `project` (корень Nx-воркспейса):

```bash
npx nx serve user     # http://localhost:3000/api
npx nx serve blog     # http://localhost:3001/api
npx nx serve comment  # http://localhost:3002/api
npx nx serve like     # http://localhost:3003/api
npx nx serve file     # http://localhost:3004/api
```

REST-маршруты доступны под префиксом `/api`, Swagger-документация — по адресу `/spec`.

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
  - `shared/core` — базовые репозитории (`BaseMemoryRepository`, `BaseMongoRepository`);
  - `shared/helpers` — хелперы (`fillDto`, `getMongoConnectionString`);
  - `shared/config/mongo` — конфигурация подключения к MongoDB (`ConfigMongoModule`, `getMongooseOptions`).
