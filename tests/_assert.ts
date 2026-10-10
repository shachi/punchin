// tests/_assert.ts
// Deno の @std/assert と同じ名前で使えるようにした node:assert の薄いラッパー

import nodeAssert from "node:assert/strict";

export function assert(expr: unknown, msg?: string): asserts expr {
  if (msg === undefined) nodeAssert.ok(expr);
  else nodeAssert.ok(expr, msg);
}

export function assertEquals<T>(actual: T, expected: T, msg?: string): void {
  if (msg === undefined) nodeAssert.deepStrictEqual(actual, expected);
  else nodeAssert.deepStrictEqual(actual, expected, msg);
}

export function assertStringIncludes(
  actual: string,
  expected: string,
  msg?: string,
): void {
  nodeAssert.ok(
    actual.includes(expected),
    msg ?? `文字列に "${expected}" が含まれていません`,
  );
}
