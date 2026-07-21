# DbExam

Admin and operator web app for managing obligations. The UI language is
Macedonian; the code identifiers are English. This glossary pins the mapping so the
two never drift apart.

## Language

**Обврска**:
A single obligation/task owned by one user and belonging to one Вид.
_Code_: `Job` (`job`, `/v1/jobs`)
_Avoid_: Task, order

**Вид**:
The kind/category an Обврска belongs to (e.g. "Survey"). Defines which steps and
attributes the obligation has.
_Code_: `JobType` (`job_type`, `job_type_id`)
_Avoid_: Type, category, kind

**Корисник**:
A person with an account. Either an Администратор (`admin`) or an Оператор
(`worker`). On an Обврска, the Корисник is its owner/creator.
_Code_: `User` (`user`, `user_id`)
_Avoid_: Account, operator (as the general term), client

**Оператор**:
A non-admin Корисник — the `worker` role. Can see their own обврски.
_Code_: `Role = 'worker'`

**Администратор**:
A Корисник with the `admin` role. Can see every обврска across all корисници.
_Code_: `Role = 'admin'`

**Статус**:
The lifecycle state of an Обврска: На чекање (`PENDING`), Во тек (`IN_PROGRESS`),
Завршена (`COMPLETED`), Откажана (`CANCELLED`).
_Code_: `JobStatus` (`job_status`)

**Чекор**:
A named stage within a Вид that groups related Атрибути. An Обврска's attributes
are displayed grouped by Чекор.
_Code_: `JobStep` (`job_step`, `job_step_id`)
_Avoid_: Stage, phase

**Атрибут**:
A single field defined on a Вид (via a Чекор) — e.g. "Parcel number". Has a data
type (`STRING` / `NUMERIC` / `BOOLEAN` / `LOOKUP` / `FILE`) and may be required. It
defines the question, not the answer.
_Code_: `JobAttribute` (`job_attribute`, `job_attribute_id`)
_Avoid_: Field, property

**Вредност**:
The answer entered for one Атрибут on one Обврска. A given Атрибут may have no
Вредност yet (blank). It is a distinct entity with its own id (the value_id);
in the detail response it appears as `filled_value` (or `null` when blank).
_Code_: `JobValue` (`job_value`, `filled_value`)
_Avoid_: Answer (as a code term), input
