# 🧩 **we-need-to-talk Automation Assistant — Technical Design v0.1**

> Version: v0.1  
> Purpose: technical reference for phase one (MVP)

---

# 1. Architecture Overview

This macOS-local automation tool performs two automated steps:

1. Send a group message to a specified WeChat group.
2. Create an iCloud-synced event in Apple Calendar.

To ensure maintainability, portability, and extensibility, use a three-layer architecture:

```
[ UI Layer: Raycast Extension (TypeScript) ]
       |
       v
[ Core Logic Layer: TypeScript ]
       |
       v
[ Adapter Layer: AppleScript + TS calls ]
       |
       v
[ macOS system & WeChat client & Apple Calendar ]
```

Responsibilities:

* **UI layer**: show form, live preview, trigger actions, show results.
* **Core logic**: template rendering, data validation, action orchestration.
* **Adapter layer**: system-level control for WeChat/Calendar (AppleScript).

---

# 2. Tech Stack and Key Choices

## 2.1 UI Layer: Raycast Extension + TypeScript

**Reasons:**

* Trigger directly via Spotlight/Raycast → matches user habits.
* Built-in form/list/detail/toast components reduce UI work.
* TypeScript matches author’s skill set.
* No browser or dedicated web server required.
  - Easy to move: copy the Raycast extension folder and use it on any Mac.

---

## 2.2 Core Layer: pure TypeScript

**Responsibilities:**

* Template rendering (keywords/reference questions → final message).
* Date/time handling (start/end).
* Remove `@Mention all` to generate notes.
* Call the adapter layer for both actions.

---

## 2.3 Adapter Layer: AppleScript (invoked by TS)

**WeChat control:**

* AppleScript + System Events.
* Desktop control: activate window → search group → paste text → press Enter to send.

**Calendar control:**

* Use AppleScript Calendar dictionary to create events.
* Newly created events sync to iCloud automatically.

---

## 2.4 Execution

Call AppleScript from the Raycast extension:

```ts
import { runAppleScript } from "@raycast/utils";

await runAppleScript(`...AppleScript Code...`);
```

---

# 3. Modules and Directory Structure

Suggested layout:

```
pantry-talk-automation/
│
├── extension/                    # Raycast extension
│   ├── package.json
│   ├── src/
│   │   ├── index.tsx             # main entry (form + preview)
│   │   ├── preview.tsx           # preview component
│   │   ├── actions.ts            # actions executed on submit
│   │   ├── adapters/
│   │   │   ├── wechat.ts         # calls WeChat AppleScript
│   │   │   └── calendar.ts       # calls Calendar AppleScript
│   │   ├── core/
│   │   │   ├── template.ts       # text template
│   │   │   ├── message-builder.ts# build final message
│   │   │   └── types.ts          # type declarations
│   │   ├── utils/
│   │   │   └── time.ts           # time formatting helpers
│   │   └── config/
│   │       └── preferences.ts    # Raycast preferences loader (group name, calendar name)
│   └── raycast.json              # Raycast config
│
└── scripts/
    ├── send-wechat.applescript
    └── create-calendar.applescript
```

---

# 4. Data Structures and Types

Reference TypeScript definitions:

```ts
export interface UserInput {
  date: Date;                   // activity date
  startTime: string;            // '20:30'
  endTime: string;              // '21:30'
  keywords: string;             // single line
  referenceQuestions: string[]; // split by lines
}

export interface TemplateVariables {
  weekdayLabel: string;
  formattedStart: string;        // '8:30pm'
  formattedEnd: string;          // '9:30pm'
  keywords: string;
  referenceQuestions: string[];
}

export interface CalendarEventParams {
  title: string;                 // fixed 'Pantry Talk'
  startDate: Date;
  endDate: Date;
  notes: string;                 // group message without `@Mention all`
}
```

---

# 5. Template System Design

Simple, extensible template:

```ts
export function buildWeChatMessage(vars: TemplateVariables) {
  return `
Topic for ${vars.weekdayLabel}, ${vars.formattedStart} to ${vars.formattedEnd}

Keywords: ${vars.keywords}

Reference questions:
${vars.referenceQuestions.join("\n")}

@Mention all
  `.trim();
}
```

Generate Calendar notes:

```ts
export function buildCalendarNotes(wechatMessage: string) {
  return wechatMessage.replace("@Mention all", "").trim();
}
```

---

# 6. WeChat Sending Design (AppleScript)

## 6.1 Send Flow (logic)

1. Launch or foreground WeChat.
2. Open search (CMD + F).
3. Type group name.
4. Enter to open group window.
5. Paste text (CMD + V).
6. Enter to send.

## 6.2 AppleScript example (simplified)

```applescript
tell application "WeChat" to activate

tell application "System Events"
    keystroke "f" using {command down}
    delay 0.2
    keystroke groupName
    delay 0.3
    key code 36
    delay 0.2
    keystroke messageText
    delay 0.1
    key code 36
end tell
```

## 6.3 TS invocation

```ts
import { runAppleScript } from "@raycast/utils";

export async function sendToWeChat(group: string, message: string) {
  const script = `
    set groupName to "${group}"
    set messageText to "${escape(message)}"

    -- AppleScript content omitted...
  `;
  await runAppleScript(script);
}
```

---

# 7. Calendar Event Creation (AppleScript)

## 7.1 Creation Flow

1. Open Calendar app (no need to foreground).
2. Select calendar (read from config).
3. Build AppleScript `date` objects.
4. Create event.
5. Create two alarms:

   * 1 hour before
   * 10 minutes before

## 7.2 AppleScript example (simplified)

```applescript
tell application "Calendar"
    tell calendar "Work"
        set startDate to date "Monday, November 25, 2025 at 8:30 PM"
        set endDate to date "Monday, November 25, 2025 at 9:30 PM"

        set newEvent to make new event with properties {summary:"Pantry Talk", start date:startDate, end date:endDate, description:notesText}

        make new display alarm at end of alarms of newEvent with properties {trigger interval:-3600}
        make new display alarm at end of alarms of newEvent with properties {trigger interval:-600}
    end tell
end tell
```

---

# 8. Business Flow (action sequence)

### Step 1: Collect user input

Raycast Form → `UserInput`

### Step 2: Build template variables

→ `TemplateVariables`

### Step 3: Generate group message + notes

→ `wechatMessageText`  
→ `calendarNotes`

### Step 4: Execute two actions (in order)

1. `sendToWeChat(group, wechatMessageText)`
2. `createCalendarEvent(params)`

### Step 5: Show result

Based on both results:

* All success → showHUD("Done")
* WeChat succeeds; calendar fails
* WeChat fails; calendar not executed
* Both fail

Raycast supports:

```
showToast({ style: Failure, title: "Calendar error", message: "..." })
```

---

# 9. Raycast UI Sketch

## Form draft

```
+-----------------------------------------------------+
| Keywords: [ input field ]                           |
|                                                     |
| Reference Questions:                                |
| [ multi-line input ]                                |
|                                                     |
| Date:    [today]                                    |
| Start:   [20:30]                                    |
| End:     [21:30]                                    |
|                                                     |
| Actions:  [ Confirm ]                               |
+-----------------------------------------------------+
| Right: Preview (live)                               |
| Topic for Monday, 8:30pm to 9:30pm                  |
| ...                                                 |
+-----------------------------------------------------+
```

---

# 10. Error Handling Design

* Each action must catch exceptions individually.
* Return results with explicit status objects.

```ts
type ActionResult = { ok: true } | { ok: false; error: string };
```

Combined result:

```ts
return {
  wechat,
  calendar,
};
```

UI handling:

* If wechat.ok && calendar.ok → HUD "Sent & Created 🎉"
* If wechat fails → "WeChat send failed: reason..."
* If calendar fails → "Calendar event creation failed: reason..."

---

# 11. Configuration Management

Preferences are stored in Raycast (declared in `package.json`) and loaded via `src/config/preferences.ts`:

* `wechatGroup` (text)
* `calendarName` (text)
* `dryRun` (checkbox, optional for development)

Values live inside Raycast preferences, not in the repo. If needed for development, an env override can be added later, but the default path is Raycast preferences.

---

# 12. Extensibility (future)

### 12.1 AI content generation interface (future)

Location:

```
core/ai.ts
```

Placeholder:

```ts
export async function generateContent(seed: string): Promise<{
  keywords: string;
  referenceQuestions: string[];
}> {
  // ...
}
```

### 12.2 Multiple templates

Structure:

```
core/templates/
  pantry-talk.ts
  casual.ts
  advanced.ts
```

### 12.3 iPhone Shortcuts trigger (long term)

Run a local server on Mac:

```
npm run local-server
POST /create-event-and-send-message
```

Shortcuts calls it via HTTP.

---

# 13. Security Notes

* Never hardcode iCloud accounts.
* Never hardcode passwords/tokens.
* Group and calendar names stay in local config.
* AppleScript does not leak personal data.
* Code is safe to publish on GitHub.

---

# 14. Suggested Development Phases

## Phase 1 (0.1)

* Finish TS templates.
* Make AppleScript runnable standalone.
* Build Raycast form + preview.
* Integrate all three.

## Phase 2 (0.2)

* Simplify UI.
* Better error messaging.
* Better formatting of reference questions.

## Phase 3 (0.3)

* Abstract template system.
* Support multiple templates.

## Phase 4 (0.4)

* Add AI draft generation.
