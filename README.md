# ANIHUB — Full-stack аниме-платформа

Персональная платформа для любителей аниме: каталог, библиотека, оценки, отзывы, статистика, достижения.

## Стек

**Backend:**
- Python 3.12, FastAPI, SQLAlchemy 2.0 (async), PostgreSQL 16, Alembic
- JWT (python-jose), Argon2 (passlib), Pydantic v2

**Frontend:**
- React 19, TypeScript, Vite, React Router 7
- TanStack Query 5, Axios, Tailwind CSS 3, Framer Motion

**DevOps:**
- Docker, Docker Compose

**Тесты:**
- Pytest — API-тесты авторизации, библиотеки, избранного, оценок и отзывов

## Возможности

- **Аутентификация** — регистрация, логин, JWT, смена пароля, Argon2-хеширование
- **Каталог** — 68 аниме, поиск, фильтры (жанр, год, тип, статус), пагинация, карусели топ-5 и новинок
- **Личный кабинет** — библиотека (5 статусов), избранное, оценки 1–10, отзывы с лайками
- **Достижения** (12) с автоматической выдачей
- **Уведомления** с badge и отметкой прочтения
- **Статистика** — распределение оценок, топ жанров, активность
- **Персональный dashboard** — рекомендации, продолжить, популярное, новинки
- **Админ-панель** с RBAC (управление пользователями и аниме)
- **Видеоплеер** (VK iframe) с навигацией по эпизодам

## Архитектура

Backend разделён на слои:

- `api/` — HTTP-эндпоинты (FastAPI-роутеры)
- `services/` — бизнес-логика
- `repositories/` — доступ к БД (SQLAlchemy)
- `models/` — 14 моделей (SQLAlchemy)
- `schemas/` — Pydantic-схемы
- `core/` — конфиг, безопасность, БД

Это даёт тестируемость, читаемость и лёгкую замену компонентов.

## Локальный запуск в Windows

Понадобятся Docker Desktop и Node.js 22.12+ (или 20.19+ в ветке Node.js 20). Запустите Docker Desktop и откройте PowerShell в корне проекта.

### Первый запуск

Создайте настройки только при отсутствии рабочего `.env`. Пароль PostgreSQL и ключ JWT генерируются отдельными командами.

```powershell
if (-not (Test-Path .env)) {
    $dbPassword = node -p "require('node:crypto').randomBytes(24).toString('hex')"
    if ($LASTEXITCODE -ne 0 -or -not $dbPassword) { throw "Не удалось создать пароль PostgreSQL" }
    $jwtKey = node -p "require('node:crypto').randomBytes(32).toString('hex')"
    if ($LASTEXITCODE -ne 0 -or -not $jwtKey) { throw "Не удалось создать ключ JWT" }

    (Get-Content .env.example -Raw).Replace('SET_DB_PASSWORD', $dbPassword).Replace('SET_JWT_KEY', $jwtKey) |
        Set-Content -Encoding ascii .env
}
```

Если том PostgreSQL уже существует, используйте учётные данные, с которыми создали базу. Новые значения в `.env` сами по себе пароль существующей роли не меняют.

```powershell
docker compose up -d --wait
docker compose exec backend alembic upgrade head
```

Чтобы заполнить новый каталог и добавить определения достижений:

```powershell
docker compose exec backend python -m scripts.seed_anime_large
docker compose exec backend python -m scripts.seed_achievements
```

Чтобы добавить расширенную подборку аниме в новый или уже заполненный каталог:

```powershell
docker compose exec backend python -m scripts.seed_catalog_expansion
```

Повторный импорт пропускает существующие тайтлы. Чтобы увидеть подборку в каталоге, выберите сортировку «Недавно добавленные».

API доступен в [Swagger UI](http://localhost:8000/docs). Для проверки соединения с базой откройте [каталог через API](http://localhost:8000/api/v1/anime).

Во втором окне PowerShell из корня проекта установите зависимости и запустите фронтенд. Корневой пакет содержит зависимости для PostCSS и Tailwind.

```powershell
npm.cmd ci
cd frontend
npm.cmd ci
npm.cmd run dev
```

Откройте [AniHub](http://localhost:5173) и зарегистрируйте пользователя. При следующих запусках достаточно `docker compose up -d --wait` из корня и `npm.cmd run dev` из `frontend`. После изменений Dockerfile или Python-зависимостей добавьте к запуску Compose флаг `--build`. После добавления миграций снова выполните `alembic upgrade head`.

### Сценарий демонстрации

1. Откройте главную страницу как гость и перейдите в каталог.
2. Найдите «Фрирен», откройте карточку и вернитесь к тому же результату поиска.
3. Войдите в отдельный демонстрационный аккаунт. Добавьте аниме в библиотеку, нажмите «+1 серия» и проверьте прогресс на главной в разделе «Смотрю сейчас».
4. Откройте «Статистика → Мой год в аниме», чтобы увидеть завершённые тайтлы, их жанры и оценки 10/10 за выбранный год.

Перед показом проверьте эти действия в демонстрационном аккаунте. Для демонстрации страницы просмотра откройте «Сезоны и серии» на карточке «Атаки титанов». Переключение работает и для серий, к которым ещё не привязано видео. Для сериалов со связанными сезонами видео привязывается к записи нужного сезона в каталоге и номеру серии внутри него.

### Сборка и проверки

```powershell
# Из корня проекта при запущенном бэкенде
docker compose exec backend python -m pytest -q

# Фронтенд
cd frontend
npm.cmd run lint
npm.cmd run build
npm.cmd run preview
```

Проверить сборку можно на [localhost:4173](http://localhost:4173). Артефакты сборки сохраняются в `frontend/dist`.

Если бэкенд не отвечает, проверьте `docker compose ps` и `docker compose logs --tail=40 backend`. Команда `docker compose stop` останавливает сервисы с сохранением данных. Флаг `-v` у `docker compose down` удаляет том PostgreSQL.
