export type AppErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "DATABASE_ERROR";

/**
 * Base application error class for domain and infrastructure failures.
 */
export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly field?: string;

  constructor(code: AppErrorCode, message: string, field?: string) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.field = field;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Raised when user input or domain invariants fail validation.
 */
export class ValidationError extends AppError {
  constructor(message: string, field?: string) {
    super("VALIDATION_ERROR", message, field);
  }
}

/**
 * Raised when a requested entity does not exist.
 */
export class NotFoundError extends AppError {
  constructor(message: string) {
    super("NOT_FOUND", message);
  }
}

/**
 * Raised when an operation violates a uniqueness or state constraint.
 */
export class ConflictError extends AppError {
  constructor(message: string, field?: string) {
    super("CONFLICT", message, field);
  }
}

/**
 * Raised when local database execution fails unexpectedly.
 */
export class DatabaseError extends AppError {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super("DATABASE_ERROR", message);
    this.cause = cause;
  }
}
