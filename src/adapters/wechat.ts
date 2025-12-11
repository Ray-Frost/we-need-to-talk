import { runAppleScript } from "@raycast/utils";

export interface WechatResult {
  status: "ok" | "failed";
  error?: string;
  dryRun?: boolean;
}

export const sendToWeChat = async ({
  groupName,
  message,
  dryRun = false,
}: {
  groupName: string;
  message: string;
  dryRun?: boolean;
}): Promise<WechatResult> => {
  if (dryRun) {
    return { status: "ok", dryRun: true };
  }

  const script = `
on run {targetGroup, fullText}
  tell application "WeChat" to activate
  delay 0.5

  tell application "System Events"
    tell process "WeChat"
      set frontmost to true
      delay 0.1
      keystroke "f" using {command down}
      delay 0.25
      keystroke targetGroup
      delay 0.35
      key code 36 -- Enter to open the chat
      delay 0.4
      key code 53 -- escape search field
      delay 0.15
      set the clipboard to fullText
      keystroke "v" using {command down} -- paste into message input
      delay 0.15
      key code 36 -- Enter to send
    end tell
  end tell
end run
`;

  try {
    await runAppleScript(script, [groupName, message]);
    return { status: "ok" };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unknown error";
    return { status: "failed", error: detail };
  }
};
