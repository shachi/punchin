// src/views/pages/AdminUsersPage.tsx
/** @jsxImportSource hono/jsx */
import type { FC } from "hono/jsx";
import { USER_NAME_MAX_LENGTH } from "../../lib/userName.ts";

export interface AdminUserListItem {
  id: string;
  name: string;
  email: string;
  isAdmin: number;
}

interface AdminUserRowProps {
  user: AdminUserListItem;
  message?: string;
  isError?: boolean;
  // バリデーションエラー時に入力値を保持するため
  inputValue?: string;
}

// 1行分。htmxで行ごと差し替える
export const AdminUserRow: FC<AdminUserRowProps> = ({
  user,
  message,
  isError,
  inputValue,
}) => {
  const rowId = `user-row-${user.id}`;
  return (
    <tr id={rowId} class="border-b border-gray-200 hover:bg-gray-50">
      <td class="py-3 px-4">
        <form
          action={`/api/admin/users/${user.id}/name`}
          method="post"
          hx-post={`/api/admin/users/${user.id}/name`}
          hx-target={`#${rowId}`}
          hx-swap="outerHTML"
          class="flex items-center gap-2"
        >
          <input
            type="text"
            name="name"
            required
            maxlength={USER_NAME_MAX_LENGTH}
            value={inputValue ?? user.name}
            class="border border-gray-300 rounded px-2 py-1 text-sm w-48"
          />
          <button
            type="submit"
            class="bg-indigo-600 hover:bg-indigo-700 text-white text-sm py-1 px-3 rounded"
          >
            保存
          </button>
        </form>
        {message ? (
          <div class={`text-xs mt-1 ${isError ? "text-red-600" : "text-green-600"}`}>
            {message}
          </div>
        ) : null}
      </td>
      <td class="py-3 px-4 text-sm text-gray-700">{user.email}</td>
      <td class="py-3 px-4 text-sm">
        {user.isAdmin ? (
          <span class="bg-purple-100 text-purple-800 px-2 py-0.5 rounded text-xs">
            管理者
          </span>
        ) : (
          <span class="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs">
            一般
          </span>
        )}
      </td>
    </tr>
  );
};

interface AdminUsersPageProps {
  users: AdminUserListItem[];
  updatedId?: string;
  error?: string;
}

export const AdminUsersPage: FC<AdminUsersPageProps> = ({
  users,
  updatedId,
  error,
}) => {
  return (
    <div class="max-w-5xl mx-auto">
      <div class="bg-white shadow-md rounded-lg p-6 mb-6">
        <div class="flex items-center justify-between mb-6">
          <h1 class="text-2xl font-bold text-gray-800">ユーザー管理</h1>
          <a href="/admin" class="text-indigo-600 hover:underline text-sm">
            ← 管理者ダッシュボードに戻る
          </a>
        </div>

        {error ? (
          <div
            class="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6"
            role="alert"
          >
            <p>{error}</p>
          </div>
        ) : null}

        <p class="text-sm text-gray-500 mb-4">
          名前を修正すると、勤怠一覧・修正申請一覧・Excel出力の氏名にも反映されます（過去月の出力を含む）。
        </p>

        <div class="overflow-x-auto">
          <table class="min-w-full bg-white">
            <thead class="bg-gray-100">
              <tr>
                <th class="py-2 px-4 text-left text-sm font-medium text-gray-700">名前</th>
                <th class="py-2 px-4 text-left text-sm font-medium text-gray-700">メールアドレス</th>
                <th class="py-2 px-4 text-left text-sm font-medium text-gray-700">権限</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <AdminUserRow
                  user={u}
                  message={u.id === updatedId ? "更新しました" : undefined}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
