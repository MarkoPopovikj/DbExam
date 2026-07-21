import { z } from "zod"
import { SUPPORTED_LANGUAGES } from "../constants/languages"

/**
 * Creates a Zod object where every key from SUPPORTED_LANGUAGES
 * is required and must have at least 1 character.
 */
export const createI18nSchema = (
  requiredMessage = "This field is required",
) => {
  const shape = Object.keys(SUPPORTED_LANGUAGES).reduce(
    (acc, lang) => {
      acc[lang] = z
        .string()
        .min(1, `${requiredMessage} (${lang.toUpperCase()})`)
      return acc
    },
    {} as Record<string, z.ZodString>,
  )

  return z.object(shape)
}
