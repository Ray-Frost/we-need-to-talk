import { getPreferenceValues } from "@raycast/api";
import { ValidationResult } from "../core/types";

export interface Preferences {
  wechatGroup: string;
  calendarName: string;
  dryRun: boolean;
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const validatePreferences = (prefs: Record<string, unknown>): ValidationResult & { prefs?: Preferences } => {
  const { wechatGroup, calendarName, dryRun } = prefs;

  if (!isNonEmptyString(wechatGroup)) {
    return { ok: false, error: "Missing WeChat group name in preferences" };
  }

  if (!isNonEmptyString(calendarName)) {
    return { ok: false, error: "Missing calendar name in preferences" };
  }

  return {
    ok: true,
    prefs: {
      wechatGroup: wechatGroup.trim(),
      calendarName: calendarName.trim(),
      dryRun: Boolean(dryRun),
    },
  };
};

export const getPreferencesOrError = () => {
  const raw = getPreferenceValues<Record<string, unknown>>();
  const result = validatePreferences(raw);
  if (!result.ok || !result.prefs) {
    return { ok: false as const, error: result.error };
  }
  return { ok: true as const, prefs: result.prefs };
};
