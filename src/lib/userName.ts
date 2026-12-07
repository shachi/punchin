// src/lib/userName.ts
// ユーザー名のバリデーション（マイページ・管理者のユーザー管理で共通利用）

export const USER_NAME_MAX_LENGTH = 50;

export type UserNameValidation =
  | { ok: true; name: string }
  | { ok: false; message: string };

export function validateUserName(raw: unknown): UserNameValidation {
  if (typeof raw !== "string") {
    return { ok: false, message: "名前を入力してください" };
  }

  const name = raw.trim();

  if (!name) {
    return { ok: false, message: "名前を入力してください" };
  }

  // サロゲートペア（絵文字や一部の漢字）も1文字として数える
  if ([...name].length > USER_NAME_MAX_LENGTH) {
    return {
      ok: false,
      message: `名前は${USER_NAME_MAX_LENGTH}文字以内で入力してください`,
    };
  }

  // 改行・タブなどの制御文字は不可（Excel出力やログが崩れるため）
  if (/[\u0000-\u001F\u007F]/.test(name)) {
    return { ok: false, message: "名前に改行や制御文字は使えません" };
  }

  return { ok: true, name };
}
