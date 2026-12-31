import { describe, expect, it } from "vitest";
import {
  BOOKING_STATUS_META,
  formatBDT,
  formatPerPerson,
  groupMenuItems,
  PAYMENT_STATUS_META,
} from "./format";
import { buildQuery } from "./api";

describe("format helpers", () => {
  it("formats BDT amounts with the taka sign and thousands separators", () => {
    expect(formatBDT(50000)).toBe("৳50,000");
    expect(formatBDT(0)).toBe("৳0");
    expect(formatBDT(undefined)).toBe("৳0");
    expect(formatPerPerson(1250)).toBe("৳1,250/person");
  });

  it("exposes labels for every booking and payment status", () => {
    expect(BOOKING_STATUS_META.pending.label).toBe("Pending review");
    expect(BOOKING_STATUS_META.completed.label).toBe("Completed");
    expect(PAYMENT_STATUS_META.awaiting_payment.label).toBe("Awaiting payment");
    expect(PAYMENT_STATUS_META.paid.label).toBe("Paid");
  });

  it("groups menu items by food category, preserving order of first appearance", () => {
    const groups = groupMenuItems([
      { name: "Kacchi", category: "Main Course" },
      { name: "Firni", category: "Dessert" },
      { name: "Roast", category: "Main Course" },
    ]);

    expect(groups).toHaveLength(2);
    expect(groups[0][0]).toBe("Main Course");
    expect(groups[0][1]).toHaveLength(2);
    expect(groups[1][0]).toBe("Dessert");
  });
});

describe("buildQuery", () => {
  it("drops empty values and encodes the rest", () => {
    expect(buildQuery({ q: "wedding feast", page: 2, category: "", minPrice: undefined })).toBe(
      "?q=wedding+feast&page=2",
    );
    expect(buildQuery({})).toBe("");
  });
});
