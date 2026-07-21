export interface LookupDictionary {
  id: number
  name: string
  description: string | null
}

export interface PaginatedLookupDictionaries {
  dictionaries: LookupDictionary[]
  nextCursor?: string
  hasNextPage: boolean
}