export type DocumentType = 'PDF' | 'IMG'

export interface JobDocument {
  id: number
  document_type: DocumentType | null
  file_url: string
  user_id: number
  created_on: string
}
