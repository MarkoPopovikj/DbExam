import ky from "../clients/ky"
import type { LookupValue } from "../types/LookupValue"
import { parseLocalizedMap } from "@/lib/utils/localized"

export type CreateValueBody = {
  lookup_dictionary_id: number
  name: string
  sort_order?: number | null
}

export type UpdateValueBody = Partial<
  Omit<CreateValueBody, "lookup_dictionary_id">
>

const normalizeLookupValue = (value: any): LookupValue => {
  return value
}

export const getValuesByDictionary = async (
  dictionaryId: number,
): Promise<LookupValue[]> => {
  const response = await ky
    .get(`v1/lookup-values?lookup_dictionary_id=${dictionaryId}`)
    .json<LookupValue[]>()

  return (response || []).map(normalizeLookupValue)
}

export const createValue = async (
  body: CreateValueBody,
): Promise<LookupValue> => {
  const response = await ky
    .post("v1/lookup-values", { json: body })
    .json<LookupValue>()

  return normalizeLookupValue(response)
}

export const updateValue = async (
  id: number,
  body: UpdateValueBody,
): Promise<LookupValue> => {
  const response = await ky
    .patch(`v1/lookup-values/${id}`, { json: body })
    .json<LookupValue>()

  return normalizeLookupValue(response)
}

export const deleteValue = async (id: number): Promise<void> => {
  await ky.delete(`v1/lookup-values/${id}`)
}
