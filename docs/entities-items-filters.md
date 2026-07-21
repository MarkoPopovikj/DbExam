# `/console/entities/items` — Filters & Component Layout

This document describes **how the filters are built** on the entities list page and
**which components are rendered where**, with an emphasis on the visual/design
structure (the component tree and where each filter sits on the page).

> Scope: the list view at `/console/entities/items` (the table + filter bar). The
> add/edit/map sub-routes are out of scope.

---

## 1. Route → component entry point

The console route is a thin re-export of the canonical page under the `(main)`
route group:

| File | Role |
| --- | --- |
| `src/app/console/entities/items/page.tsx` | Re-exports the real page (`export { default } from "../../../(main)/entities/items/page"`). |
| `src/app/(main)/entities/items/page.tsx` | The actual page component (`EntitiesPage`). |

So everything below lives under `src/app/(main)/entities/items/page.tsx` and the
components it pulls in.

---

## 2. Page-level layout (where things sit on the page)

`EntitiesPage` (`src/app/(main)/entities/items/page.tsx`) renders this top-to-bottom
structure:

```
ContentWrapper
└── div.space-y-4
    ├── Header row  (flex, column on mobile → row on ≥sm, space-between)
    │   ├── Title block
    │   │   ├── h1  "Ентитети"
    │   │   └── p   "Листа на сите креирани ентитети…"
    │   └── Button (asChild → Link "/console/entities/items/add")
    │       └── "Додади ентитет"  (+ RiAddLine icon)
    │
    ├── <EntitiesTable />          ← contains the filter bar + table + footer
    │
    └── <Suspense><DeleteEntityDialog /></Suspense>
```

Key design points:

- The header uses `flex flex-col gap-3 ... sm:flex-row sm:items-center
  sm:justify-between` — stacks vertically on mobile, becomes a left title / right
  "Add entity" button on desktop.
- The **"Add entity"** button (`@/components/Button` rendered `asChild` over a
  `next/link`) has `sm:shrink-0` so it never collapses.
- **The filters are not in the page file** — they live inside `EntitiesTable`,
  which owns both the filter bar and the table so they share pagination/reset
  logic.

---

## 3. The `EntitiesTable` component

File: `src/components/entities/EntitiesTable.tsx` (`"use client"`).

This is the orchestrator. Its render output (the visual layout) is:

```
div.space-y-3
├── <EntitiesFilterBar … />        ← THE FILTER UI (section 4)
│
├── div.relative.overflow-x-auto
│   └── div.relative  (pointer-events disabled while paginating)
│       ├── <Table>                ← TanStack-driven table
│       │   ├── <TableHead> … header cells from `columns`
│       │   └── <TableBody>
│       │       ├── Skeleton rows   (while loading)
│       │       ├── data rows        (clickable → row detail)
│       │       └── <TableEmptyMessage>  (no results / filtered-empty)
│       └── <TableLoadingOverlay>   (dimming overlay during refetch)
│
└── <TablePaginationFooter … />     ← page size + prev/next (cursor based)
```

### 3.1 Filter state lives here (URL-backed via `nuqs`)

`EntitiesTable` is the single source of truth for the *applied* filter values. It
reads them from the URL query string using `nuqs`:

- `limit` — page size, via `useQueryState("limit", …)` (defaults to `20`).
- The filter group, via `useQueryStates({ … })`:
  - `search` — free-text unique-number search.
  - `category_id` — selected category id.
  - `numeric_attribute_id` — selected numeric attribute (measure) id.
  - `numeric_operator` — one of `gt | gte | lt | lte | eq | between`.
  - `numeric_min` — lower/primary numeric bound.
  - `numeric_max` — upper bound (**only used when operator is `between`**).

These are assembled into a memoized `filters` object that is passed to the data
hook. Note the deliberate rule:

```ts
numeric_max:
  queryFilters.numeric_operator === "between"
    ? (queryFilters.numeric_max ?? undefined)
    : undefined,
```

`numeric_max` is dropped unless the operator is `between`.

### 3.2 How the table reacts to filter changes

- `useEntities(filters, …)` (TanStack Query) fetches whenever the `filters` object
  changes — the query key is `JSON.stringify(filters)`, so any filter edit triggers
  a refetch.
- `usePaginatedData` smooths the transition (skeleton vs. overlay) and **resets
  pagination** when any of these change: `limit`, `search`, `category_id`,
  `numeric_attribute_id`, `numeric_operator`, `numeric_min`, `numeric_max`,
  `userId`.
- Cursor pagination state (`cursor`, `previousCursors`) is local React state, reset
  to the first page whenever a filter changes.

### 3.3 Callbacks passed down to the filter bar

`EntitiesTable` hands three props to `EntitiesFilterBar`:

| Prop | What it does |
| --- | --- |
| `search` | The current applied search value (so the input can stay in sync). |
| `onSearchChange(value)` | Writes `search` into the URL **and** resets pagination. |
| `onCategoryChange()` | Resets pagination only (the filter component writes its own URL state). |

So there's a split of responsibility: **search** is written by the table; **category
and numeric** filters write their own URL state and only call back to reset
pagination.

---

## 4. `EntitiesFilterBar` — the filter UI

File: `src/components/entities/EntitiesFilterBar.tsx` (`"use client"`).

This is the component the user actually sees as "the filters". Layout:

```
div.flex.w-full.flex-col.gap-2
└── div.flex.flex-wrap.items-center.gap-2     ← the filter row (wraps on small screens)
    ├── [1] <Input type="search">             "Уникатен број…"  (search box)
    ├── [2] <DataTableFilter … />             "Категорија"      (category select)
    ├── [3] <NumericAttributeFilter … />      "Мерка"           (numeric/measure)
    └── [4] <Button> "Исчисти филтри"          (clear-all, conditionally rendered)
```

All controls sit on **one wrapping flex row** (`flex-wrap`) so on narrow screens
they stack/wrap and on `sm+` they line up horizontally. Each control is full-width
on mobile (`w-full`) and shrinks to content width on desktop (`sm:w-fit` /
`sm:w-56`).

The three filter triggers are visually unified: dashed border when **inactive**,
solid border when **active**, with a small chevron and a `+` icon that rotates 45°
(into an ✕) when active so it doubles as a quick "clear this filter" affordance.

### 4.1 Filter #1 — Unique-number search (`Input`)

- Component: `@/components/Input` with `type="search"`.
- Placeholder: `"Уникатен број..."`.
- Width: `w-full sm:w-56`.
- **Controlled locally** (`inputValue` state) and kept in sync with the URL `search`
  prop via a `useEffect`.
- **Debounced**: `useDebouncedCallback(…, 350)` — typing updates the input
  immediately but only fires `onSearchChange` (which writes the URL + resets
  pagination) 350 ms after the user stops typing.
- Styling detail: border is **dashed when empty** (`!inputValue && "border-dashed"`)
  to match the inactive look of the other filter triggers.

### 4.2 Filter #2 — Category (`DataTableFilter`)

- Component: `@/components/table/DataTableFilter` — a **reusable, generic filter
  popover** used across tables in the app.
- Configured here as:
  - `title="Категорија"`
  - `type="select"`
  - `filterKey="category_id"` (this is the URL query key it owns)
  - `options={categoryOptions}`
  - `formatter={formatCategory}`
  - `onFilterChange={handleCategoryFilterChange}`
- **Options are a flattened category tree.** Categories come from
  `useCategories()`; `buildCategoryTree` turns the flat list into a parent/child
  tree, and `flattenTreeToOptions` flattens it back into `{label, value}` options
  where nesting depth is shown by an `"— "` prefix per level (so subcategories are
  visually indented in the dropdown).
- `formatCategory` strips the leading `"— "` prefixes when rendering the **selected**
  label on the trigger.
- **Self-owned URL state**: `DataTableFilter` internally calls
  `useQueryState("category_id", …)`. When a value is applied it writes the query
  param itself; the `onFilterChange` callback is then used to (a) clear any numeric
  filter and (b) reset pagination.
- Important interaction: `handleCategoryFilterChange` calls `clearNumericFilter()` —
  changing/clearing the category **wipes the numeric "Мерка" filter**, because the
  available numeric attributes depend on the chosen category.

#### About `DataTableFilter` (generic component)

It supports three `type`s — `select`, `checkbox`, `number` — and renders a
`Popover` (`@/components/Popover`) with:
- a `PopoverTrigger` styled `button` (dashed/solid border, `+` icon, chevron, and a
  primary-colored label showing the active selection), and
- a `PopoverContent` form containing the relevant control (`Select` / `Checkbox`
  list / `Input` range), an **"Аплицирај"** (Apply) submit button, and a
  **"Ресетирај"** (Reset) button when a value is active.

On this page only the `select` variant is used (for category). When `onFilterChange`
is provided, the component delegates the "apply/clear" side effects to the parent
instead of writing the URL param in its default way.

### 4.3 Filter #3 — Numeric attribute / "Мерка" (`NumericAttributeFilter`)

Defined **inline in the same file** (`EntitiesFilterBar.tsx`, bottom half). This is
the most complex filter and is **dependent on the selected category**.

- Component: a `Popover` with a custom trigger `button` labeled **"Мерка"**.
- **Disabled** (`disabled` + dashed/greyed) unless a category is selected, the
  attributes have loaded, and that category actually has numeric attributes:
  `disabled={!categoryId || isLoading || numericAttributes.length === 0}`.
- Data source: `useAttributesByCategory(categoryId, !!categoryId)` →
  filtered to `attribute_data_type === "NUMERIC"` (`numericAttributes`).
- URL state (owned by this component via `useQueryStates`): `numeric_attribute_id`,
  `numeric_operator`, `numeric_min`, `numeric_max`.

**Popover form contents** (top-to-bottom):

```
PopoverContent (form)
├── Label "Филтрирај по мерка"
├── <Select> attribute            ← which numeric attribute (placeholder "Атрибут")
├── grid [operator | min]
│   ├── <Select> operator         ← Поголемо од / Најмалку / Помало од / Најмногу / Еднакво / Помеѓу
│   └── <Input type=number> min   ← primary value
├── <Input type=number> max       ← ONLY shown when operator === "between" (placeholder "До")
├── <Button submit> "Аплицирај"   ← disabled until the form is valid (`canApply`)
└── <Button secondary> "Ресетирај"← only when a filter is active
```

- Operator options (`numericOperatorOptions`):
  `gt` = "Поголемо од", `gte` = "Најмалку", `lt` = "Помало од",
  `lte` = "Најмногу", `eq` = "Еднакво", `between` = "Помеѓу".
- **Draft vs. applied**: the popover edits a local `draft` object; nothing hits the
  URL/data until **Аплицирај** is pressed (`setQueryFilter(…)` + `onFilterChange()`
  + close). `draft` is re-synced from the URL state via `useEffect`.
- **Validation** (`canApply`): requires an attribute, an operator, a `min`, and —
  when operator is `between` — also a `max`.
- **Active-trigger label**: when a filter is applied, the trigger shows e.g.
  `Должина најмалку 5` (or `… помеѓу 5 и 10` for `between`), built from the localized
  attribute name + operator label + value(s).
- **Auto-clear safety net**: a `useEffect` clears the whole numeric filter if the
  category gets removed while a numeric attribute is still selected — keeping the
  URL state consistent with the (now invalid) category.
- The `+` icon on the trigger rotates to an ✕ and, when active, clicking it calls
  `resetFilter()` directly (without opening the popover).

### 4.4 Filter #4 — "Исчисти филтри" (Clear all)

- Component: a ghost `Button`.
- **Conditionally rendered** only when `hasActiveFilters` is true, i.e. any of:
  search text, a `category_id`, or a fully-formed numeric filter
  (`hasActiveNumericFilter`).
- `clearAll()` resets: the local search input, the URL `search`, `category_id`, the
  whole numeric filter, and then resets pagination via `onCategoryChange()`.

---

## 5. State & data flow (end to end)

```
User edits a filter control
        │
        ▼
URL query string updated (nuqs)        ┌─ search          → written by EntitiesTable
  search / category_id /               ├─ category_id     → written by DataTableFilter
  numeric_attribute_id /               └─ numeric_*        → written by NumericAttributeFilter
  numeric_operator / numeric_min / numeric_max
        │
        ▼
EntitiesTable reads URL → builds memoized `filters`
        │  (also resets cursor pagination)
        ▼
useEntities(filters)  → api.entities.getEntities(filters)
        │
        ▼
GET v1/entities?…  (param name mapping below)
        │
        ▼
Response { entities, nextCursor, hasNextPage } → table re-renders
```

### 5.1 Front-end filter key → backend query param

Mapping happens in `src/lib/api/modules/entity.ts` (`getEntities`):

| Front-end `filters` key | Backend query param |
| --- | --- |
| `limit` | `limit` |
| `cursor` | `cursor` |
| `search` | `search` |
| `category_id` | `categoryId` |
| `numeric_attribute_id` | `numericAttributeId` |
| `numeric_operator` | `numericOperator` |
| `numeric_min` | `numericMin` |
| `numeric_max` | `numericMax` |

(The endpoint is `GET v1/entities`; `parent_entity_id` → `parentEntityId` also exists
but is not wired into the list-page filter bar.)

---

## 6. Component inventory (quick reference for design)

| Component | File | Where it appears | Purpose |
| --- | --- | --- | --- |
| `EntitiesPage` | `app/(main)/entities/items/page.tsx` | The whole page | Header + table + delete dialog |
| `EntitiesTable` | `components/entities/EntitiesTable.tsx` | Below the header | Owns filter state, table, pagination |
| `EntitiesFilterBar` | `components/entities/EntitiesFilterBar.tsx` | Top of the table block | The filter row (search + category + measure + clear) |
| `Input` (search) | `components/Input.tsx` | Filter row, item 1 | Unique-number search (debounced) |
| `DataTableFilter` | `components/table/DataTableFilter.tsx` | Filter row, item 2 | Category select popover (reusable) |
| `NumericAttributeFilter` | inline in `EntitiesFilterBar.tsx` | Filter row, item 3 | "Мерка" numeric range filter |
| `Button` (Clear all) | `components/Button.tsx` | Filter row, item 4 | "Исчисти филтри", shown when filters active |
| `Popover` / `Select` / `Label` / `Checkbox` | `components/*` | Inside the filter popovers | UI primitives |
| `Table` family | `components/Table.tsx` | Below the filter bar | The results table |
| `TablePaginationFooter` | `components/table/TablePaginationFooter.tsx` | Bottom of the table block | Page size + prev/next |
| `TableEmptyMessage` / `TableLoadingOverlay` | `components/table/*` | Inside the table | Empty + loading states |

### Supporting hooks / data

| Hook | File | Feeds |
| --- | --- | --- |
| `useEntities` | `query/useEntities.ts` | The table rows (applies the filters). |
| `useCategories` + `buildCategoryTree` | `query/useEntityCategories.ts` | Category filter options (as a tree). |
| `useAttributesByCategory` | `query/useEntityAttributeQueries.ts` | Numeric attribute options for "Мерка". |
| `useQueryState` / `useQueryStates` (`nuqs`) | — | URL-backed filter state. |
| `useDebouncedCallback` (`use-debounce`) | — | 350 ms search debounce. |
| `useLanguageStore` | `lib/stores/languageStore.ts` | Localized category/attribute labels. |

---

## 7. Design notes / behaviors worth knowing

- **Everything is URL-driven.** All filters serialize into the query string, so the
  filtered view is shareable/bookmarkable and survives reloads.
- **Filter dependency chain.** Category → enables the "Мерка" filter (its options are
  the category's numeric attributes). Clearing or changing the category clears the
  numeric filter.
- **Inactive vs. active styling is consistent** across all three filter triggers:
  dashed border + `+` icon when empty; solid border + rotated `+` (✕) + primary-color
  value label when active.
- **Apply-on-submit** for the popover filters (category & measure) — edits are staged
  locally and only applied (and the popover closed) on the **Аплицирај** button;
  search is the exception (debounced live).
- **Pagination always resets to page one** on any filter change.
- **Responsive:** the filter row is `flex-wrap`; each control is full-width on mobile
  and content-width on `sm+`.
