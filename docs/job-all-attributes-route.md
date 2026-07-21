# `GET /v1/jobs/:id/all-attributes` — full job detail

Returns one job together with **every** attribute defined for its job type (filled or
not), plus the job's event history. This is the admin "open the job and see the whole
form, including blank fields" view.

- **Route:** `src/routes/v1/job.route.ts` → `.get('/:id/all-attributes', auth(), controller.getByIdIncludingAllAttributes)`
- **Controller:** `getByIdIncludingAllAttributes` (`src/controllers/job.controller.ts`)
- **Service:** `getByIdNotNull` → `getByIdIncludingAllJobTypeAttributes` (`src/services/job.service.ts`)

> Naming note: the controller is `getByIdIncludingAllAttributes`, but it calls the
> service method `getByIdNotNull`, which wraps `getByIdIncludingAllJobTypeAttributes`.
> They are the same operation.

---

## Auth

- **Bearer token required.** Missing/invalid token → `401 Please authenticate`.
- **Admin only.** The handler loads the caller and rejects anyone whose role is not
  `ADMIN` → `403 Not allowed`. (Ownership does **not** grant access here, unlike the
  `/:id/filled` view.)

## Path params

| Param | Type         | Notes                                                          |
| ----- | ------------ | ------------------------------------------------------------- |
| `id`  | positive int | Job id. Coerced/validated by `jobIdParam`; bad value → `400`. |

No query params.

---

## Response `200`

A single job object (not paginated). Shape = `DetailedJob`:

- Base job fields, plus `job_type_name`.
- `attributes` — **all** attributes belonging to the job's type, ordered by attribute
  `id` ascending. Each carries a `filled_value` which is `null` when that attribute has
  no value for this job.
- `job_events` — the job's status-change history, ordered by `created_on` **descending**
  (most recent first).

```json
{
  "id": 12,
  "user_id": 7,
  "job_type_id": 3,
  "job_status": "IN_PROGRESS",
  "created_on": "2026-06-16T10:24:00.000Z",
  "updated_on": "2026-06-16T12:05:00.000Z",
  "private_fields": [],
  "job_type_name": "Survey",
  "attributes": [
    {
      "id": 41,
      "job_step_id": 9,
      "lookup_dictionary_id": null,
      "attribute_data_type": "STRING",
      "name": "Parcel number",
      "is_required": true,
      "description": null,
      "sort_order": 1,
      "created_on": "2026-05-01T09:00:00.000Z",
      "updated_on": "2026-05-01T09:00:00.000Z",
      "filled_value": {
        "id": 88,
        "value_string": "1234/5",
        "value_numeric": null,
        "value_boolean": null,
        "lookup_value_id": null,
        "lookup_value_name": null,
        "file_value_id": null,
        "file_url": null,
        "document_type": null
      }
    },
    {
      "id": 42,
      "job_step_id": 9,
      "lookup_dictionary_id": 2,
      "attribute_data_type": "LOOKUP",
      "name": "Region",
      "is_required": false,
      "description": null,
      "sort_order": 2,
      "created_on": "2026-05-01T09:00:00.000Z",
      "updated_on": "2026-05-01T09:00:00.000Z",
      "filled_value": null
    }
  ],
  "job_events": [
    {
      "id": 51,
      "job_id": 12,
      "event_type": "IN_PROGRESS",
      "label": "Работната обврска е во тек",
      "created_by_user_id": 7,
      "created_on": "2026-06-16T12:05:00.000Z"
    },
    {
      "id": 50,
      "job_id": 12,
      "event_type": "PENDING",
      "label": "Работната обврска е креирана",
      "created_by_user_id": 7,
      "created_on": "2026-06-16T10:24:00.000Z"
    }
  ]
}
```

### Top-level fields

| Field           | Type                                                     | Notes                                            |
| --------------- | ------------------------------------------------------- | ------------------------------------------------ |
| `id`            | int                                                     | Job id.                                          |
| `user_id`       | int                                                     | Owner account id.                                |
| `job_type_id`   | int                                                     | Job type id.                                     |
| `job_status`    | `PENDING` \| `IN_PROGRESS` \| `COMPLETED` \| `CANCELLED` | Current status.                                  |
| `created_on`    | ISO datetime                                            |                                                  |
| `updated_on`    | ISO datetime                                            |                                                  |
| `job_type_name` | string                                                  | From an `INNER JOIN` on `job_type`.              |
| `attributes`    | array                                                   | See below.                                       |
| `job_events`    | array                                                   | See below.                                       |
| `private_fields`| `[]`                                                    | Empty array that leaks into JSON; ignore it.     |

### `attributes[]`

| Field                  | Type                                                       | Notes                                          |
| ---------------------- | --------------------------------------------------------- | ---------------------------------------------- |
| `id`                   | int                                                       | Attribute id.                                  |
| `job_step_id`          | int                                                       |                                                |
| `lookup_dictionary_id` | int \| null                                              | Set only for `LOOKUP` attributes.              |
| `attribute_data_type`  | `STRING` \| `NUMERIC` \| `BOOLEAN` \| `LOOKUP` \| `FILE`   |                                                |
| `name`                 | string                                                    |                                                |
| `is_required`          | boolean                                                   |                                                |
| `description`          | string \| null                                           |                                                |
| `sort_order`           | int \| null                                              |                                                |
| `created_on`           | ISO datetime                                              |                                                |
| `updated_on`           | ISO datetime                                              |                                                |
| `filled_value`         | object \| null                                           | `null` when this attribute is unanswered.      |

### `attributes[].filled_value`

| Field               | Type            | Notes                                                          |
| ------------------- | --------------- | ------------------------------------------------------------- |
| `id`                | int             | `job_value` row id.                                           |
| `value_string`      | string \| null  | Set for `STRING`.                                             |
| `value_numeric`     | number \| null  | Set for `NUMERIC`; **rounded to 2 decimals**.                |
| `value_boolean`     | boolean \| null | Set for `BOOLEAN`.                                            |
| `lookup_value_id`   | int \| null     | Set for `LOOKUP`.                                            |
| `lookup_value_name` | string \| null  | Resolved name of the lookup value (joined).                  |
| `file_value_id`     | int \| null     | Set for `FILE`; references a `job_document`.                 |
| `file_url`          | string \| null  | Resolved URL of the document (joined).                       |
| `document_type`     | string \| null  | e.g. `PDF` / `IMG` (joined from `job_document`).             |

### `job_events[]`

| Field                | Type                                                     | Notes                                          |
| -------------------- | ------------------------------------------------------- | ---------------------------------------------- |
| `id`                 | int                                                     |                                                |
| `job_id`             | int                                                     |                                                |
| `event_type`         | `PENDING` \| `IN_PROGRESS` \| `COMPLETED` \| `CANCELLED` |                                                |
| `label`              | string \| null                                         | Human-readable label (Macedonian copy).        |
| `created_by_user_id` | int \| null                                            | Who triggered the change.                      |
| `created_on`         | ISO datetime                                            | Ordered descending across the array.           |

---

## Errors

| Status | When                                                            |
| ------ | -------------------------------------------------------------- |
| `400`  | `:id` is missing/non-numeric/not a positive int.              |
| `401`  | No / malformed / invalid bearer token.                        |
| `403`  | Authenticated caller is not an `ADMIN`.                       |
| `404`  | No job exists with that `id` (`Job not found`).               |

---

## Field notes

- **`private_fields`** appears only on the **top-level** job. It leaks because the
  response is assembled with `{ ...new Job(row), ... }` (a spread, which bypasses the
  model's `toJSON`). The nested `attributes` and `job_events` are real model instances,
  so their `toJSON` strips `private_fields` — you will not see it there. Ignore the
  top-level one; it carries no data. This matches the other assembled-job endpoints.
- **All attributes vs. filled only** — this endpoint returns every attribute of the job
  type with `filled_value: null` for blanks. The sibling `GET /:id/filled` returns
  **only** answered attributes and omits `job_events`, and it is not admin-gated.
- **Joins that can yield `null`** — `lookup_value_name`, `file_url`, and `document_type`
  inside `filled_value` come from `LEFT JOIN`s and are `null` when there is no lookup /
  document link for that value.
