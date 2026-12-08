import {
  AluMetricBackupBundle,
  BackupDataSnapshot,
  parseAndValidateBackupBundle,
  serializeBackupBundle,
} from "@/core/domain";
import { ServiceDeps } from "@/features/clients/services/ClientService";

export interface IBackupGateway {
  exportSnapshot(): Promise<BackupDataSnapshot>;
  restoreSnapshot(bundle: AluMetricBackupBundle): Promise<void>;
}

export class BackupService {
  private readonly now: () => string;

  constructor(
    private readonly gateway: IBackupGateway,
    deps: Pick<ServiceDeps, "now"> = {},
  ) {
    this.now = deps.now ?? (() => new Date().toISOString());
  }

  async createBackupPayload(): Promise<{ fileName: string; json: string }> {
    const snapshot = await this.gateway.exportSnapshot();
    const timestamp = this.now();
    const json = serializeBackupBundle(snapshot, timestamp);
    const datePart = timestamp.slice(0, 10);
    return {
      fileName: `alumetric-backup-${datePart}.json`,
      json,
    };
  }

  async restoreFromJson(rawJson: string): Promise<AluMetricBackupBundle> {
    const bundle = parseAndValidateBackupBundle(rawJson);
    await this.gateway.restoreSnapshot(bundle);
    return bundle;
  }
}
