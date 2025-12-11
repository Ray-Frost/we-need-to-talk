import { formatEnUsTime, getWeekdayLabel } from "./time";
import { TemplateVariables } from "./types";

interface TemplateVariableInput {
  startTime: Date;
  endTime: Date;
  keywords: string[];
  referenceQuestions: string[];
}

export const buildTemplateVariables = ({
  startTime,
  endTime,
  keywords,
  referenceQuestions,
}: TemplateVariableInput): TemplateVariables => ({
  weekdayLabel: getWeekdayLabel(startTime),
  formattedStart: formatEnUsTime(startTime),
  formattedEnd: formatEnUsTime(endTime),
  keywords: keywords.join(", "),
  referenceQuestions,
});
