import { describe, expect, it } from "vitest";
import { isGrind, parseGrind, priceGrind } from "./grind";

describe("priceGrind", () => {
  it("charges nothing for whole bean", () => {
    expect(priceGrind("whole-bean", 3)).toEqual({
      label: "Whole bean",
      amount: 0,
    });
  });

  it("charges fifty cents a bag for filter, espresso, and batch", () => {
    expect(priceGrind("filter", 2)).toEqual({ label: "Filter", amount: 100 });
    expect(priceGrind("espresso", 1).amount).toBe(50);
    expect(priceGrind("batch", 4).amount).toBe(200);
  });

  it("charges seventy-five cents a bag for cold brew", () => {
    expect(priceGrind("cold-brew", 2)).toEqual({
      label: "Cold brew",
      amount: 150,
    });
  });
});

describe("parseGrind", () => {
  it("defaults when the field is missing", () => {
    expect(parseGrind(undefined)).toEqual({ ok: true, id: "whole-bean" });
    expect(parseGrind("")).toEqual({ ok: true, id: "whole-bean" });
  });

  it("accepts a grind from the menu", () => {
    expect(isGrind("cold-brew")).toBe(true);
    expect(parseGrind("filter")).toEqual({ ok: true, id: "filter" });
    expect(parseGrind("cold-brew")).toEqual({ ok: true, id: "cold-brew" });
  });

  it("rejects an unknown grind", () => {
    expect(parseGrind("turkish")).toEqual({
      ok: false,
      message: "Choose a grind.",
    });
  });
});
