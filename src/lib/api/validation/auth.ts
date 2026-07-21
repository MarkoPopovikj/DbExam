import { z } from "zod"

export const registerFormSchema = z
  .object({
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(30, "Username cannot exceed 30 characters")
      .regex(
        /^[a-zA-Z0-9_]+$/,
        "Only letters, numbers, and underscores allowed",
      ),
    email: z.string().email("Invalid email format"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[a-zA-Z]/, "Password must include at least one letter")
      .regex(/\d/, "Password must include at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  })

export type RegisterFormData = z.infer<typeof registerFormSchema>

export type RegisterPayload = {
  username: string
  email: string
  password: string
  display_name: string
  bio: string
}

export const toRegisterPayload = (data: RegisterFormData): RegisterPayload => ({
  username: data.username,
  email: data.email,
  password: data.password,
  display_name: data.username,
  bio: "",
})
