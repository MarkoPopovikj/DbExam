import { TimeoutError, isHTTPError } from "ky"

/**
 * The text to show for a failed request. The API's own message is written for
 * people, so it is shown as is. Without one, the fallback describes the action.
 */
export function getRequestErrorMessage(error: unknown, fallback: string): string {
  if (isHTTPError(error)) return error.message || fallback
  if (error instanceof TimeoutError) return "Серверот не одговори навреме. Обидете се повторно."
  if (error instanceof TypeError) return "Нема врска со серверот. Проверете дали API-то работи."
  return fallback
}
