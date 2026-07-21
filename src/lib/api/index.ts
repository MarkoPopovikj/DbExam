import * as auth from "./modules/auth"
import * as users from "./modules/user"
import * as lookupDictionaries from './modules/lookupDictionary'
import * as lookupValues from "./modules/lookupValue"
import * as jobTypes from "./modules/jobType"
import * as jobSteps from "./modules/jobStep"
import * as jobAttributes from "./modules/jobAttribute"
import * as jobs from "./modules/job"
import * as jobDocuments from "./modules/jobDocument"
import * as jobValues from "./modules/jobValue"

export const api = {
  auth,
  users,
  lookupDictionaries,
  lookupValues,
  jobTypes,
  jobSteps,
  jobAttributes,
  jobs,
  jobDocuments,
  jobValues,
}
