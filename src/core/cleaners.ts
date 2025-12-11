const splitAndTrim = (text: string, delimiter: RegExp | string) =>
  text
    .split(delimiter)
    .map((part) => part.trim())
    .filter(Boolean);

export const cleanKeywords = (text: string) => splitAndTrim(text, /[,;]/);

export const cleanQuestions = (text: string) => splitAndTrim(text, "\n");
