***Starting the project - Multi-Tenant-Creator-Directory***

# Multi-Tenant Creator Directory API

A production-ready REST API for agencies (tenants) to manage a shared directory of
content creators, built with Node.js, Express, and MongoDB/Mongoose using a clean
Controller → Service → Repository → Model architecture.

Each **agency** is an isolated tenant. Agencies never see each other's data. A
**creator** can be discovered and added by multiple agencies at once, but each
agency's notes about that creator stay completely private to them.

---

## Features

- **Clean architecture** — Controller → Service → Repository → Model, with a
  dedicated validation and middleware layer.
- **Header-based auth** — every request identifies its caller via `X-User-Id`.
- **Role-based authorization** — `owner` / `admin` / `member`, enforced per route.
- **Strict tenant isolation** — an agency can only see and edit its own data.
  Requests for creators/users that exist but belong to another tenant return
  `404`, never `403`, so tenants can't even confirm another tenant's data exists.
- **Shared creators, private notes** — a single Creator document can be linked to
  many agencies via `agencyLinks`; each agency only ever sees its own `notes`/`status`.
- **Free-plan limits** — free-plan agencies are capped at 5 linked creators.
- **Pagination, filtering, sorting** on all list endpoints.
- **Centralized error handling** with a consistent JSON error envelope.
- **Joi validation** on every request (params/query/body).
- **Seed script** with realistic multi-tenant sample data.
- **Jest + Supertest** test suite covering tenant isolation, permissions, and
  plan limits, running against an in-memory MongoDB instance.

---

## Tech Stack

| Concern         | Choice                          |
|------------------|----------------------------------|
| Runtime          | Node.js 18+                     |
| Framework        | Express.js                      |
| Database         | MongoDB via Mongoose            |
| Validation       | Joi                              |
| Testing          | Jest + Supertest + mongodb-memory-server |
| Security headers | Helmet, CORS, compression       |

---

## Project Structure

```
src/
├── config/          # env + database connection
├── models/          # Mongoose schemas (Agency, User, Creator)
├── repositories/     # ONLY layer that talks to Mongoose/MongoDB
├── services/         # business logic (tenant isolation, plan limits, RBAC rules)
├── controllers/       # thin HTTP layer — parses req, calls service, shapes res
├── routes/            # Express routers, wire up middleware per endpoint
├── middleware/        # auth, RBAC, validation, error handling
├── validations/       # Joi schemas
├── utils/             # ApiError, catchAsync, pagination helpers, logger
├── seed/              # sample-data seeding script
├── app.js             # Express app (exported for tests, no side effects)
└── server.js           # boots the app + DB connection, only entrypoint that binds a port

tests/
├── setup.js               # in-memory MongoDB bootstrap for Jest
├── helpers.js              # shared test utilities
├── agency.test.js
├── user.test.js
├── creator.test.js
├── tenantIsolation.test.js  # the core multi-tenant guarantees
├── permissions.test.js      # role-based access control
└── planLimit.test.js        # free-plan 5-creator cap
```

See **ARCHITECTURE.md** for a deeper explanation of the design decisions.

---

## Getting Started

### Prerequisites

- Node.js 18+
- A running MongoDB instance (local, Docker, or Atlas)

### Install

```bash
npm install
cp .env.example .env
# edit .env if your MongoDB URI differs from the default
```

### Run

```bash
npm run dev     # nodemon, auto-restarts on change
# or
npm start        # plain node
```

The API listens on `http://localhost:3000` by default. Health check:

```bash
curl http://localhost:3000/health
```

### Seed sample data

```bash
npm run seed
```

This creates two agencies (`Acme Talent` on the free plan, `Globex Media` on the
pro plan), users with all three roles, and a few creators — including one
creator linked to **both** agencies with different private notes, so you can
immediately verify tenant isolation by hand. The script prints the `X-User-Id`
values you can use to test each role.

### Run tests

```bash
npm test
```

Tests spin up an in-memory MongoDB via `mongodb-memory-server`, so no external
database is required — but the test runner does need network access the first
time to download the `mongod` binary (it's cached afterward). If you're running
in a fully offline/sandboxed environment, point `mongodb-memory-server` at a
pre-downloaded binary, or run the tests against a real local MongoDB instead
(swap `tests/setup.js` to `mongoose.connect(process.env.MONGO_URI_TEST)`).

---

## Authentication Model

There's no login endpoint. Every request (except registering a new agency)
must include:

```
X-User-Id: <mongo ObjectId of an existing user>
```

The API looks up that user, resolves which agency they belong to, and scopes
**every single subsequent query** to that agency. There is no way to pass an
agency id explicitly in a request — it is always derived from the authenticated
user, which is what makes cross-tenant data leakage structurally impossible
rather than just policy-enforced.

### Roles

| Role   | Can do                                                                 |
|--------|-------------------------------------------------------------------------|
| member | Read creators and users in their own agency                            |
| admin  | + create/update/delete creators, invite/manage non-owner users          |
| owner  | + delete the agency, manage/remove other owners                         |

---

## API Reference

All routes are prefixed with `/api/v1`. All responses are JSON, shaped as:

```json
{ "success": true, "data": { ... }, "meta": { ... } }
```

or, on error:

```json
{ "success": false, "error": { "code": 400, "message": "..." } }
```

### Agencies

| Method | Path                | Auth | Roles         | Description                                  |
|--------|----------------------|------|----------------|-----------------------------------------------|
| POST   | `/agencies`           | none | —              | Register a new tenant + its first owner user |
| GET    | `/agencies/me`        | yes  | any            | Get the caller's own agency                   |
| PATCH  | `/agencies/me`        | yes  | owner, admin   | Update the caller's own agency                 |
| DELETE | `/agencies/me`        | yes  | owner          | Delete the caller's own agency                 |

**Register a tenant:**

```bash
curl -X POST http://localhost:3000/api/v1/agencies \
  -H "Content-Type: application/json" \
  -d '{
    "agencyName": "Acme Talent",
    "plan": "free",
    "ownerName": "Alice Owner",
    "ownerEmail": "alice@acme.test"
  }'
```

The response includes `owner._id` — use that value as `X-User-Id` for every
subsequent request.

### Users

| Method | Path          | Roles         | Description                     |
|--------|----------------|----------------|-----------------------------------|
| POST   | `/users`       | owner, admin   | Invite a new user into your agency |
| GET    | `/users`       | any            | List users (paginated, filterable) |
| GET    | `/users/:id`   | any            | Get a single user                  |
| PATCH  | `/users/:id`   | owner, admin   | Update a user's name/role          |
| DELETE | `/users/:id`   | owner, admin   | Remove a user                      |

Query params for `GET /users`: `page`, `limit`, `role`, `sort` (e.g. `sort=name:asc`).

### Creators

| Method | Path                    | Roles         | Description                                        |
|--------|--------------------------|----------------|------------------------------------------------------|
| POST   | `/creators`               | owner, admin   | Create (or link an existing) creator to your agency  |
| GET    | `/creators`                | any            | List creators linked to your agency                   |
| GET    | `/creators/:id`             | any            | Get a single creator (404 if not linked to your agency)|
| PATCH  | `/creators/:id`             | owner, admin   | Update core fields and/or your agency's notes/status    |
| DELETE | `/creators/:id`             | owner, admin   | Unlink the creator from your agency                     |
| POST   | `/creators/:id/link`         | owner, admin   | Link a creator (known globally, e.g. via another agency) to yours |

Query params for `GET /creators`: `page`, `limit`, `platform`, `category`,
`search`, `minFollowers`, `maxFollowers`, `status`, `sort` (e.g.
`sort=followersCount:desc`).

**Create a creator:**

```bash
curl -X POST http://localhost:3000/api/v1/creators \
  -H "Content-Type: application/json" \
  -H "X-User-Id: <owner-id>" \
  -d '{
    "name": "Nova Reyes",
    "platform": "instagram",
    "handle": "@novareyes",
    "category": "fashion",
    "followersCount": 120000,
    "notes": "Great engagement rate."
  }'
```

Response `notes` reflects only the calling agency's private note. If another
agency links the same `platform` + `handle`, they get their own independent
`notes`/`status`, invisible to the first agency.

**Plan limits:** free-plan agencies are capped at 5 linked creators. Exceeding
that returns `403` with a message naming the limit. Upgrade the agency's plan
(`PATCH /agencies/me`) to raise the cap.

---

## Design Notes

See **ARCHITECTURE.md** for details on:
- Why creators are stored once globally with per-agency `agencyLinks`
- How tenant isolation is enforced at the query level, not just in controllers
- Why inaccessible resources return 404 instead of 403
- The plan-limit enforcement strategy
