import {
  BusinessSettings,
  ISettingsRepository,
  validateBusinessSettingsInput,
} from "@/core/domain";

export type SaveSettingsInput = Partial<BusinessSettings> &
  Pick<
    BusinessSettings,
    | "businessName"
    | "address"
    | "gstin"
    | "invoicePrefix"
    | "currency"
    | "darkMode"
  >;

export class SettingsService {
  private readonly now: () => string;

  constructor(
    private readonly settingsRepo: ISettingsRepository,
    deps: { now?: () => string } = {},
  ) {
    this.now = deps.now ?? (() => new Date().toISOString());
  }

  async getSettings(): Promise<BusinessSettings> {
    return this.settingsRepo.get();
  }

  async saveSettings(input: SaveSettingsInput): Promise<BusinessSettings> {
    const existing = await this.settingsRepo.get();
    const merged: BusinessSettings = {
      ...existing,
      ...input,
      currency: "INR",
    };

    const validated = validateBusinessSettingsInput(merged);
    return this.settingsRepo.save(validated, this.now());
  }
}
