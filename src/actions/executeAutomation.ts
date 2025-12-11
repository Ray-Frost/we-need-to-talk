import { buildTemplateVariables } from "../core/message-builder";
import { buildCalendarNotes, buildWeChatMessage } from "../core/template";
import { createCalendarEvent } from "../adapters/calendar";
import { sendToWeChat } from "../adapters/wechat";
import { Preferences } from "../config/preferences";

export interface AutomationInput {
  startTime: Date;
  endTime: Date;
  keywords: string[];
  referenceQuestions: string[];
  preferences: Preferences;
}

export type ActionOutcome =
  | { status: "ok"; dryRun?: boolean }
  | { status: "failed"; error: string }
  | { status: "skipped" };

export interface AutomationResult {
  wechat: ActionOutcome;
  calendar: ActionOutcome;
  dryRun: boolean;
  wechatMessage: string;
  calendarNotes: string;
}

export const executeAutomation = async ({
  startTime,
  endTime,
  keywords,
  referenceQuestions,
  preferences,
}: AutomationInput): Promise<AutomationResult> => {
  const vars = buildTemplateVariables({
    startTime,
    endTime,
    keywords,
    referenceQuestions,
  });

  const wechatMessage = buildWeChatMessage(vars);
  const calendarNotes = buildCalendarNotes(wechatMessage);

  const wechatResult = await sendToWeChat({
    groupName: preferences.wechatGroup,
    message: wechatMessage,
    dryRun: preferences.dryRun,
  });

  let calendar: ActionOutcome = { status: "skipped" };

  if (wechatResult.status === "ok") {
    const calResult = await createCalendarEvent({
      calendarName: preferences.calendarName,
      title: "Pantry Talk",
      notes: calendarNotes,
      start: startTime,
      end: endTime,
      dryRun: preferences.dryRun,
    });

    calendar =
      calResult.status === "ok"
        ? { status: "ok", dryRun: calResult.dryRun }
        : { status: "failed", error: calResult.error ?? "Unknown calendar error" };
  } else if (wechatResult.status === "failed") {
    calendar = { status: "skipped" };
  }

  const wechat: ActionOutcome =
    wechatResult.status === "ok"
      ? { status: "ok", dryRun: wechatResult.dryRun }
      : { status: "failed", error: wechatResult.error ?? "Unknown WeChat error" };

  return {
    wechat,
    calendar,
    dryRun: preferences.dryRun,
    wechatMessage,
    calendarNotes,
  };
};
