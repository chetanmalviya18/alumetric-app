import { describe, expect, it } from "vitest";
import { ValidationError } from "../errors";
import {
  validateBusinessSettingsInput,
  validateCreateClientInput,
  validateCreateInvoiceInput,
  validateUpdateClientInput,
} from "../validation";

describe("validation", () => {
  describe("client validation", () => {
    it("normalizes blank phoneNo and gstin to null", () => {
      const result = validateCreateClientInput({
        fullName: "  Rajesh Kumar  ",
        phoneNo: "   ",
        gstin: "",
      });

      expect(result).toEqual({
        fullName: "Rajesh Kumar",
        phoneNo: null,
        gstin: null,
      });
    });

    it("rejects short client name, invalid phone, and invalid gstin", () => {
      expect(() =>
        validateCreateClientInput({ fullName: "A" }),
      ).toThrow(ValidationError);

      expect(() =>
        validateCreateClientInput({ fullName: "Rajesh", phoneNo: "12345" }),
      ).toThrow("at least 10 digits");

      expect(() =>
        validateCreateClientInput({ fullName: "Rajesh", gstin: "SHORT" }),
      ).toThrow("15 alphanumeric");
    });

    it("validates partial client update and rejects empty updates", () => {
      expect(() => validateUpdateClientInput({})).toThrow(ValidationError);

      const updated = validateUpdateClientInput({
        phoneNo: "+91 9876543210",
        gstin: "22aaaaa0000a1z5",
      });

      expect(updated).toEqual({
        phoneNo: "+91 9876543210",
        gstin: "22AAAAA0000A1Z5",
      });
    });
  });

  describe("invoice validation", () => {
    const validItem = {
      name: "Sliding Window",
      length: 5,
      width: 4,
      rate: 300,
      quantity: 1,
    };

    it("computes and validates a valid invoice payload", () => {
      const result = validateCreateInvoiceInput({
        clientId: "client-1",
        clientAddress: "  Rani, Rajasthan  ",
        items: [validItem],
        discount: 500,
        advancePayment: 1000,
      });

      expect(result.clientAddress).toBe("Rani, Rajasthan");
      expect(result.subtotal).toBe(6000);
      expect(result.grandTotal).toBe(4500);
    });

    it("rejects negative discount/advance and deductions exceeding subtotal", () => {
      expect(() =>
        validateCreateInvoiceInput({
          clientId: "client-1",
          clientAddress: "Rani",
          items: [validItem],
          discount: -10,
        }),
      ).toThrow("Discount cannot be negative");

      expect(() =>
        validateCreateInvoiceInput({
          clientId: "client-1",
          clientAddress: "Rani",
          items: [validItem],
          discount: 4000,
          advancePayment: 3000,
        }),
      ).toThrow("cannot exceed the subtotal");
    });

    it("normalizes item spec and rejects negative screw count", () => {
      const result = validateCreateInvoiceInput({
        clientId: "client-1",
        clientAddress: "Rani",
        items: [
          {
            ...validItem,
            spec: {
              itemType: "Sliding window",
              category: "Ind Window 18mm Sliding",
              color: "  White ",
              pipeDetail: " 40mm Handle ",
              floorLocation: "First Floor",
              roomLocation: "Bedroom",
              hardware: {
                bearing: "Standard Bearing",
                lock: "Star Lock",
                woolPile: true,
                screwCount: 12.8,
                gasket: "EPDM",
              },
            },
          },
        ],
      });

      expect(result.items[0].spec?.color).toBe("White");
      expect(result.items[0].spec?.hardware.screwCount).toBe(12);

      expect(() =>
        validateCreateInvoiceInput({
          clientId: "client-1",
          clientAddress: "Rani",
          items: [
            {
              ...validItem,
              spec: {
                itemType: "Door",
                category: "",
                color: "Grey",
                pipeDetail: "50mm Section",
                floorLocation: "Ground Floor",
                roomLocation: "Hall",
                hardware: {
                  bearing: "None",
                  lock: "None",
                  woolPile: false,
                  screwCount: -2,
                  gasket: "Nylon",
                },
              },
            },
          ],
        }),
      ).toThrow("screw count cannot be negative");
    });
  });

  describe("business settings validation", () => {
    it("validates and normalizes settings", () => {
      const settings = validateBusinessSettingsInput({
        businessName: "  Jai Ambaji Aluminium  ",
        address: "  Rani  ",
        phone: " 9784060243 ",
        email: "info@example.com",
        gstin: "08aaaaa0000a1z5",
        invoicePrefix: "alu-",
        currency: "INR",
        bankDetails: "HDFC Bank",
        darkMode: false,
      });

      expect(settings.businessName).toBe("Jai Ambaji Aluminium");
      expect(settings.gstin).toBe("08AAAAA0000A1Z5");
      expect(settings.invoicePrefix).toBe("ALU-");
    });

    it("rejects invalid email and invalid prefix", () => {
      expect(() =>
        validateBusinessSettingsInput({
          businessName: "Test",
          address: "",
          phone: "",
          email: "not-an-email",
          gstin: "",
          invoicePrefix: "INV-",
          currency: "INR",
          bankDetails: "",
          darkMode: false,
        }),
      ).toThrow("valid email");

      expect(() =>
        validateBusinessSettingsInput({
          businessName: "Test",
          address: "",
          phone: "",
          email: "",
          gstin: "",
          invoicePrefix: "INV $",
          currency: "INR",
          bankDetails: "",
          darkMode: false,
        }),
      ).toThrow("Invoice prefix");
    });
  });
});
