import { describe, expect, test } from "bun:test";
import { magicLinkMessage } from "./email";

describe("magicLinkMessage", () => {
  test("puts the link in both parts and states the expiry", () => {
    const url = "https://wandres.dev/api/auth/magic-link/verify?token=t";
    const message = magicLinkMessage("ana@example.com", url, 10);
    expect(message.to).toBe("ana@example.com");
    expect(message.text).toContain(url);
    expect(message.text).toContain("10 minutos");
    expect(message.html).toContain('href="https://wandres.dev/api/auth/');
  });
  test("escapes the link inside the HTML attribute", () => {
    const message = magicLinkMessage(
      "ana@example.com",
      'https://wandres.dev/x?a=1&b="><script>',
      10,
    );
    expect(message.html).not.toContain("<script>");
    expect(message.html).toContain("a=1&amp;b=&quot;&gt;&lt;script&gt;");
  });
});
