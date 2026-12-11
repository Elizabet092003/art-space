# ArtSpace — каталог музеев и выставок

Курсовая работа: Чернышева Е. А., гр. ТКМО-02-25, ИПТИП, кафедра компьютерного дизайна.
Дисциплина «Тенденции проектирования графических пользовательских интерфейсов».

Дизайн — Figma, страница **ArtSpace · Курсовая**:
https://www.figma.com/design/HAy5pAtJY8P25JuDbiTiEJ?node-id=65-938

## Что внутри

| Папка | Что это |
|---|---|
| `client/` | React 18 + Vite: 9 экранов, React Router, Context API (auth + корзина/избранное) |
| `backend/` | Node + Express, Prisma, PostgreSQL, JWT, валидация zod, единый формат ошибок |
| `figma-plugin/` | плагин, который собирает макет в Figma из кода |
| `API.md` | контракт API |
| `docker-compose.yml` | PostgreSQL для локального запуска (порт 5544) |

## Запуск с нуля

```bash
# 1. база
docker compose up -d

# 2. бэкенд
cd backend
cp .env.example .env          # значения по умолчанию рабочие
npm install
npx prisma generate
npx prisma migrate deploy     # или: npx prisma migrate dev
npm run seed
npm run dev                   # http://localhost:4100

# 3. фронтенд (в отдельном терминале)
cd client
npm install
npm run dev                   # http://localhost:5173
```

Vite проксирует `/api` на `http://localhost:4100` — CORS не нужен.
Если порт 5544 занят, поменяйте его в `docker-compose.yml` и `DATABASE_URL`.

## Демо-доступ

| Роль | Почта | Пароль |
|---|---|---|
| Посетитель | elizaveta@mail.ru | elizaveta2026 |
| Администратор | admin@artspace.ru | admin12345 |

Админ видит `/admin` — редактор выставок (CRUD). У посетителя этого раздела нет.

## Экраны

`/` главная · `/catalog` каталог с фильтрами · `/museums` музеи · `/exhibitions/:id` выставка ·
`/cart` корзина и оформление · `/login` вход · `/tickets` мои билеты · `/profile` личные данные ·
`/favorites` избранное · `/admin` редактор · `*` 404.

Состояния: у каждого запроса — загрузка (скелетоны), ошибка с кнопкой «Повторить», данные и пустое состояние.

## Проверено

- `GET /api/health` → `{"status":"ok"}`
- вход, `GET /api/tickets`, отмена билета
- фильтры каталога (музей, тип, цена, сортировка)
- CRUD выставок под админом
- адаптив: до 767 px — нижняя панель навигации

## Секреты

`.env` в репозиторий не попадает: в коммит идёт только `.env.example`.
