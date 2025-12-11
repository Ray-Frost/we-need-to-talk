import { runAppleScript } from "@raycast/utils";

const formatForAppleScriptDate = (date: Date) =>
  date.toLocaleString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

export interface CalendarResult {
  status: "ok" | "failed";
  error?: string;
  dryRun?: boolean;
}

export interface CalendarParams {
  calendarName: string;
  title: string;
  notes: string;
  start: Date;
  end: Date;
  dryRun?: boolean;
}

export const createCalendarEvent = async ({
  calendarName,
  title,
  notes,
  start,
  end,
  dryRun = false,
}: CalendarParams): Promise<CalendarResult> => {
  if (dryRun) {
    return { status: "ok", dryRun: true };
  }

  const startText = formatForAppleScriptDate(start);
  const endText = formatForAppleScriptDate(end);

  const script = `
on run {calendarName, titleText, notesText, startText, endText}
  tell application "Calendar"
    if not (exists calendar calendarName) then error "Calendar not found: " & calendarName
    set targetCal to calendar calendarName

    set startDate to date startText
    set endDate to date endText

    set newEvent to make new event at end of events of targetCal with properties {summary:titleText, start date:startDate, end date:endDate, description:notesText}

    make new display alarm at end of alarms of newEvent with properties {trigger interval:-3600}
    make new display alarm at end of alarms of newEvent with properties {trigger interval:-600}
  end tell
end run
`;

  try {
    await runAppleScript(script, [calendarName, title, notes, startText, endText]);
    return { status: "ok" };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unknown error";
    return { status: "failed", error: detail };
  }
};
