# Secure Notes - REST API + minimal frontend

Stack: Node.js, Express, **MongoDB + Mongoose**, **JWT** auth, **bcrypt** password hashing. No templates; the
frontend (`public/`) is plain HTML + vanilla JS served by the same server.

## Run

```bash
npm install
cp .env.example .env        # set MONGODB_URI and JWT_SECRET
npm run seed:admin          # creates the first admin (ADMIN_EMAIL / ADMIN_PASSWORD from .env)
npm start                   # http://localhost:3000
```
Requires MongoDB 4.4+ and Node 18+. Public registration always creates role `user`; admins are created
by the seed script or by another admin.

## Roles

| Capability | user | admin |
|---|---|---|
| Create / list / update / delete **own** notes | yes | yes |
| View everyone's notes (`GET /api/notes/all`) | no | yes |
| List / add / update / remove users | no | yes |
| Users grouped by interests | no | yes |
| Write posts; read all posts (posts are public) | yes | yes |

## Endpoints (all lists are paginated: `?page=1&limit=10`, max limit 100)

| Method & path | Access | Notes |
|---|---|---|
| POST `/api/auth/register` / `login` | public | returns `{ token, user }` |
| GET / PATCH `/api/auth/me` | auth | profile; update name, interests, password |
| GET `/api/notes` | auth | own notes |
| POST `/api/notes` | auth | |
| GET `/api/notes/:id` | owner or admin | |
| PATCH / DELETE `/api/notes/:id` | owner | |
| GET `/api/notes/all?owner=<id>` | admin | everyone's notes |
| GET / POST `/api/users` | admin | list / create (can set role) |
| GET / PATCH / DELETE `/api/users/:id` | admin | delete also removes the user's notes and posts |
| GET `/api/users/grouped-by-interests?interest=` | admin | **Scenario 1** |
| GET `/api/posts` | public | all posts |
| POST `/api/posts`, DELETE `/api/posts/:id` | auth / author | |
| GET `/api/posts/by-user/:userId` | public | **Scenario 2** |

## Indexing strategy (all declared with `schema.index`)

Only **4 explicit indexes** are created (plus MongoDB's built-in `_id` index):

| Model | Index | Needed for |
|---|---|---|
| User | `{ email: 1 }` unique | login lookup, unique emails |
| User | `{ interests: 1 }` (multikey) | `$match` stage of the grouped-by-interests aggregation |
| Note | `{ owner: 1, _id: -1 }` | "my notes" list (filter + sort + pagination), admin filter by owner, cascade delete |
| Post | `{ author: 1, _id: -1 }` | `$lookup` pipeline (equality + sort + limit), cascade delete |

Deliberately **not** indexed - the default `_id` index already serves them:
- get user / note by id, profile fetch, authentication lookup
- admin list of users and admin list of all notes (sorted by `_id` desc, which is creation order)
- public list of all posts

Pagination sorts by `_id` instead of `createdAt`, so no extra `createdAt` index is required.

## Aggregations

**Scenario 1 - group by interests** (`src/routes/users.js`): one `User.aggregate()` call:
`$match` (optional interest filter, uses the interests index) -> `$unwind` -> `$group` by interest ->
`$sort` -> `$facet` (page of groups + total count). `$facet` keeps pagination and the total inside the same
single aggregate call.

**Scenario 2 - user posts** (`src/routes/posts.js`): one pipeline on `users`:
`$match` by `_id` -> `$lookup` (pipeline form, matches `author`, sorts, skip/limit, uses `{author, _id}`) ->
`$project`. It fetches `limit + 1` posts to compute `hasNextPage` without a second query.

## Security notes
- bcrypt (cost 12) hashing; password field is `select: false` and stripped from JSON.
- JWT (HS256, expiry configurable); the user is re-loaded on each request so deleted users/role changes apply immediately.
- Whitelisted body fields (no mass-assignment of `role`/`owner`), ObjectId validation, helmet, rate-limited auth routes, 100kb body limit.
- Non-owners get `404` (not `403`) on other users' notes to avoid leaking their existence.
"# Secure-Note-Taking-Application" 
