export interface TemplateVariables {
  weekdayLabel: string;
  formattedStart: string;
  formattedEnd: string;
  keywords: string;
  referenceQuestions: string[];
}

export type ValidationResult =
  | { ok: true }
  | { ok: false; error: string };
