# Next Stage Plan (post-minimum form)

Context: A basic Raycast form/preview lives in `src/wntk.tsx`. The next stage wires automation, adapters, validation, and user feedback to complete the MVP.

## Goals
- Trigger the full action chain from the Confirm button: build message → send to WeChat → create Apple Calendar event.
- Provide clear per-step success/failure feedback and safe defaults (avoid accidental sends).
- Keep config local (group name, calendar) and easy to set up.
- Add light tests/dev tooling for template and time handling.

## Workstreams & Deliverables
- ~~**Action orchestration (TS)**~~
  - Create an orchestrator function (e.g., `executeAutomation`) that takes validated form data, builds template variables, and calls WeChat then Calendar sequentially.
  - Return a structured result per action (e.g., `{ wechat: { ok, error? }, calendar: { ok, error? } }`) so the UI can display granular toasts/HUD.
  - Wire the Confirm button in `src/wntk.tsx` to call the orchestrator; keep Enter key from auto-submitting.

- ~~**Template/rendering & validation**~~
  - Extract builders: `buildWeChatMessage(vars)` and `buildCalendarNotes(message)` (strip `@Mention all`).
  - Normalize inputs: trim, split reference questions by newline, split keywords by comma, reject empty lines.
  - Validation utilities (small pure helpers):
    - `ensureEndAfterStart(start: Date, end: Date): Result`.
    - `requireContent(keywords: string[], questions: string[]): Result`.
    - `coerceDateTime(date: Date, time: Date): Date` (combine picked date/time if UI separates).
    - `cleanQuestions(text: string): string[]` and `cleanKeywords(text: string): string[]` (trim, dedupe empty).
    - `buildPreview(state): string` that reuses template builders.
  - Validation rules: end time after start; require at least one of keywords/questions; ensure date/time combine into start/end Date objects.
  - Ensure preview uses the same builders to avoid divergence from the sent text.

- ~~**AppleScript adapters**~~
  - Add `scripts/send-wechat.applescript`: foreground WeChat, search group, open chat, paste, send; include short delays and a basic confirmation the chat opened (e.g., check menu title or fallback delay).
  - Add `scripts/create-calendar.applescript`: select calendar, create event with title `Pantry Talk`, notes, start/end, and two alerts (-3600s, -600s).
  - TS wrappers (e.g., `src/adapters/wechat.ts`, `src/adapters/calendar.ts`) using `runAppleScript`; escape text safely; optionally support a `DRY_RUN`/`DEV_MODE` env or flag to log AppleScript instead of running.

- ~~**Config management**~~
  - Prefer Raycast preferences (`wechatGroup`, `calendarName`, optional `dryRun`) with a loader/validator to surface friendly errors if missing.
  - Keep env override optional for local development if needed.

- ~~**Error handling & UX**~~
  - Toast/HUD matrix: WeChat fail (calendar skipped), WeChat success + Calendar fail, both success.
  - Include retry hints (e.g., “Check WeChat is unlocked/in foreground” or “Calendar name missing”).
  - Keep the existing “Copy Preview” action; consider adding a “Copy Calendar Notes” action that omits `@Mention all`.

- **Testing/QA**
  - Unit tests for template builder, note builder, and time validation utilities.
  - Optional: mock/dry-run mode for adapters to avoid sending during development; log the scripts/params.
  - Manual smoke checklist: send to a dummy WeChat group; verify calendar event syncs with two alerts.

- **Packaging & docs**
  - Ensure `raycast.json` metadata is complete (command name, icon, description).
  - Update README with setup: install deps, set Raycast preferences (group/calendar, optional dry-run), run in Raycast.
  - Note macOS permissions needed (Accessibility/Automation for WeChat + Calendar).

## Suggested Implementation Order
~~1) Template/rendering + validation utilities.~~  
~~2) Config loader and sample file.~~  
~~3) Orchestrator + UI wiring (Confirm button → orchestration).~~  
~~4) AppleScript adapters + TS wrappers; add dry-run flag.~~  
~~5) Error-handling toasts/HUD and UX polish.~~ 
6) Tests + README/metadata updates.

## Definition of Done for this stage
- Confirm action executes both automations in sequence with clear per-step status.  
- Messages sent to the configured WeChat group; calendar event created with two alerts and matching notes (no `@Mention all`).  
- Form validation prevents bad input; preview matches the actual message.  
- Local config required but not committed; README describes setup and permissions.  
- Basic unit tests pass; manual smoke checklist documented.  
