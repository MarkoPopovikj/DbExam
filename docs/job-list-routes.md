# Job list routes — response shapes

Covers the two paginated job-list endpoints. Both now embed a trimmed `user`
(`first_name`, `last_name`) and a `job_type` (`name`) on every job, via `LEFT JOIN`s
in `findJobPage` (`src/repositories/job.repository.ts`).

Pagination is cursor-based on `job.id` descending. The page is fetched as `limit + 1`
rows; if the extra row exists, `hasNextPage` is `true` and `nextCursor` is the `id` of
the last returned job, as a string. When there is no next page, `nextCursor` is
**omitted** from the JSON (it is `undefined`, not `null`).

---

## `GET /v1/jobs`

Admin-only global list of jobs.

- **Auth:** Bearer token required; caller must have role `ADMIN` (else `403`).
- **Query params:**

| Param         | Type                                                   | Default | Notes                                          |
| ------------- | ------------------------------------------------------ | ------- | ---------------------------------------------- |
| `limit`       | positive int                                           | `20`    | Page size.                                     |
| `cursor`      | positive int                                           | —       | Returns jobs with `id < cursor`.               |
| `user_id`     | positive int                                           | —       | Filter by owner.                               |
| `job_type_id` | positive int                                           | —       | Filter by job type.                            |
| `job_status`  | `PENDING` \| `IN_PROGRESS` \| `COMPLETED` \| `CANCELLED` | —       | Filter by status.                              |

### Response `200`

```json
{
  "jobs": [
    {
      "id": 12,
      "user_id": 7,
      "job_type_id": 3,
      "job_status": "PENDING",
      "created_on": "2026-06-16T10:24:00.000Z",
      "updated_on": "2026-06-16T10:24:00.000Z",
      "job_type": { "name": "Survey" },
      "user": { "first_name": "Marko", "last_name": "Popovic" },
      "private_fields": []
    }
  ],
  "hasNextPage": true,
  "nextCursor": "12"
}
```

---

## `GET /v1/jobs/by-user/:userId`

Jobs for a single user, plus status counts.

- **Auth:** Bearer token required; caller must be `ADMIN` **or** the same user as
  `:userId` (else `403`).
- **Query params:** same as above **except `user_id`** (the user comes from the path).
- **Extra field:** `status_counts` — totals per status across **all** of that user's
  jobs (not just the current page).

### Response `200`

```json
{
  "jobs": [
    {
      "id": 31,
      "user_id": 7,
      "job_type_id": 3,
      "job_status": "COMPLETED",
      "created_on": "2026-06-10T08:00:00.000Z",
      "updated_on": "2026-06-14T16:30:00.000Z",
      "job_type": { "name": "Survey" },
      "user": { "first_name": "Marko", "last_name": "Popovic" },
      "private_fields": []
    }
  ],
  "hasNextPage": false,
  "status_counts": {
    "PENDING": 2,
    "IN_PROGRESS": 1,
    "COMPLETED": 5,
    "CANCELLED": 0
  }
}
```

---

## Field notes

- **`job_type.name`** — `string | null`. `null` only if the referenced job type no
  longer exists (the `LEFT JOIN` keeps the job in the list rather than dropping it).
- **`user.first_name` / `user.last_name`** — `string | null`, `null` only if the
  referenced user no longer exists. `user_id` on the job is always the link back to the
  full account.
- **`private_fields`** — an empty array that leaks into the JSON because the response
  job is assembled with `{ ...new Job(row), ... }`. It carries no data; ignore it. This
  is consistent with the other assembled-job endpoints (`/:id/filled`,
  `/:id/all-attributes`).
- On `by-user`, the embedded `user` is the same person on every row (redundant by
  design — the route was opted into full enrichment).
