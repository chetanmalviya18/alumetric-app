import { DatabaseError } from "@/core/domain";
import * as Crypto from "expo-crypto";
import * as SQLite from "expo-sqlite";
import { runMigrations } from "./migrations";

const DATABASE_NAME = "alumetric.db";

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initializationPromise: Promise<SQLite.SQLiteDatabase> | null = null;

/**
 * Initializes the singleton SQLite database, pragmas, and pending migrations.
 */
export const initializeDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (dbInstance) {
    return dbInstance;
  }

  if (!initializationPromise) {
    initializationPromise = (async () => {
      try {
        const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
        await db.execAsync("PRAGMA journal_mode = WAL;");
        await db.execAsync("PRAGMA foreign_keys = ON;");
        await runMigrations(db);
        dbInstance = db;
        return db;
      } catch (error) {
        initializationPromise = null;
        if (error instanceof DatabaseError) {
          throw error;
        }
        throw new DatabaseError("Failed to open local SQLite database.", error);
      }
    })();
  }

  return initializationPromise;
};

/**
 * Returns the initialized SQLite database instance.
 */
export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> =>
  initializeDatabase();

/**
 * Generates a unique UUID v4 identifier on-device.
 */
export const generateId = (): string => Crypto.randomUUID();
