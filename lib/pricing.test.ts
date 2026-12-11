import { describe, expect, it } from "vitest";
import { parseQuoteRequest, priceQuote } from "./pricing";

describe("priceQuote", () => {
  it("adds San Francisco delivery for a small order", () => {
    const quote = priceQuote({
      lines: [{ sku: "ethiopia", quantity: 2 }],
      postalCode: "94107",
      grind: "whole-bean",
    });

    expect(quote).toEqual({
      lines: [
        {
          sku: "ethiopia",
          name: "Ethiopia Worka",
          quantity: 2,
          amount: 3800,
        },
      ],
      subtotal: 3800,
      grindLabel: "Whole bean",
      grind: 0,
      deliveryLabel: "San Francisco",
      delivery: 600,
      total: 4400,
    });
  });

  it("adds a per-bag grind charge on top of delivery", () => {
    const quote = priceQuote({
      lines: [{ sku: "ethiopia", quantity: 2 }],
      postalCode: "94107",
      grind: "filter",
    });

    expect(quote.grindLabel).toBe("Filter");
    expect(quote.grind).toBe(100);
    expect(quote.subtotal).toBe(3800);
    expect(quote.delivery).toBe(600);
    expect(quote.total).toBe(4500);
  });

  it("prices a one-bag order to postal code 10001", () => {
    const quote = priceQuote({
      lines: [{ sku: "ethiopia", quantity: 1 }],
      postalCode: "10001",
      grind: "whole-bean",
    });

    expect(quote.subtotal).toBe(1900);
    expect(quote.deliveryLabel).toEqual(expect.any(String));
    expect(quote.delivery).toEqual(expect.any(Number));
  });

  it("waives delivery once the order reaches $75", () => {
    const quote = priceQuote({
      lines: [
        { sku: "kenya", quantity: 1 },
        { sku: "ethiopia", quantity: 3 },
      ],
      postalCode: "94107",
      grind: "whole-bean",
    });

    expect(quote.subtotal).toBe(7500);
    expect(quote.deliveryLabel).toBe("Complimentary");
    expect(quote.delivery).toBe(0);
    expect(quote.total).toBe(7500);
  });
});

describe("parseQuoteRequest", () => {
  it("rejects an order with no bags", () => {
    expect(
      parseQuoteRequest({
        lines: [
          { sku: "kenya", quantity: 0 },
          { sku: "guatemala", quantity: 0 },
          { sku: "ethiopia", quantity: 0 },
        ],
        postalCode: "94107",
      }),
    ).toEqual({ ok: false, message: "Add at least one bag." });
  });

  it("rejects a postal code that is not five digits", () => {
    expect(
      parseQuoteRequest({
        lines: [{ sku: "ethiopia", quantity: 1 }],
        postalCode: "9410",
      }),
    ).toEqual({ ok: false, message: "Enter a 5-digit postal code." });
  });

  it("accepts a small local order", () => {
    expect(
      parseQuoteRequest({
        lines: [{ sku: "ethiopia", quantity: 2 }],
        postalCode: "94107",
        grind: "filter",
      }),
    ).toEqual({
      ok: true,
      value: {
        lines: [{ sku: "ethiopia", quantity: 2 }],
        postalCode: "94107",
        grind: "filter",
      },
    });
  });

  it("defaults a missing grind to whole bean", () => {
    expect(
      parseQuoteRequest({
        lines: [{ sku: "ethiopia", quantity: 1 }],
        postalCode: "94107",
      }),
    ).toEqual({
      ok: true,
      value: {
        lines: [{ sku: "ethiopia", quantity: 1 }],
        postalCode: "94107",
        grind: "whole-bean",
      },
    });
  });

  it("rejects an unknown grind", () => {
    expect(
      parseQuoteRequest({
        lines: [{ sku: "ethiopia", quantity: 1 }],
        postalCode: "94107",
        grind: "turkish",
      }),
    ).toEqual({ ok: false, message: "Choose a grind." });
  });
});
