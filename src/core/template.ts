import { TemplateVariables } from "./types";

export const buildWeChatMessage = (vars: TemplateVariables) => {
  const sections = [
    `Topic for ${vars.weekdayLabel}, ${vars.formattedStart} to ${vars.formattedEnd}`,
  ];

  if (vars.keywords) {
    sections.push(`Keywords: ${vars.keywords}`);
  }

  if (vars.referenceQuestions.length) {
    sections.push(
      `Reference questions:\n${vars.referenceQuestions.join("\n")}`,
    );
  }

  sections.push("@Mention all");

  return sections.join("\n\n").trim();
};

export const buildCalendarNotes = (wechatMessage: string) =>
  wechatMessage.replace("@Mention all", "").trim();

export const buildPreview = buildWeChatMessage;
