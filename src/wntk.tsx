import { Action, ActionPanel, Form, Toast, showToast } from "@raycast/api";
import { useMemo, useState } from "react";

const buildTime = (hours: number, minutes: number) => {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
};

const splitAndTrimText = (text: string, separator: string) =>
  text
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);

const formatEnUsTime = (date: Date) =>
  new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

const Command = () => {
  const [startTime, setStartTime] = useState<Date>(buildTime(20, 30));
  const [endTime, setEndTime] = useState<Date>(buildTime(21, 30));
  const [keywords, setKeywords] = useState("");
  const [referenceQuestions, setReferenceQuestions] = useState("");

  const keywordList = useMemo(() => splitAndTrimText(keywords, ","), [keywords]);
  const questionList = useMemo(() => splitAndTrimText(referenceQuestions, "\n"), [referenceQuestions]);

  const isEndNotAfterStart = useMemo(() => startTime.getTime() >= endTime.getTime(), [startTime, endTime]);

  const preview = useMemo(() => {
    const sections = [`Pantry Talk ${formatEnUsTime(startTime)} - ${formatEnUsTime(endTime)}`];

    if (keywordList.length) {
      sections.push(`Keywords: ${keywordList.join(", ")}`);
    }

    if (questionList.length) {
      sections.push(
        `Reference Questions:\n${questionList.map((question, index) => `${index + 1}. ${question}`).join("\n")}`,
      );
    }

    sections.push("@Mention all");

    return sections.join("\n\n");
  }, [startTime, endTime, keywordList, questionList]);

  const handleStartTimeChange = (newDate: Date | null) => {
    if (newDate) {
      setStartTime(newDate);
      const period = 60 * 60 * 1_000;
      setEndTime(new Date(newDate.getTime() + period));
    }
  };

  const handleSubmit = async () => {
    if (isEndNotAfterStart) {
      await showToast({
        style: Toast.Style.Failure,
        title: "End time must be after start time",
        message: "Adjust the times to continue.",
      });
      return;
    }

    if (!keywordList.length && !questionList.length) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Add keywords or questions",
        message: "Provide at least one keyword or reference question.",
      });
      return;
    }

    await showToast({
      style: Toast.Style.Success,
      title: "Form captured",
      message: "Automation to send/create events will be wired next.",
    });
  };

  return (
    <Form
      navigationTitle="We Need to Talk"
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Confirm" onSubmit={handleSubmit} />
          <Action.CopyToClipboard title="Copy Preview" content={preview} />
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
        error={isEndNotAfterStart ? "End time must be later than start time" : undefined}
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
