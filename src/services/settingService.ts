// ... existing imports

// 1. Define Types
export interface BusinessSettings {
  businessName: string;
  address: string;
  gstin: string;
  invoicePrefix: string;
  currency: string;
  darkMode: boolean;
}

// 2. Add Service
export const SettingsService = {
  // Mock GET request
  getSettings: async (): Promise<BusinessSettings> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Return mock data (or default values)
    return {
      businessName: "Aluminium Pro Solutions",
      address: "Plot 42, Industrial Area Phase II, Okhla, New Delhi - 110020",
      gstin: "07AABCA1234F1Z5",
      invoicePrefix: "ALU-",
      currency: "INR",
      darkMode: false,
    };
  },

  // Mock SAVE request
  saveSettings: async (settings: BusinessSettings) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    console.log("Saved Settings:", settings);
    return { success: true };
  },
};
