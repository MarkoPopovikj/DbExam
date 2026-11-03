// Barrel for the DbExamAPI layer, as in Eozs. Import `{ api }` and reach any
// endpoint as `api.<resource>.<fn>()`. Modules live in ./modules, one per controller.

import * as auth from "@/lib/api/modules/auth"

export const api = {
  auth,
}

export { API_BASE_URL } from "@/lib/api/clients/ky"
export { getRequestErrorMessage } from "@/lib/api/errors"
