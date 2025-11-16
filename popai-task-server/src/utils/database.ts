import Database from 'better-sqlite3';
import { config } from '../config/config';
import { logger } from './logger';
import { DatabaseError } from './errors';

class DatabaseManager {
  private static instance: DatabaseManager;
  private db: Database.Database | null = null;

  private constructor() {}

  public static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager();
    }
    return DatabaseManager.instance;
  }

  public getConnection(): Database.Database {
    if (!this.db) {
      try {
        this.db = new Database(config.database.path, { readonly: config.database.readonly });
        logger.info('Database connection established', { path: config.database.path });
      } catch (error) {
        logger.error('Failed to connect to database', error);
        throw new DatabaseError('Database connection failed');
      }
    }
    return this.db;
  }

  public closeConnection(): void {
    if (this.db) {
      try {
        this.db.close();
        this.db = null;
        logger.info('Database connection closed');
      } catch (error) {
        logger.error('Error closing database connection', error);
        throw new DatabaseError('Failed to close database connection');
      }
    }
  }
}

export const dbManager = DatabaseManager.getInstance();