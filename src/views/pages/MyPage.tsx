// src/views/pages/MyPage.tsx
/** @jsxImportSource hono/jsx */
import type { FC } from "hono/jsx";
import type { SessionUser } from "../../types.ts";
import { USER_NAME_MAX_LENGTH } from "../../lib/userName.ts";

interface MyPageProps {
  user: SessionUser;
  updated?: boolean;
  error?: string;
}

export const MyPage: FC<MyPageProps> = ({ user, updated, error }) => {
  return (
    <div class="max-w-2xl mx-auto">
      <div class="bg-white shadow-md rounded-lg p-6 mb-6">
        <h1 class="text-2xl font-bold text-gray-800 mb-6">マイページ</h1>

        {updated ? (
          <div
            class="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-6"
            role="alert"
          >
            <p>名前を更新しました。</p>
          </div>
        ) : null}

        {error ? (
          <div
            class="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6"
            role="alert"
          >
            <p>{error}</p>
          </div>
        ) : null}

        <div class="mb-6">
          <div class="text-sm text-gray-500 mb-1">メールアドレス</div>
          <div class="text-gray-800">{user.email}</div>
        </div>

        <form action="/api/auth/profile" method="post" class="space-y-4">
          <div>
            <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
              名前
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              maxlength={USER_NAME_MAX_LENGTH}
              value={user.name}
              class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <p class="text-xs text-gray-500 mt-1">
              {USER_NAME_MAX_LENGTH}文字以内。勤怠一覧・Excel出力の氏名にも反映されます。
            </p>
          </div>

          <div>
            <button
              type="submit"
              class="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-6 rounded-md"
            >
              更新する
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
