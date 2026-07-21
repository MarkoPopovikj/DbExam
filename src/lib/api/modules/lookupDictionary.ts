import ky from "../clients/ky"
import type {
  LookupDictionary,
  PaginatedLookupDictionaries,
} from "../types/LookupDictionary"
import { parseLocalizedMap } from "@/lib/utils/localized"

export type GetDictionariesParams = {
  cursor?: string
  limit?: number
  search?: string
}

export type CreateDictionaryBody = {
  name: string
  description?: string | null
}

export type UpdateDictionaryBody = Partial<CreateDictionaryBody>

const normalizeDictionary = (dictionary: any): LookupDictionary => {
  return dictionary
}

export const getDictionaries = async (
  params?: GetDictionariesParams,
): Promise<PaginatedLookupDictionaries> => {
  const searchParams = new URLSearchParams()
  if (params?.cursor) searchParams.set("cursor", params.cursor)
  if (params?.limit) searchParams.set("limit", params.limit.toString())
  if (params?.search) searchParams.set("search", params.search)

  const response = await ky
    .get(`v1/lookup-dictionaries?${searchParams.toString()}`)
    .json<PaginatedLookupDictionaries>()

  return {
    ...response,
    dictionaries: (response.dictionaries || []).map(normalizeDictionary),
  }
}

export const createDictionary = async (
  body: CreateDictionaryBody,
): Promise<LookupDictionary> => {
  const response = await ky
    .post("v1/lookup-dictionaries", { json: body })
    .json<LookupDictionary>()

  return normalizeDictionary(response)
}

export const updateDictionary = async (
  id: number,
  body: UpdateDictionaryBody,
): Promise<LookupDictionary> => {
  const response = await ky
    .patch(`v1/lookup-dictionaries/${id}`, { json: body })
    .json<LookupDictionary>()

  return normalizeDictionary(response)
}

export const deleteDictionary = async (id: number): Promise<void> => {
  await ky.delete(`v1/lookup-dictionaries/${id}`)
}
