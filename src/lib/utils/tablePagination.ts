export const PAGE_SIZE_OPTIONS = [10, 20, 25, 50, 100] as const
export const DEFAULT_PAGE_SIZE = 20
export const DEFAULT_MAX_LIMIT = 200

export type DisplayedRange = { start: number; end: number }

export function getDisplayedRangeCursorBased(
  previousCursorsLength: number,
  limit: number,
  itemsLength: number,
): DisplayedRange | null {
  if (itemsLength === 0) return null
  const start = previousCursorsLength * limit + 1
  const end = start + itemsLength - 1
  return { start, end }
}

export function getDisplayedRangePageBased(
  pageOneBased: number,
  limit: number,
  total: number,
): DisplayedRange | null {
  if (total === 0) return null
  const start = (pageOneBased - 1) * limit + 1
  const end = Math.min(pageOneBased * limit, total)
  return { start, end }
}

export function isPresetLimit(
  limit: number,
  options: readonly number[] = PAGE_SIZE_OPTIONS,
): boolean {
  return options.includes(limit)
}
