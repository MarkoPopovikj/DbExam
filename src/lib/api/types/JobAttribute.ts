export type AttributeDataType = 'STRING' | 'NUMERIC' | 'BOOLEAN' | 'LOOKUP' | 'FILE'

export interface JobAttribute {
  id: number
  job_step_id: number
  lookup_dictionary_id: number | null
  attribute_data_type: AttributeDataType
  name: string
  is_required: boolean
  description: string | null
  sort_order: number
  created_on: string
  updated_on: string
}
