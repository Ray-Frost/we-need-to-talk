import { Action, ActionPanel, Form, Toast, showToast } from "@raycast/api";
import { useMemo, useState } from "react";
import { cleanKeywords, cleanQuestions } from "./core/cleaners";
import { buildTemplateVariables } from "./core/message-builder";
import { buildCalendarNotes, buildWeChatMessage } from "./core/template";
import { ensureEndAfterStart, requireContent } from "./core/validation";
import { getPreferencesOrError } from "./config/preferences";
import { executeAutomation } from "./actions/executeAutomation";

const buildTime = (hours: number, minutes: number) => {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
};

const Command = () => {
  const [startTime, setStartTime] = useState<Date>(buildTime(20, 30));
  const [endTime, setEndTime] = useState<Date>(buildTime(21, 30));
  const [keywords, setKeywords] = useState("");
  const [referenceQuestions, setReferenceQuestions] = useState("");

  const keywordList = useMemo(() => cleanKeywords(keywords), [keywords]);
  const questionList = useMemo(() => cleanQuestions(referenceQuestions), [referenceQuestions]);

  const endValidation = useMemo(() => ensureEndAfterStart(startTime, endTime), [startTime, endTime]);

  const preview = useMemo(() => {
    const vars = buildTemplateVariables({
      startTime,
      endTime,
      keywords: keywordList,
      referenceQuestions: questionList,
    });
    return buildWeChatMessage(vars);
  }, [startTime, endTime, keywordList, questionList]);

  const calendarNotes = useMemo(() => buildCalendarNotes(preview), [preview]);

  const handleStartTimeChange = (newDate: Date | null) => {
    if (newDate) {
      setStartTime(newDate);
      const period = 60 * 60 * 1_000;
      setEndTime(new Date(newDate.getTime() + period));
    }
  };

  const handleSubmit = async () => {
    if (!endValidation.ok) {
      await showToast({
        style: Toast.Style.Failure,
        title: "End time must be after start time",
        message: "Adjust the times to continue.",
      });
      return;
    }

    const contentValidation = requireContent(keywordList, questionList);
    if (!contentValidation.ok) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Add keywords or questions",
        message: "Provide at least one keyword or reference question.",
      });
      return;
    }

    const prefsResult = getPreferencesOrError();
    if (!prefsResult.ok) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Missing config",
        message: prefsResult.error,
      });
      return;
    }

    const toast = await showToast({
      style: Toast.Style.Animated,
      title: prefsResult.prefs.dryRun ? "Dry run: no AppleScript will execute" : "Sending message...",
      message: prefsResult.prefs.dryRun ? undefined : "WeChat → Calendar",
    });

    const result = await executeAutomation({
      startTime,
      endTime,
      keywords: keywordList,
      referenceQuestions: questionList,
      preferences: prefsResult.prefs,
    });

    if (result.wechat.status === "failed") {
      toast.style = Toast.Style.Failure;
      toast.title = "WeChat send failed";
      toast.message = `${result.wechat.error ?? "Unknown error"}. Calendar not created.`;
      return;
    }

    if (result.calendar.status === "failed") {
      toast.style = Toast.Style.Failure;
      toast.title = "Calendar creation failed";
      toast.message = `WeChat sent. ${result.calendar.error ?? "Unknown error"}`;
      return;
    }

    toast.style = Toast.Style.Success;
    toast.title =
      result.dryRun || result.wechat.dryRun || result.calendar.dryRun
        ? "Dry run complete"
        : "Sent & Event Created";
    toast.message = result.dryRun ? "No AppleScript executed" : "WeChat and Calendar succeeded";
  };

  return (
    <Form
      navigationTitle="We Need to Talk"
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Confirm" onSubmit={handleSubmit} />
          <Action.CopyToClipboard title="Copy Preview" content={preview} />
          <Action.CopyToClipboard title="Copy Calendar Notes" content={calendarNotes} />
        </ActionPanel>
      }
    >
      <Form.DatePicker
        id="startTime"
        title="Start Time"
        type={Form.DatePicker.Type.DateTime}
        value={startTime}
        onChange={handleStartTimeChange}
      />
      <Form.DatePicker
        id="endTime"
        title="End Time"
        type={Form.DatePicker.Type.DateTime}
        value={endTime}
        onChange={(newDate) => newDate && setEndTime(newDate)}
        error={!endValidation.ok ? "End time must be later than start time" : undefined}
      />
      <Form.TextField
        id="keywords"
        title="Keywords"
        autoFocus
        placeholder="Not included in the message if left blank"
        value={keywords}
        onChange={setKeywords}
      />
      <Form.TextArea
        id="referenceQuestions"
        title="Reference Questions"
        placeholder={"One question per line\nNo blank lines"}
        value={referenceQuestions}
        onChange={setReferenceQuestions}
      />
      <Form.Description title="Live Preview" text={preview} />
    </Form>
  );
};

export default Command;
