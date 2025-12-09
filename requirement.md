# 📝 **we-need-to-talk Automation Assistant — Requirements v0.1**

## 1. Project Background

Pantry Talk is a personal online practice activity for improving English listening and speaking. Every session currently requires two manual steps:

1. Post a Pantry Talk announcement (topic, keywords, reference questions, etc.) in a specific WeChat group.
2. Create a matching event in Apple Calendar (same time and content, with reminders).

The flow is repetitive, frequent, and mechanical, making it a strong candidate for a standalone automation tool to improve efficiency and consistency. The tool may later expand to AI-generated content and cross-platform triggers.

## 2. Product Goal (MVP)

**On macOS, complete all steps with one action:**

1. Enter activity variables (keywords, reference questions, date, time).
2. Preview the full group message in real time.
3. After confirmation, automatically:
  * Send the final content to the specified WeChat group.
  * Create an Apple Calendar event synced to iCloud (with reminders).

Provide clear failure feedback along the way.

## 3. Usage Scenarios & Entry Points

### 3.1 User Environment

* Platform: **macOS (multiple devices)**
* WeChat: **personal desktop version**
* Calendar: **Apple Calendar (iCloud sync)**

### 3.2 Entry Point

User preferences:

* Launch via **Spotlight / Raycast** or another lightweight method.
* No Terminal, no commands.

The tool should open an edit form after launch.

## 4. Core Functional Requirements (MVP)

### 4.1 Form Inputs

A simple form appears on launch, including:

| Field               | Type        | Default | Notes                                     |
| ------------------- | ----------- | ------- | ----------------------------------------- |
| Date                | Date picker | Today   | Editable                                  |
| Start Time          | Time picker | 8:30 PM | Editable                                  |
| End Time            | Time picker | 9:30 PM | Editable                                  |
| Keywords            | Single line | Empty   | Example: culture talk, financial literacy  |
| Reference Questions | Multi-line  | Empty   | One question per line, no blank lines      |

### 4.2 Real-Time Group Message Preview (Markdown-like split view)

* After input, the right side shows the rendered full group message in real time.
* Users visually confirm correctness.
* The preview is the exact text to be sent (the version without `@Mention all` is used for calendar notes).

Example preview structure:

```
Topic for Monday, 8:30pm to 9:30pm

Keywords: culture, identity

Reference questions:
What was your most memorable cultural exchange?
Have you experienced culture shock?
@Mention all
```

### 4.3 Single Confirm Action (avoid accidental actions)

* Pressing Enter ⛔ **must not submit**
* A button (e.g., "Confirm") triggers final confirmation
* On click:
  1. Send the group message to the designated WeChat group.
  2. Create the calendar event.

### 4.4 Send Message to WeChat Group

* Group ID/label: configurable, with a default name.
* The tool must:
  * Open WeChat automatically.
  * Navigate to the target group.
  * Paste the full text.
  * Send the message.
* Must avoid sending to the wrong group (add stronger protections later).

### 4.5 Create Apple Calendar Event

Event format:

* Title: `Pantry Talk`
* Notes: group message text (with `@Mention all` removed)
* Start Time: user input
* End Time: user input
* Location: empty
* Alerts:
  * 1 hour before
  * 10 minutes before

Creation requirements:

* Events must behave like manually created Apple Calendar events so they sync properly to all devices via iCloud.

## 5. Failure Handling

During the action chain (send → create event), the tool must clearly tell the user after any failure:

1. **Which action failed**
2. **Which actions already succeeded**
3. **Which actions remain**

Sample feedback:

> ❌ Failed to send message  
> ✔ Calendar event not yet created  
> Please check whether WeChat is open, then retry.

No long-term logging is required; just give clear messages in the moment.

## 6. Non-Functional Requirements

### 6.1 Easy to Migrate

* Runs quickly on different Macs.
* Minimal install steps (clone + simple command).
* Config files and secrets stay out of Git (managed via `.gitignore`).

### 6.2 Usability

* Simple, clear edit UI.
* Preview updates in real time.
* One confirmation triggers the actions.

### 6.3 Security / Privacy

* GitHub repo must not contain:
  * iCloud addresses
  * Passwords/tokens
  * Personal group info
* Local config is filled in by the user.
* Group identifier is chosen on first run and stored locally.

## 7. Deferred but Planned Capabilities

### 7.1 Multiple Templates (future)

* Only one fixed template now.
* May support multiple topic templates later.
* Template system should leave room for extension (not implemented in MVP).

### 7.2 AI-Generated Content (later phase)

Potential additions:

1. AI-generated keywords/reference questions.
2. AI-generated full draft of the group message.
3. User always previews and confirms the draft.

Not building AI now; only leave structural hooks.

### 7.3 iPhone Triggers (long-term)

* Might trigger via iOS Shortcuts in the future.
* Will not use web forms.
* For now, just keep the project structure easy to abstract or trigger remotely.

## 8. Out of Scope for MVP

To avoid scope creep, MVP explicitly does not include:

* Recurring or multi-day calendar events
* Broadcasting to multiple WeChat groups at once
* Complex or highly polished GUI layout
* Persistent error logs
* Web service deployment
* Automatic topic generation (AI)
* Native iPhone UI
* Template multi-version switching

## 9. Ideal MVP Flow (simplified)

1. User launches via Spotlight / Raycast.
2. Tool window opens.
3. User fills in:
  * keywords
  * reference questions
  * date/time (if needed)
4. User watches the live preview on the right.
5. User clicks "Confirm."
6. Tool executes:
  * Send via WeChat
  * Create Apple Calendar event
7. On success, show success prompt.
8. On failure, show action status (done/not done).

## 10. Version Roadmap (possible)

### v0.1 (MVP, this document)

* Form input + live preview
* Auto-send message (desktop automation)
* Auto-create calendar event (AppleScript or equivalent)
* Pop-up feedback
* Local config file

### v0.2

* Better-looking UI
* Improved error handling and rollback
* Multi-line keywords support

### v0.3

* AI-generated keywords and reference questions
* Modular group message templates

### v0.4

* iPhone Shortcuts trigger support
* Multiple templates and groups
