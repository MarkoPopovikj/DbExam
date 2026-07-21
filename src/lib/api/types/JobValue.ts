export interface JobValue {
  id: number
  job_id: number
  job_attribute_id: number
  value_string: string | null
  value_boolean: boolean | null
  value_numeric: number | null
  lookup_value_id: number | null
  file_value_id: number | null
  created_on: string
  updated_on: string
}
