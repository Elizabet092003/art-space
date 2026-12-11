# API ArtSpace

Базовый префикс: `/api`. Формат — JSON (UTF-8).
Авторизация: JWT в заголовке `Authorization: Bearer <token>`.
Время — ISO 8601 UTC. Деньги — целые рубли.

## Формат ошибки (единый)

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Проверьте поля", "details": [{ "field": "email", "message": "Некорректный адрес" }] } }
```

Коды: `VALIDATION_ERROR` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404),
`CONFLICT` (409), `INTERNAL_ERROR` (500).

## Служебное

### GET /api/health
`200 { "status": "ok", "uptime": 12.4 }`

## Авторизация

### POST /api/auth/register
```json
{ "email": "elizaveta@mail.ru", "password": "min8chars", "firstName": "Елизавета", "lastName": "Чернышева" }
```
`201 { "token": "...", "user": { "id", "email", "firstName", "lastName", "role" } }`
Ошибки: 409 — почта занята; 400 — валидация.

### POST /api/auth/login
`{ "email", "password" }` → `200 { "token", "user" }`. Неверная пара — 401 `UNAUTHORIZED`.

### GET /api/auth/me  (auth)
`200 { "user": { "id", "email", "firstName", "lastName", "phone", "city", "birthDate", "role" } }`

### PATCH /api/auth/me  (auth)
`{ "firstName?", "lastName?", "phone?", "city?", "birthDate?" }` → `200 { "user" }`
`phone` — `+7 999 123-45-67`; `birthDate` — `YYYY-MM-DD`.

## Каталог

### GET /api/museums
`200 { "items": [{ "id", "title", "city", "address", "image", "exhibitionsCount" }] }`

### GET /api/exhibitions
Параметры: `q`, `museum` (id), `type` = `TEMPORARY|PERMANENT`,
`from`, `to` (YYYY-MM-DD, пересечение с датами выставки),
`maxPrice` (int), `sort` = `date|price|title`, `page` (1), `pageSize` (12).
```json
{ "items": [{ "id", "slug", "title", "museum": { "id", "title" }, "startDate", "endDate", "price", "type", "image", "sessionsLeft" }],
  "total": 6, "page": 1, "pageSize": 12, "filters": { "museums": [{ "id", "title" }], "priceRange": { "min": 400, "max": 700 } } }
```

### GET /api/exhibitions/:id
```json
{ "id", "slug", "title", "description", "museum": { "id", "title", "city", "address" },
  "startDate", "endDate", "price", "hall", "type", "status", "image",
  "sessions": [{ "id", "startsAt", "hall", "price", "seatsLeft" }] }
```
404 — `NOT_FOUND`.

## Админ (role = ADMIN)

### POST /api/exhibitions
`{ "title", "description", "museumId", "startDate", "endDate", "price", "hall", "type", "status", "image"? }` → `201 { "exhibition" }`

### PATCH /api/exhibitions/:id
Те же поля, частично → `200 { "exhibition" }`

### DELETE /api/exhibitions/:id
`204`. Если есть проданные билеты — 409 `CONFLICT`.

### GET /api/admin/exhibitions
Все выставки, включая черновики: `200 { "items": [...] }`

## Заказ и билеты

### POST /api/orders  (auth не обязателен)
```json
{ "email": "elizaveta@mail.ru", "items": [{ "sessionId": "...", "quantity": 1 }] }
```
Билеты привязываются к почте; для авторизованного пользователя — к его аккаунту.
`201 { "orderId", "total", "tickets": [{ "id", "code", "session": { "startsAt", "exhibition": { "title" } } }] }`
400 — нет мест; 404 — сеанс не найден.

### GET /api/tickets  (auth)
`200 { "items": [{ "id", "code", "status", "quantity", "total", "createdAt",
  "session": { "startsAt", "hall", "exhibition": { "title", "museum": { "title" } } } }] }`

### PATCH /api/tickets/:id/cancel  (auth)
`200 { "ticket" }` — статус `CANCELLED`. Не свой билет — 403.

## Коды состояний на клиенте

Каждый запрос обрабатывает `loading`, `error`, `success`, `empty` — в интерфейсе это
скелетоны, блок ошибки с кнопкой «Повторить», данные и пустое состояние с действием.
