// tests/user_name_test.ts
// ユーザー名修正（マイページ・管理者のユーザー管理）の結合テスト
//
// 実行: npm test

import { test } from "node:test";
import { assert, assertEquals, assertStringIncludes } from "./_assert.ts";
import { setupTestApp, teardownTestApp, type TestContext } from "./_setup.ts";

function getName(ctx: TestContext, id: string): string {
  const row = ctx.db.prepare("SELECT name FROM User WHERE id = ?").get(id) as
    | { name: string }
    | undefined;
  return row?.name ?? "";
}

function setName(ctx: TestContext, id: string, name: string): void {
  ctx.db.prepare("UPDATE User SET name = ? WHERE id = ?").run(name, id);
}

function form(data: Record<string, string>): URLSearchParams {
  return new URLSearchParams(data);
}

test("ユーザー名修正", async (t) => {
  const ctx = await setupTestApp();

  try {
    await t.test("本人: マイページが表示される", async () => {
      const res = await ctx.app.request("/mypage", {
        headers: { Cookie: ctx.userCookie },
      });
      const html = await res.text();
      assertEquals(res.status, 200, html.slice(0, 500));
      assertStringIncludes(html, "マイページ");
      assertStringIncludes(html, "yamada@example.com");
      assertStringIncludes(html, 'value="山田太郎"');
    });

    await t.test("未ログイン: マイページはログインへリダイレクト", async () => {
      const res = await ctx.app.request("/mypage");
      assertEquals(res.status, 302);
      assertEquals(res.headers.get("Location"), "/login");
    });

    await t.test("本人: 名前を更新するとDBとCookieが更新される", async () => {
      setName(ctx, ctx.userId, "山田太郎");
      const res = await ctx.app.request("/api/auth/profile", {
        method: "POST",
        headers: { Cookie: ctx.userCookie },
        body: form({ name: "  山田 太郎  " }),
      });
      assertEquals(res.status, 302);
      assertEquals(res.headers.get("Location"), "/mypage?updated=true");
      assertEquals(getName(ctx, ctx.userId), "山田 太郎"); // 前後の空白は除去
      assertStringIncludes(res.headers.get("Set-Cookie") ?? "", "auth_token=");
      setName(ctx, ctx.userId, "山田太郎");
    });

    await t.test("本人: 空欄・51文字以上・改行入りは更新されない", async () => {
      setName(ctx, ctx.userId, "山田太郎");
      for (const bad of ["   ", "あ".repeat(51), "山田\n太郎"]) {
        const res = await ctx.app.request("/api/auth/profile", {
          method: "POST",
          headers: { Cookie: ctx.userCookie },
          body: form({ name: bad }),
        });
        assertEquals(res.status, 302);
        assertStringIncludes(res.headers.get("Location") ?? "", "/mypage?error=");
        assertEquals(getName(ctx, ctx.userId), "山田太郎");
      }
      // 50文字ちょうどはOK
      const ok = await ctx.app.request("/api/auth/profile", {
        method: "POST",
        headers: { Cookie: ctx.userCookie },
        body: form({ name: "あ".repeat(50) }),
      });
      assertEquals(ok.headers.get("Location"), "/mypage?updated=true");
      setName(ctx, ctx.userId, "山田太郎");
    });

    await t.test("A1: 古いJWTのままでもセッションの名前はDBの最新値になる", async () => {
      setName(ctx, ctx.userId, "山田花子");
      const res = await ctx.app.request("/mypage", {
        headers: { Cookie: ctx.userCookie }, // 名前「山田太郎」で発行したトークン
      });
      const html = await res.text();
      assertStringIncludes(html, 'value="山田花子"');
      assert(!html.includes("山田太郎"), "古い名前が残っています");
      setName(ctx, ctx.userId, "山田太郎");
    });

    await t.test("一般ユーザー: ユーザー管理ページ・APIは使えない", async () => {
      const page = await ctx.app.request("/admin/users", {
        headers: { Cookie: ctx.userCookie },
      });
      assertEquals(page.status, 302);
      assertEquals(page.headers.get("Location"), "/dashboard");

      const api = await ctx.app.request(`/api/admin/users/${ctx.adminId}/name`, {
        method: "POST",
        headers: { Cookie: ctx.userCookie },
        body: form({ name: "乗っ取り" }),
      });
      assertEquals(api.status, 403);
      assertEquals(getName(ctx, ctx.adminId), "テスト管理者");
    });

    await t.test("管理者: ユーザー一覧が表示される", async () => {
      const res = await ctx.app.request("/admin/users", {
        headers: { Cookie: ctx.adminCookie },
      });
      const html = await res.text();
      assertEquals(res.status, 200, html.slice(0, 500));
      assertStringIncludes(html, "ユーザー管理");
      assertStringIncludes(html, "yamada@example.com");
      assertStringIncludes(html, `user-row-${ctx.userId}`);
    });

    await t.test("管理者(htmx): 他ユーザーの名前を更新すると行が返る", async () => {
      setName(ctx, ctx.userId, "山田太郎");
      const res = await ctx.app.request(`/api/admin/users/${ctx.userId}/name`, {
        method: "POST",
        headers: { Cookie: ctx.adminCookie, "HX-Request": "true" },
        body: form({ name: "山田一郎" }),
      });
      const html = await res.text();
      assertEquals(res.status, 200);
      assertStringIncludes(html, `id="user-row-${ctx.userId}"`);
      assertStringIncludes(html, 'value="山田一郎"');
      assertStringIncludes(html, "更新しました");
      assertEquals(getName(ctx, ctx.userId), "山田一郎");
      setName(ctx, ctx.userId, "山田太郎");
    });

    await t.test("管理者(htmx): バリデーションエラーは行内に表示されDBは変わらない", async () => {
      setName(ctx, ctx.userId, "山田太郎");
      const res = await ctx.app.request(`/api/admin/users/${ctx.userId}/name`, {
        method: "POST",
        headers: { Cookie: ctx.adminCookie, "HX-Request": "true" },
        body: form({ name: "" }),
      });
      const html = await res.text();
      assertEquals(res.status, 200);
      assertStringIncludes(html, "名前を入力してください");
      assertEquals(getName(ctx, ctx.userId), "山田太郎");
    });

    await t.test("管理者(通常フォーム): 更新後 /admin/users にリダイレクト", async () => {
      const res = await ctx.app.request(`/api/admin/users/${ctx.userId}/name`, {
        method: "POST",
        headers: { Cookie: ctx.adminCookie },
        body: form({ name: "山田次郎" }),
      });
      assertEquals(res.status, 302);
      assertEquals(res.headers.get("Location"), `/admin/users?updated=${ctx.userId}`);
      assertEquals(getName(ctx, ctx.userId), "山田次郎");
      setName(ctx, ctx.userId, "山田太郎");
    });

    await t.test("管理者: 存在しないユーザーは404", async () => {
      const res = await ctx.app.request("/api/admin/users/no-such-user/name", {
        method: "POST",
        headers: { Cookie: ctx.adminCookie, "HX-Request": "true" },
        body: form({ name: "誰か" }),
      });
      assertEquals(res.status, 404);
    });
  } finally {
    await teardownTestApp();
  }
});
