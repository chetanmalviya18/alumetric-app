import { describe, expect, it } from "vitest";
import { ValidationError } from "../errors";
import { numberToWordsInr } from "../numberToWords";

describe("numberToWordsInr", () => {
  it("formats zero and whole rupee amounts using Indian numbering", () => {
    expect(numberToWordsInr(0)).toBe("RUPEES ZERO ONLY");
    expect(numberToWordsInr(505)).toBe("RUPEES FIVE HUNDRED FIVE ONLY");
    expect(numberToWordsInr(12500)).toBe(
      "RUPEES TWELVE THOUSAND FIVE HUNDRED ONLY",
    );
    expect(numberToWordsInr(125000)).toBe(
      "RUPEES ONE LAKH TWENTY FIVE THOUSAND ONLY",
    );
    expect(numberToWordsInr(10203040)).toBe(
      "RUPEES ONE CRORE TWO LAKH THREE THOUSAND FORTY ONLY",
    );
  });

  it("formats paise accurately", () => {
    expect(numberToWordsInr(150.75)).toBe(
      "RUPEES ONE HUNDRED FIFTY AND SEVENTY FIVE PAISE ONLY",
    );
  });

  it("throws ValidationError for negative or non-finite values", () => {
    expect(() => numberToWordsInr(-1)).toThrow(ValidationError);
    expect(() => numberToWordsInr(Number.POSITIVE_INFINITY)).toThrow(
      ValidationError,
    );
  });
});
