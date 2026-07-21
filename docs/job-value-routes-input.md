# Job-value routes — how they receive data

How each `/v1/job-values` endpoint expects its input. The write endpoints (`POST`,
`PATCH`) are **`multipart/form-data`, not JSON** — this trips people up, so read the
[gotchas](#gotchas) at the bottom.

- **Routes:** `src/routes/v1/jobValue.route.ts`
- **Controller:** `src/controllers/jobValue.controller.ts`
- **Validation:** `src/validations/jobValue.validation.ts`
- **Service:** `src/services/jobValue.service.ts`

All routes require a valid `Authorization: Bearer <token>` (the `auth()` middleware). On
`POST`/`PATCH` the acting `userId` is taken from the **JWT** (`payload.sub`), never from
the body — it is used for document ownership on file uploads.

| Method & path             | Input style                         | Body container                |
| ------------------------- | ----------------------------------- | ----------------------------- |
| `GET /`                   | query string                        | —                             |
| `GET /:id`                | path param                          | —                             |
| `POST /`                  | `multipart/form-data`               | `data` (JSON string) + `file` |
| `PATCH /:id`              | `multipart/form-data`               | `data` (JSON string) + `file` |
| `DELETE /:id`             | path param                          | —                             |

---

## `GET /v1/job-values` — list / filter

Reads the **query string**. Both params optional, coerced from string to number
(`z.coerce`), so `?job_id=9` works.

| Param             | Type              | Notes                  |
| ----------------- | ----------------- | ---------------------- |
| `job_id`          | positive int      | Filter by job.         |
| `job_attribute_id`| positive int      | Filter by attribute.   |

## `GET /v1/job-values/:id` — fetch one

Reads the **path param** `id` (coerced positive int). `404` if not found.

## `DELETE /v1/job-values/:id` — delete one

Reads the **path param** `id` (coerced positive int). No body. Returns `204`.
(Business rules: rejects values for required attributes; cascades file deletion to R2 +
`job_document` — see the service.)

---

## `POST /v1/job-values` — create

**Content-Type: `multipart/form-data`.** The controller calls `c.req.parseBody()` and
reads two form fields:

- **`data`** — a **JSON string** (not nested form fields). Parsed, then validated by
  `createJobValueDataSchema`.
- **`file`** — an optional uploaded file, read as `formData['file']` when it is a `File`.
  Used only for `FILE`-type attributes.

`data` JSON shape (`createJobValueFormData` → `createJobValueDataSchema`):

| Field             | Type                      | Required | Notes                               |
| ----------------- | ------------------------- | -------- | ----------------------------------- |
| `job_id`          | positive int              | **yes**  |                                     |
| `job_attribute_id`| positive int              | **yes**  |                                     |
| `value_string`    | string \| null            | no       |                                     |
| `value_boolean`   | boolean \| null           | no       |                                     |
| `value_numeric`   | number \| null            | no       |                                     |
| `lookup_value_id` | positive int \| null      | no       |                                     |

Example:

```bash
curl -X POST https://<host>/v1/job-values \
  -H "Authorization: Bearer <token>" \
  -F 'data={"job_id": 9, "job_attribute_id": 6, "lookup_value_id": 3}'

# FILE attribute: add the file field
curl -X POST https://<host>/v1/job-values \
  -H "Authorization: Bearer <token>" \
  -F 'data={"job_id": 9, "job_attribute_id": 8}' \
  -F 'file=@/path/to/scan.pdf'
```

The service then checks the attribute's type with `isValidJobEavPayload` (data-type
must match the attribute), and for `FILE` attributes uploads the file to R2 via
`jobDocumentService.create` and stores the resulting `file_value_id`. Returns `201`.

Create **fails loudly**: a missing/invalid `data` field, bad JSON, or a missing
`job_id`/`job_attribute_id` all produce a `400` (the schema uses
`.transform(... addIssue ...).pipe(...)`).

---

## `PATCH /v1/job-values/:id` — update

**Content-Type: `multipart/form-data`.** Same mechanism as create — `c.req.parseBody()`
reading a `data` JSON-string field plus an optional `file` field. The `id` comes from the
path.

`data` JSON shape (`updateJobValueFormData`, all fields optional, extra keys stripped):

| Field             | Type                      | Notes                                        |
| ----------------- | ------------------------- | -------------------------------------------- |
| `value_string`    | string \| null            |                                              |
| `value_boolean`   | boolean \| null           |                                              |
| `value_numeric`   | number \| null            |                                              |
| `lookup_value_id` | positive int \| null      |                                              |

There is **no** `job_id` / `job_attribute_id` / `file_value_id` here — the value is
identified by the path `id`, and its attribute is looked up server-side.

Example:

```bash
curl -X PATCH https://<host>/v1/job-values/12 \
  -H "Authorization: Bearer <token>" \
  -F 'data={"lookup_value_id": 3}'
```

The service builds a `patch` containing only the fields present in `data`, and — for
`FILE` attributes when a `file` is sent — replaces/creates the linked document. It writes
only when there is something to write:

```ts
if (Object.keys(patch).length > 0) {
  await jobValueRepository.updateJobValueById(db, id, patch)
}
return await getByIdNotNull(id, ctx)   // returns the (re-read) row
```

Returns `200` with the current row.

---

## Gotchas

These are the ways a write silently or confusingly fails:

1. **Sending a raw JSON body does not work.** `c.req.parseBody()` only parses
   `multipart/form-data` (and `application/x-www-form-urlencoded`). A
   `Content-Type: application/json` body like `{"lookup_value_id": 3}` is **not** read —
   `parseBody()` yields no `data` field.
   - On **create**, that surfaces as a `400` (required `job_id`/`job_attribute_id`
     missing).
   - On **update**, it is worse: `updateJobValueFormData` uses `z.preprocess` that turns
     a missing/non-string/unparseable `data` into `{}`, so validation passes with an
     **empty patch**. The service then writes nothing and returns `200` with the
     **unchanged** row. The tell is `created_on === updated_on` in the response — the row
     was never re-written.

2. **Fields must live inside the `data` JSON string**, not as separate form fields.
   Sending a top-level form field `lookup_value_id=3` leaves `data` empty (same silent
   no-op on update as #1).

3. **Numbers must be JSON numbers, not strings.** Inside `data`, `lookup_value_id` is
   `z.number().int().positive()` and is **not** coerced. `{"lookup_value_id": "3"}`
   (string) → `400`. (Query/path params, by contrast, *are* coerced via `z.coerce`.)

4. **Create vs. update parse `data` differently.** Create uses
   `.transform(JSON.parse → addIssue on failure).pipe(schema)` and fails loudly; update
   uses `z.preprocess(... → {} on failure)` and fails silently into a no-op. Same field
   names, different failure behavior.

5. **`file` is its own form field**, read as `formData['file']` only when it is a `File`.
   It is relevant only for `FILE`-type attributes; it is ignored otherwise.
