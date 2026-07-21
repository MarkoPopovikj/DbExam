import ky from "../clients/ky"
import type { JobDocument, DocumentType } from "../types/JobDocument"

export type CreateJobDocumentBody = {
  document_type?: DocumentType | null
}

export const getJobDocumentById = async (id: number): Promise<JobDocument> => {
  return await ky.get(`v1/job-documents/${id}`).json<JobDocument>()
}

export const createJobDocument = async (
  body: CreateJobDocumentBody,
  file: File
): Promise<JobDocument> => {
  const formData = new FormData()
  formData.append("file", file)
  if (body.document_type) formData.append("document_type", body.document_type)

  return await ky.post("v1/job-documents", { body: formData }).json<JobDocument>()
}

export const deleteJobDocument = async (id: number): Promise<void> => {
  await ky.delete(`v1/job-documents/${id}`)
}
