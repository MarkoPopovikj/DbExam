import { z } from "zod"

export const updateUser = z.object({
  first_name: z.string().min(1, "First name is required").optional(),
  last_name: z.string().min(1, "Last name is required").optional(),
  email: z.string().email("Invalid email format").optional(),
})
export type UpdateUser = z.infer<typeof updateUser>
