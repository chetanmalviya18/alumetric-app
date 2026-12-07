import { ValidationError } from "./errors";
import { round2 } from "./invoiceCalculator";

const ONES = [
  "",
  "ONE",
  "TWO",
  "THREE",
  "FOUR",
  "FIVE",
  "SIX",
  "SEVEN",
  "EIGHT",
  "NINE",
  "TEN",
  "ELEVEN",
  "TWELVE",
  "THIRTEEN",
  "FOURTEEN",
  "FIFTEEN",
  "SIXTEEN",
  "SEVENTEEN",
  "EIGHTEEN",
  "NINETEEN",
];

const TENS = [
  "",
  "",
  "TWENTY",
  "THIRTY",
  "FORTY",
  "FIFTY",
  "SIXTY",
  "SEVENTY",
  "EIGHTY",
  "NINETY",
];

const twoDigitsToWords = (n: number): string => {
  if (n < 20) {
    return ONES[n];
  }
  const tenPart = TENS[Math.floor(n / 10)];
  const onePart = ONES[n % 10];
  return onePart ? `${tenPart} ${onePart}` : tenPart;
};

const threeDigitsToWords = (n: number): string => {
  const hundreds = Math.floor(n / 100);
  const remainder = n % 100;
  const parts: string[] = [];

  if (hundreds > 0) {
    parts.push(`${ONES[hundreds]} HUNDRED`);
  }
  if (remainder > 0) {
    parts.push(twoDigitsToWords(remainder));
  }

  return parts.join(" ");
};

const integerToIndianWords = (n: number): string => {
  if (n === 0) {
    return "ZERO";
  }

  const parts: string[] = [];
  const crores = Math.floor(n / 10_000_000);
  let remainder = n % 10_000_000;

  if (crores > 0) {
    parts.push(`${integerToIndianWords(crores)} CRORE`);
  }

  const lakhs = Math.floor(remainder / 100_000);
  remainder %= 100_000;
  if (lakhs > 0) {
    parts.push(`${twoDigitsToWords(lakhs)} LAKH`);
  }

  const thousands = Math.floor(remainder / 1_000);
  remainder %= 1_000;
  if (thousands > 0) {
    parts.push(`${twoDigitsToWords(thousands)} THOUSAND`);
  }

  if (remainder > 0) {
    parts.push(threeDigitsToWords(remainder));
  }

  return parts.join(" ");
};

/**
 * Converts a non-negative INR amount into Indian English currency words.
 */
export const numberToWordsInr = (amount: number): string => {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new ValidationError("Amount must be a non-negative finite number.");
  }

  const rounded = round2(amount);
  let rupees = Math.floor(rounded);
  let paise = Math.round((rounded - rupees) * 100);

  if (paise === 100) {
    rupees += 1;
    paise = 0;
  }

  const rupeeWords = `RUPEES ${integerToIndianWords(rupees)}`;
  if (paise > 0) {
    return `${rupeeWords} AND ${twoDigitsToWords(paise)} PAISE ONLY`;
  }

  return `${rupeeWords} ONLY`;
};
