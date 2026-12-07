import { getContainer } from "@/core/container";
import { BusinessSettings as DomainBusinessSettings } from "@/core/domain";
import { SaveSettingsInput } from "./SettingsService";

export type BusinessSettings = Partial<DomainBusinessSettings> &
  Pick<
    DomainBusinessSettings,
    | "businessName"
    | "address"
    | "gstin"
    | "invoicePrefix"
    | "currency"
    | "darkMode"
  >;

export const SettingsService = {
  getSettings: async (): Promise<DomainBusinessSettings> =>
    getContainer().settingsService.getSettings(),

  saveSettings: async (settings: SaveSettingsInput) => {
    const saved = await getContainer().settingsService.saveSettings(settings);
    return { success: true, data: saved };
  },
};
