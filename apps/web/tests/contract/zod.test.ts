import { expect, test } from "bun:test";

test("browser schemas validate without invoking dynamic Function under CSP", () => {
  const result = Bun.spawnSync([
    process.execPath,
    "--eval",
    `
    globalThis.window = {};
    let calls = 0;
    globalThis.Function = function () { calls++; throw new Error("CSP denied eval"); };
    const { z } = await import(${JSON.stringify(new URL("../../src/api/contract/zod.ts", import.meta.url).pathname)});
    const schema = z.object({ value: z.number().int() });
    if (!schema.safeParse({ value: 4 }).success || schema.safeParse({ value: "4" }).success) process.exit(2);
    const { contentRefSchema } = await import(${JSON.stringify(new URL("../../src/api/contract/index.ts", import.meta.url).pathname)});
    if (contentRefSchema.safeParse({}).success) process.exit(3);
    if (calls !== 0) process.exit(4);
  `,
  ]);
  expect(new TextDecoder().decode(result.stderr)).toBe("");
  expect(result.exitCode).toBe(0);
});

test("server schemas leave Zod configuration unchanged without a browser window", () => {
  const result = Bun.spawnSync([
    process.execPath,
    "--eval",
    `
    globalThis.window = undefined;
    const { z } = await import(${JSON.stringify(new URL("../../src/api/contract/zod.ts", import.meta.url).pathname)});
    if (z.config().jitless === true) process.exit(2);
    const schema = z.object({ value: z.number() });
    if (!schema.safeParse({ value: 1 }).success || schema.safeParse({ value: "1" }).success) process.exit(3);
  `,
  ]);
  expect(new TextDecoder().decode(result.stderr)).toBe("");
  expect(result.exitCode).toBe(0);
});
