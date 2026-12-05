import { describe, expect, it } from "vitest";
import { ADMIN_BASE_PATH } from "./config";

describe("runtime config", () => {
  it("defaults ADMIN_BASE_PATH to /admin without a trailing slash", () => {
    expect(ADMIN_BASE_PATH).toBe("/admin");
    expect(ADMIN_BASE_PATH.endsWith("/")).toBe(false);
  });
});
