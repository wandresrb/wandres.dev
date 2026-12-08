import { expect, test } from "bun:test";
import { sharedConfig } from "solid-js";

test("sharedConfig keeps the shape that shared() relies on", () => {
  expect(typeof sharedConfig).toBe("object");
  expect(sharedConfig).not.toBeNull();
  expect(typeof sharedConfig.getNextContextId).toBe("function");

  const saved = sharedConfig.context;
  const context = { id: "0", count: 0 };
  try {
    sharedConfig.context = context;
    expect(sharedConfig.context).toBe(context);
    delete sharedConfig.context;
    expect(sharedConfig.context).toBeUndefined();
  } finally {
    if (saved) sharedConfig.context = saved;
    else delete sharedConfig.context;
  }
});
