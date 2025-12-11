import { ValidationResult } from "./types";

export const ensureEndAfterStart = (start: Date, end: Date): ValidationResult => {
  if (start.getTime() < end.getTime()) {
    return { ok: true };
  }

  return { ok: false, error: "End time must be later than start time" };
};

export const requireContent = (keywords: string[], questions: string[]): ValidationResult => {
  if (keywords.length > 0 || questions.length > 0) {
    return { ok: true };
  }

  return { ok: false, error: "Provide at least one keyword or reference question" };
};
