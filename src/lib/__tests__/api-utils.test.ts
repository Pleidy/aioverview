import { describe, it, expect } from "vitest";
import { ok, error, parseNumberParam } from "../api-utils";

describe("api-utils", () => {
  describe("ok", () => {
    it("should return a 200 Response with JSON body", async () => {
      const data = { id: "123", name: "test" };
      const res = ok(data);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toEqual({ success: true, data });
    });
  });

  describe("error", () => {
    it("should return a Response with the given status and error message", async () => {
      const res = error("Something went wrong", 400);
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body).toEqual({ success: false, error: "Something went wrong" });
    });
  });

  describe("parseNumberParam", () => {
    it("should parse a valid number string", () => {
      expect(parseNumberParam("42", 1)).toBe(42);
    });

    it("should return default for null input", () => {
      expect(parseNumberParam(null, 10)).toBe(10);
    });

    it("should return default for invalid input", () => {
      expect(parseNumberParam("abc", 5)).toBe(5);
    });

    it("should return default for negative numbers", () => {
      expect(parseNumberParam("-5", 1)).toBe(1);
    });
  });
});
