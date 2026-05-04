# API спецификация для frontend (currency-exchanger)

## 1) Общие принципы

- **Base URL:** `/api/v1`
- **Формат:** `application/json; charset=utf-8`
- **Время:** ISO 8601 (`2026-04-27T09:15:00+03:00`)
- **Деньги:** decimal в строке (например, `"91.20"`) для избежания ошибок округления
- **Пагинация:** `page`, `pageSize`, `total`, `items`
- **Сортировка:** `sortBy`, `sortOrder=asc|desc`
- **Фильтры:** через query params

## 2) Авторизация

Для защищенных ручек:

`Authorization: Bearer <accessToken>`

### POST `/auth/login`

Вход оператора.

**Request**

```json
{
  "login": "operator",
  "password": "secret"
}
```

**Response 200**

```json
{
  "accessToken": "jwt-token",
  "refreshToken": "refresh-token",
  "expiresIn": 3600,
  "user": {
    "id": "USR-1",
    "name": "Иван Петров",
    "role": "operator"
  }
}
```

### POST `/auth/refresh`

```json
{
  "refreshToken": "refresh-token"
}
```

**Response 200** — как у `/auth/login` без `user` (опционально с `user`).

### RBAC (роли и доступ)

Поддерживаемые роли:

- `operator` — кассир/оператор (работа с клиентами, операциями, просмотр курсов/отчетов)
- `admin` — администратор (полный доступ + управление пользователями, курсами, аудитом, настройками)

Роль возвращается в `user.role` и должна использоваться фронтендом для показа административных экранов.

### GET `/auth/me`

Получить профиль текущего пользователя и его права.

**Response 200**

```json
{
  "id": "USR-10",
  "name": "Администратор",
  "role": "admin",
  "permissions": [
    "users.read",
    "users.write",
    "rates.write",
    "reports.read",
    "audit.read"
  ]
}
```

---

## 3) Курсы валют (MarketSection)

### GET `/currencies`

Список поддерживаемых валют с текущими курсами покупки/продажи.

**Query params (optional):**

- `codes=USD,EUR`
- `updatedSince=2026-04-27T00:00:00+03:00`

**Response 200**

```json
{
  "items": [
    {
      "code": "USD",
      "name": "Доллар США",
      "buyRate": "89.40",
      "sellRate": "91.20",
      "updatedAt": "2026-04-27T09:15:00+03:00"
    },
    {
      "code": "EUR",
      "name": "Евро",
      "buyRate": "97.80",
      "sellRate": "99.90",
      "updatedAt": "2026-04-27T09:12:00+03:00"
    }
  ]
}
```

### GET `/currencies/rates/history`

История изменений курсов.

**Query params:**

- `code` (optional) — фильтр по валюте
- `from`, `to` (optional) — интервал
- `page=1`, `pageSize=20`

**Response 200**

```json
{
  "page": 1,
  "pageSize": 20,
  "total": 124,
  "items": [
    {
      "id": "RH-1001",
      "code": "USD",
      "buyRate": "89.20",
      "sellRate": "91.10",
      "changedAt": "2026-04-26T18:30:00+03:00",
      "changedBy": "USR-2"
    }
  ]
}
```

---

## 4) Клиенты (PairsSection)

### GET `/clients`

Поиск клиентов (по `id`, `fullName`, `passport`, `phone`).

**Query params:**

- `searchBy=id|fullName|passport|phone` (default: `fullName`)
- `searchValue=...` (optional)
- `page=1`, `pageSize=20`

**Response 200**

```json
{
  "page": 1,
  "pageSize": 20,
  "total": 3,
  "items": [
    {
      "id": "CL-1",
      "fullName": "Иванов Алексей Сергеевич",
      "passport": "4512 774321",
      "phone": "+79991234567",
      "createdAt": "2026-04-20T11:12:00+03:00"
    }
  ]
}
```

### POST `/clients`

Создание клиента.

**Request**

```json
{
  "id": "CL-4",
  "fullName": "Сидоров Николай Петрович",
  "passport": "4501 111222",
  "phone": "+79001112233"
}
```

**Response 201**

```json
{
  "id": "CL-4",
  "fullName": "Сидоров Николай Петрович",
  "passport": "4501 111222",
  "phone": "+79001112233",
  "createdAt": "2026-04-27T10:20:00+03:00"
}
```

### GET `/clients/{clientId}`

Детали клиента.

### GET `/clients/{clientId}/operations`

Операции выбранного клиента (для модального окна «Информация о клиенте»).

**Query params:**

- `type` (optional) — например `BUY|SELL`
- `currency` (optional) — `USD|EUR|...`
- `from`, `to` (optional)
- `page=1`, `pageSize=20`

**Response 200**

```json
{
  "page": 1,
  "pageSize": 20,
  "total": 2,
  "items": [
    {
      "id": "EX-14052",
      "clientId": "CL-1",
      "client": "Иванов А.С.",
      "type": "BUY",
      "currency": "USD",
      "amount": "750.00",
      "rate": "91.20",
      "totalRub": "68400.00",
      "dateTime": "2026-04-27T09:22:00+03:00",
      "receipt": "RC-14052"
    }
  ]
}
```

---

## 5) Операции обмена

### POST `/operations`

Создание операции обмена (покупка/продажа).

**Request**

```json
{
  "clientId": "CL-1",
  "type": "BUY",
  "currency": "USD",
  "amount": "750.00",
  "rate": "91.20"
}
```

**Response 201**

```json
{
  "id": "EX-14055",
  "clientId": "CL-1",
  "type": "BUY",
  "currency": "USD",
  "amount": "750.00",
  "rate": "91.20",
  "totalRub": "68400.00",
  "dateTime": "2026-04-27T10:30:00+03:00",
  "receipt": "RC-14055"
}
```

### GET `/operations`

Операции по смене/периоду (используется в отчетах и журналах).

**Query params:**

- `clientId` (optional)
- `type=BUY|SELL` (optional)
- `currency` (optional)
- `from`, `to`
- `page`, `pageSize`

---

## 6) Отчеты и аналитика (ReportsSection)

### GET `/reports/summary`

Сводные карточки отчета за период с режимом сравнения.

**Query params:**

- `from=2026-04-20`
- `to=2026-04-27`
- `compareMode=prev-day|prev-week|prev-month`

**Response 200**

```json
{
  "period": {
    "from": "2026-04-20",
    "to": "2026-04-27"
  },
  "compareMode": "prev-week",
  "items": [
    {
      "key": "operationsCount",
      "label": "Операций за день",
      "value": "128",
      "deltaPct": "14.0",
      "hint": "+14% к вчера"
    },
    {
      "key": "buyVolumeRub",
      "label": "Объём покупок",
      "value": "4280000.00",
      "hint": "USD / EUR лидируют"
    }
  ]
}
```

### GET `/reports/operations`

Таблица операций для раздела отчетов.

**Query params:**

- `from`, `to`
- `compareMode` (optional)
- `page=1`, `pageSize=50`

**Response 200:** формат как у `GET /operations`.

---

## 7) Справочники

### GET `/dictionaries/operation-types`

```json
{
  "items": [
    { "code": "BUY", "name": "Покупка валюты" },
    { "code": "SELL", "name": "Продажа валюты" }
  ]
}
```

### GET `/dictionaries/currencies`

Справочник валют (код/название/признак активности), если нужно отдельно от курсов.

---

## 7.1) Админ API

Раздел предназначен для роли `admin`.

### Управление пользователями

#### GET `/admin/users`

Список операторов и администраторов.

**Query params:** `role`, `isActive`, `page`, `pageSize`

#### POST `/admin/users`

Создание пользователя.

**Request**

```json
{
  "login": "operator2",
  "name": "Петрова Мария",
  "role": "operator",
  "password": "TempPass#123"
}
```

#### PATCH `/admin/users/{userId}`

Редактирование имени/роли/статуса.

#### POST `/admin/users/{userId}/reset-password`

Сброс пароля пользователя.

### Управление курсами

#### POST `/admin/currencies/rates`

Массовое обновление курсов (с записью в историю).

**Request**

```json
{
  "effectiveAt": "2026-04-27T11:00:00+03:00",
  "items": [
    { "code": "USD", "buyRate": "89.55", "sellRate": "91.35" },
    { "code": "EUR", "buyRate": "97.95", "sellRate": "100.05" }
  ]
}
```

**Response 200**

```json
{
  "updated": 2,
  "historyBatchId": "RB-245"
}
```

### Просмотр журнала аудита

#### GET `/admin/audit-log`

Журнал действий: кто/когда менял курсы, создавал пользователей, редактировал данные.

**Query params:** `actorId`, `action`, `from`, `to`, `page`, `pageSize`

**Response 200**

```json
{
  "page": 1,
  "pageSize": 20,
  "total": 320,
  "items": [
    {
      "id": "AUD-9001",
      "actorId": "USR-10",
      "actorName": "Администратор",
      "action": "rates.bulk_update",
      "entityType": "currency_rate",
      "entityId": "RB-245",
      "createdAt": "2026-04-27T11:01:12+03:00",
      "meta": {
        "updated": 2
      }
    }
  ]
}
```

### Настройки системы

#### GET `/admin/settings`

Получить настройки (лимиты операций, рабочая смена, флаги функций).

#### PATCH `/admin/settings`

Частичное обновление настроек.

**Request**

```json
{
  "operationLimits": {
    "withoutManualApprovalRub": "1000000.00"
  },
  "features": {
    "reportsComparison": true
  }
}
```

---

## 8) Ошибки (единый формат)

Для 4xx/5xx:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Некорректные данные запроса",
    "details": [
      {
        "field": "phone",
        "message": "Неверный формат номера"
      }
    ],
    "requestId": "req-4f91f"
  }
}
```

Базовые коды:

- `400 BAD_REQUEST`
- `401 UNAUTHORIZED`
- `403 FORBIDDEN`
- `404 NOT_FOUND`
- `409 CONFLICT` (например, клиент с таким `id` уже существует)
- `422 VALIDATION_ERROR`
- `500 INTERNAL_ERROR`

---

## 9) Маппинг текущих frontend-данных на API

- `supportedCurrencies` → `GET /currencies`
- `rateHistory` → `GET /currencies/rates/history`
- `clients` → `GET /clients`, `POST /clients`, `GET /clients/{id}`
- `operationRows` → `GET /operations`, `GET /clients/{id}/operations`, `GET /reports/operations`
- `reportSummary` → `GET /reports/summary`

---

## 10) Минимальный набор для первого релиза (MVP)

1. `POST /auth/login`
2. `GET /currencies`
3. `GET /currencies/rates/history`
4. `GET /clients`
5. `POST /clients`
6. `GET /clients/{clientId}/operations`
7. `GET /reports/summary`
8. `GET /reports/operations`

### MVP для админ-панели

9. `GET /auth/me`
10. `GET /admin/users`
11. `POST /admin/currencies/rates`
12. `GET /admin/audit-log`
13. `GET /admin/settings`
14. `PATCH /admin/settings`

Этого достаточно, чтобы заменить `mockData.js` на реальные запросы без изменения UX текущих экранов.
