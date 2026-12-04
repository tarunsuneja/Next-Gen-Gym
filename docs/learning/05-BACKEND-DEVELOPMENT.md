# Backend Development

GymDesk has two backend surfaces:

1. **Supabase Postgres** handles authentication-linked data, row-level security, read RPCs, and all business writes through `gym_action`.
2. **Cloudflare Pages Functions** handle WhatsApp work that needs server-only secrets and inbound webhooks.

There is no separate Node/Express API server. The browser calls Postgres RPCs through Supabase's HTTP API.

## The write contract: `gym_action`

Every business mutation uses the same signature:

```sql
gym_action(action_type text, payload jsonb, request_id uuid) returns void
```

The browser calls it through `src/api.ts`:

```ts
const requestId = a.requestId || id();
const command = await prepareMemberPhoto(a, previous);
return commitAndRefresh(
  requestId,
  async () => {
    const { error } = await supabase!.rpc("gym_action", {
      action_type: command.type,
      payload: command.payload,
      request_id: requestId,
    });
    if (error) throw error;
  },
  async () => {
    if (!previous || !supportsScopedReads(previous)) return liveLoad();
    return liveRefresh(previous, affectedSections(a));
  },
);
```

The function returns `void`; the client refreshes affected sections after success. This is a deliberate command/query split: the command commits a change, the query gets the new read model.

### Why one RPC instead of many endpoints?

- One place to enforce authentication, role, gym, and idempotency.
- One transaction for related writes, such as a membership plus its initial payment.
- One audit path.
- The browser cannot bypass a business rule by calling a different endpoint.
- The API surface is easier to test with a disposable Postgres database.

The tradeoff is a large PL/pgSQL function. It must be read carefully and changed incrementally. Later migrations replace the function definition, and some later migrations patch the definition dynamically to preserve behavior while adding settings fields. Always find the **latest effective definition**, not just the first `gym_action` in `001_gymdesk.sql`.

## Command catalogue

The TypeScript contract is in `src/data/commands.ts`. The SQL branches are in `gym_action`.

| Action type              | Purpose                                                      | Typical payload                                             |
| ------------------------ | ------------------------------------------------------------ | ----------------------------------------------------------- |
| `member`                 | Create or update a member; optionally enroll in a plan       | `Member` fields, `sharedPhone`, `enrollment`                |
| `memberDelete`           | Delete a member with no payment history                      | `id`, optional reason                                       |
| `membership`             | Create a membership and optionally its full payment          | `PurchaseInput`                                             |
| `membershipEdit`         | Correct a membership period, plan, or fee with a reason      | `id`, `reason`, plan and dates                              |
| `membershipExpire`       | End access on a chosen day with a reason                     | `id`, `reason`, `endDate`                                   |
| `payment`                | Record a payment for the full pending balance                | `membershipId`, amount, method, reference, date, request ID |
| `void`                   | Cancel a payment with a reason; UI label is “Cancel payment” | `id`, `reason`                                              |
| `attendance`             | Check in a member                                            | `memberId`, optional override                               |
| `checkout`               | Check out today's visit                                      | attendance `id`                                             |
| `attendanceRemove`       | Remove a visit with a reason                                 | `id`, `reason`                                              |
| `reminder`               | Create or update a reminder/contact log                      | member, kind, note, next date                               |
| `settings`               | Update gym name, phone, address, payment QR, WhatsApp text   | `settings` payload                                          |
| `plan`                   | Create or update a plan                                      | `id?`, name, months, price                                  |
| `planDelete`             | Delete a plan                                                | `id`                                                        |
| `staffAdd`               | Link an existing Auth user to the gym                        | email, role                                                 |
| `staffUpdate`            | Change a staff role or enabled flag                          | `id`, role, enabled                                         |
| `staffRemove`            | Remove staff access                                          | `id`                                                        |
| `whatsappConfig`         | Save WhatsApp sender configuration                           | phone number ID, WABA ID, limits                            |
| `whatsappTemplate`       | Create or update a message template                          | template fields                                             |
| `whatsappTemplateDelete` | Delete a template if unused                                  | `id`                                                        |
| `reminderRule`           | Create or update an automation rule                          | name, offset, template, audience                            |
| `reminderRuleDelete`     | Delete an automation rule                                    | `id`                                                        |
| `whatsappSeed`           | Seed default templates and rules                             | empty object                                                |
| `freeze`                 | Freeze a membership for a date range                         | `id`, reason, start, end                                    |
| `resume`                 | Resume a freeze                                              | `id`, reason                                                |
| `cancel`                 | Cancel a membership                                          | `id`, reason                                                |
| `dueDate`                | Change the payment due date                                  | `id`, due date                                              |
| `export`                 | Record an export audit event                                 | kind                                                        |

The action names are part of the API. Do not rename them in isolation. A coordinated change needs a migration, the TypeScript union, invalidation map, tests, and any UI callers.

## Step-by-step command flow

### 1. The UI builds a typed action

`src/data/commands.ts` defines payloads as TypeScript types. Components call `mutate` from `useWorkspace` with an `Action`.

Example shape for a payment:

```ts
{
  type: "payment",
  payload: {
    membershipId,
    amount,
    method,
    reference,
    paymentDate,
    requestId,
  },
}
```

### 2. `useWorkspace` serializes the write

`mutate`:

- refuses if another write is in progress,
- aborts superseded reads,
- checks the online state,
- calls `liveAction`,
- ignores a response from an old session or request,
- sets data, refreshes the timestamp, flashes success,
- handles `CommittedRefreshError` distinctly,
- clears the lock.

### 3. `liveAction` prepares and sends the command

`prepareMemberPhoto` uploads and rewrites photo payloads if needed. Then `supabase.rpc("gym_action", ...)` sends the command.

### 4. Postgres validates and commits

The function, in order:

1. Resolves `g = my_gym()` and `r = my_role()`.
2. Rejects if there is no active gym access.
3. Takes a **gym-wide row lock** with `select ... from gyms where id = g for update`.
4. Checks `action_requests` for the request ID.
5. Rejects if the ID was already used for a different actor, gym, action, or payload hash.
6. Enforces owner-only actions.
7. Validates the payload and business rules.
8. Performs the writes.
9. Writes an audit event with a compacted payload.
10. Records the request ID in `action_requests`.
11. Commits.

The gym-wide lock is intentional. It protects duplicate requests, overlapping membership periods, receipt allocation, and balance correctness. `PERFORMANCE.md` explicitly warns that replacing it requires equivalent constraints and real concurrency tests.

### 5. Idempotency

```sql
select * into old_request from action_requests where id = request_id;
if found then
  if old_request.gym_id <> g
     or old_request.actor <> auth.uid()
     or old_request.action <> action_type
     or coalesce(old_request.payload_hash, sha256(convert_to(old_request.payload::text, 'UTF8')))
        <> sha256(convert_to(payload::text, 'UTF8')) then
    raise exception 'Request ID was already used for another action.';
  end if;
  return;
end if;
```

A retry with the same ID and same payload returns without a second write. A reused ID with different content is rejected. This protects against double payments and duplicate attendance.

### 6. Audit

The function appends an audit event with the action, actor, and relevant before/after data. `compact_audit_payload` removes oversized or sensitive fields such as inline photos. The audit page reads bounded pages; it does not load the entire audit log into the initial workspace.

### 7. Refresh

`affectedSections(action)` maps the action to the read sections that changed. `liveRefresh` calls `get_gym_sections` and merges only those sections. If the workspace is still a compact dashboard projection, it falls back to a full load.

## Validation rules worth studying

The backend is where correctness lives. Examples from the current function:

| Domain             | Rule                                                                                                                                               |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Phone              | Normalize to digits; accept 10-15 digits; strip a leading 91 country code; reject all zeros; enforce uniqueness unless `sharedPhone` is confirmed. |
| Date of birth      | Cannot be in the future.                                                                                                                           |
| Height/weight      | Numeric ranges enforced (height 50-300 cm, weight 10-500 kg).                                                                                      |
| Photo              | Must be a bounded JPEG data URL or a private storage reference matching the gym's content-addressed path.                                          |
| Discount           | Fixed or percent; percent cannot exceed 100; amount must equal base minus discount.                                                                |
| Membership dates   | No overlap with another active membership for the same member.                                                                                     |
| Membership payment | A positive membership amount requires a matching full payment with a separate request ID.                                                          |
| Membership edit    | Paid price and plan cannot be silently changed; fee cannot fall below collected payments.                                                          |
| Freeze             | Dates must be inside the membership and not start in the past; extensions cannot overlap another membership.                                       |
| Payment            | Must equal the full pending balance; amount must be positive.                                                                                      |
| Cancellation       | Reason of at least five characters; cancelled records are excluded from balances.                                                                  |
| Staff              | At least one enabled owner must remain; cannot remove your own admin access.                                                                       |
| WhatsApp template  | Name format, supported variables, category, uniqueness, and rule references are checked.                                                           |

Read the actual SQL before changing a rule. Many rules exist because a real financial or lifecycle bug would otherwise be possible.

## Money and dates

- **Money is stored as integer paise.** `amount`, `price`, and payment values are integers. `₹1` is `100`. Do not introduce floating-point arithmetic for money.
- **Dates use India-local semantics.** The server uses `(now() at time zone 'Asia/Kolkata')::date` for “today”. Frontend date helpers in `src/shared/formatters.ts` and `src/domain.ts` follow India time.
- **Receipt numbers are allocated server-side.** Do not generate them in the browser.
- **Payment date vs recorded date:** `paid_at` is the business payment date; `recorded_at` is when the row was recorded. Do not conflate them.

## Read RPCs

| RPC                                   | Shape             | Notes                                                                                              |
| ------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------- |
| `get_gym_dashboard`                   | Compact workspace | Core rows, recent valid payments, today's visits plus latest visit, bounded payment/visit buckets. |
| `get_gym_data`                        | Full workspace    | Used when complete history is needed.                                                              |
| `get_gym_sections(p_sections text[])` | Partial workspace | Returns only requested sections; client validates and merges.                                      |
| `get_history_page(...)`               | Bounded page      | Audit/message history with keyset pagination.                                                      |
| `get_attendance_page(...)`            | Bounded page      | Attendance history with cursor.                                                                    |
| `get_payment_export_page(...)`        | Bounded page      | Receipt export pages with a revision token to reject mixed snapshots.                              |

The client must not treat partial data as complete. See `src/data/readModel.ts`.

## Cloudflare Functions: WhatsApp

The Functions live in `functions/api/whatsapp/`.

### `send.ts`

- Requires `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `WHATSAPP_TOKEN`.
- Authenticates the caller's bearer token.
- Requires an owner staff profile.
- Validates `memberId`, `templateName`, and a UUID request ID.
- Calls `wa_prepare` to load member, consent, template, and sender config.
- Rejects disabled sending, missing consent, and missing configuration.
- Renders the template body and calls `dispatchMessage`.
- Returns sent, queued/unknown, or failed status.

### `dispatch.ts`

Claims a dispatch key in `message_dispatches`, sends through Meta, and records the result in `message_logs`. Claims make duplicate sends unlikely, and unknown outcomes are not automatically retried forever.

### `webhook.ts`

Verifies Meta's signature (HMAC with the app secret), handles verification challenges, and records inbound/delivery events through RPCs.

### `cron.ts`

Requires `CRON_SECRET`, claims due reminders in bounded batches, and stops starting new work after a time budget. It does not run unbounded parallel sends.

### `transport.ts` and `lib.ts`

Small helpers for deadlines, JSON responses, environment checks, staff lookup, template rendering, and Meta calls. A transport timeout does not imply the external write was rejected; the dispatch state must be reconciled.

```mermaid
sequenceDiagram
  participant UI as Owner UI
  participant Fn as /api/whatsapp/send
  participant DB as Supabase RPC
  participant Meta as Meta Cloud API
  participant Log as message_logs

  UI->>Fn: POST memberId, templateName, requestId + bearer token
  Fn->>DB: auth user + staff profile + wa_prepare
  DB-->>Fn: member, consent, template, sender config
  Fn->>DB: claim message_dispatches
  Fn->>Meta: send template
  Meta-->>Fn: accepted or error
  Fn->>Log: record status
  Fn-->>UI: sent / unknown / failed
```

## Security rules for backend work

1. Never expose the service-role key to the browser.
2. Never trust a `gym_id` from the client; derive it server-side with `my_gym()`.
3. Never trust a role from the client; derive it with `my_role()`.
4. Keep destructive and financial actions owner-only unless the product explicitly changes the policy.
5. Keep reasons for destructive actions and require them where the schema/function does.
6. Validate before writing, and keep the write and its audit record in the same transaction.
7. Do not log tokens, full phone numbers, member notes, or photo data.
8. Treat WhatsApp webhooks as untrusted input until signature verification passes.
9. Test with a disposable database; do not experiment on real member records.

## Common backend change workflow

When adding a command:

1. Define the payload in `src/data/commands.ts`.
2. Add the SQL branch in a **new migration** that replaces `gym_action`.
3. Add role and validation checks.
4. Write the rows and audit event.
5. Add the action to `affectedSections` in `src/data/invalidation.ts`.
6. Add the UI caller.
7. Add database tests in `tests/database.mjs` or a focused suite.
8. Run `npm run test:db`, `npm run check:server`, `npm run typecheck`, and relevant browser tests.
9. Regenerate `src/data/database.generated.ts` if the schema changed.

Do not edit an already-applied migration in a shared environment. Add a new migration.

## Exercises

1. Read the latest `gym_action` definition and list every owner-only action.
2. Explain why the gym row lock exists and what could go wrong if it were removed.
3. Trace a membership purchase that includes a payment. Which two actions run, and why must their request IDs differ?
4. Add a validation rule to a disposable branch, such as a maximum note length, and write a database test for it.
5. Describe how `send.ts` prevents a reception user from sending WhatsApp messages.
6. Explain why a transport timeout in `transport.ts` is not proof that Meta rejected the message.

## Next step

Read [06-DATABASE-DESIGN.md](06-DATABASE-DESIGN.md) for the schema, RLS, indexes, and migration strategy.
