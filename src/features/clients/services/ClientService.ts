import {
  Client,
  ConflictError,
  CreateClientInput,
  IClientRepository,
  NotFoundError,
  UpdateClientInput,
  validateCreateClientInput,
  validateUpdateClientInput,
} from "@/core/domain";

export interface ServiceDeps {
  generateId: () => string;
  now?: () => string;
}

export class ClientService {
  private readonly now: () => string;

  constructor(
    private readonly clientRepo: IClientRepository,
    private readonly deps: ServiceDeps,
  ) {
    this.now = deps.now ?? (() => new Date().toISOString());
  }

  async getAll(): Promise<Client[]> {
    return this.clientRepo.findAllActive();
  }

  async getById(id: string): Promise<Client> {
    const client = await this.clientRepo.findById(id);
    if (!client || client.deletedAt !== null) {
      throw new NotFoundError("Client not found.");
    }
    return client;
  }

  async create(input: CreateClientInput): Promise<Client> {
    const validated = validateCreateClientInput(input);

    if (validated.phoneNo) {
      const existing = await this.clientRepo.findActiveByPhone(
        validated.phoneNo,
      );
      if (existing) {
        throw new ConflictError(
          "A client with this phone number already exists.",
          "phoneNo",
        );
      }
    }

    return this.clientRepo.create({
      id: this.deps.generateId(),
      fullName: validated.fullName,
      phoneNo: validated.phoneNo,
      gstin: validated.gstin,
      now: this.now(),
    });
  }

  async update(id: string, input: UpdateClientInput): Promise<Client> {
    await this.getById(id);
    const validated = validateUpdateClientInput(input);

    if (validated.phoneNo) {
      const existing = await this.clientRepo.findActiveByPhone(
        validated.phoneNo,
        id,
      );
      if (existing) {
        throw new ConflictError(
          "A client with this phone number already exists.",
          "phoneNo",
        );
      }
    }

    return this.clientRepo.update(id, {
      ...validated,
      now: this.now(),
    });
  }

  async delete(id: string): Promise<void> {
    await this.clientRepo.softDelete(id, this.now());
  }
}
